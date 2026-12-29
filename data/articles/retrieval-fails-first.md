When a retrieval system gives a wrong answer, the prompt gets the blame. It is the visible part, it is easy to edit, and a new sentence in it often fixes the one example on screen.

Look at what the model was given before touching it. If the passage that answers the question was not among the retrieved chunks, no wording can recover it. The model can decline or it can guess.

## Separate the two failures

A retrieval pipeline can fail in two independent places, and each has its own measurement.

| Failure | Question to ask | Metric |
| --- | --- | --- |
| Retrieval | Was the answer in the top *k*? | Recall@k |
| Generation | Given the right passage, was the answer faithful to it? | Faithfulness, checked per claim |

Measure the first one first. It needs no model as a judge, it runs in seconds, and it sets a ceiling: with recall@10 at 0.7, three questions in ten are lost before generation starts.

```python title="evals/recall.py"
import json
from pathlib import Path
from statistics import mean
from typing import Callable

Search = Callable[[str, int], list[str]]  # (question, k) -> chunk ids


def recall_at_k(search: Search, dataset: Path, k: int = 10) -> float:
    """Share of the relevant chunks that appear in the top k, averaged by question."""
    scores = []
    for line in dataset.read_text().splitlines():
        case = json.loads(line)
        relevant = set(case["relevant_ids"])
        found = relevant & set(search(case["question"], k))
        scores.append(len(found) / len(relevant))
    return mean(scores)
```

The dataset is a file with one question per line and the IDs of the chunks that answer it. Fifty questions taken from real usage are worth more than a thousand generated ones, because generated questions tend to borrow the vocabulary of the passage they came from. Real users do not.

## Why vectors alone miss the obvious

Embeddings place text by meaning. "How do I cancel" lands near "ending your subscription", and that is why they are useful.

They are weak at exact tokens. Error codes, part numbers, function names and surnames carry little general meaning, so `ERR_4012` can end up near every other error code. Full-text search has the opposite profile: it finds `ERR_4012` immediately and cannot tell that *cancel* and *end* are related.

![A question goes to a vector index and a full-text index in parallel. Two ranked lists are fused into one](/assets/articles/hybrid-retrieval.webp "Two searches with different blind spots, merged by rank rather than by score.")

Running both is straightforward if the text and the vectors live in the same database. PostgreSQL with [pgvector](https://github.com/pgvector/pgvector) handles this without a second system to operate.

```sql title="migrations/001_chunks.sql"
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE chunks (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_id   uuid   NOT NULL,
  document_id uuid   NOT NULL,
  content     text   NOT NULL,
  embedding   vector(1024) NOT NULL,
  tsv         tsvector GENERATED ALWAYS AS (to_tsvector('english', content)) STORED
);

CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops);
CREATE INDEX ON chunks USING gin (tsv);
CREATE INDEX ON chunks (tenant_id);
```

## Merge ranks, not scores

A cosine distance and a text-search score are on different scales, and neither scale is stable across queries. Normalising and weighting them produces a formula that needs retuning whenever the corpus changes.

[Reciprocal rank fusion](https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf) ignores the scores. Each list contributes `1 / (60 + rank)` per result, and the sums decide the order. A chunk that is decent in both lists beats one that is excellent in only one.

```sql title="queries/hybrid_search.sql"
-- $1 query embedding, $2 query text, $3 tenant
WITH semantic AS (
  SELECT id, row_number() OVER (ORDER BY distance) AS rank
  FROM (
    SELECT id, embedding <=> $1 AS distance
    FROM chunks
    WHERE tenant_id = $3
    ORDER BY embedding <=> $1
    LIMIT 50
  ) nearest
),
keyword AS (
  SELECT id, row_number() OVER (ORDER BY score DESC) AS rank
  FROM (
    SELECT id, ts_rank_cd(tsv, q) AS score
    FROM chunks, websearch_to_tsquery('english', $2) AS q
    WHERE tenant_id = $3 AND tsv @@ q
    ORDER BY score DESC
    LIMIT 50
  ) matched
)
SELECT c.id, c.document_id, c.content,
       coalesce(1.0 / (60 + s.rank), 0) + coalesce(1.0 / (60 + k.rank), 0) AS score
FROM semantic s
FULL OUTER JOIN keyword k USING (id)
JOIN chunks c USING (id)
ORDER BY score DESC
LIMIT 10;
```

## Three defaults that will surprise you

**The index returns fewer rows than you asked for.** HNSW examines `hnsw.ef_search` candidates, and the default is 40. A `LIMIT 50` cannot be filled from 40 candidates, so raise the setting inside the transaction.

**Filters run after the index.** With an approximate index, the `tenant_id` condition is applied to the candidates that the index produced. A small tenant in a large table can end up with very few results or none. Since version 0.8, pgvector can keep scanning until the limit is met:

```sql title="before each search"
SET LOCAL hnsw.ef_search = 100;
SET LOCAL hnsw.iterative_scan = strict_order;
```

**Keyword search requires every word.** `websearch_to_tsquery` joins terms with AND. A full sentence such as "why does my export fail with ERR_4012 on Fridays" matches only chunks that contain all of its significant words, which may be none. Extract the likely keywords first, or build an OR query and let the ranking sort it out.

> [!WARNING] Tenant filters are a security boundary
> A missing `WHERE tenant_id` in a retrieval query leaks one customer's documents into another customer's answer, phrased fluently and hard to notice. Enforce it with row-level security as well as in the query.

## Then improve in order

With recall measured, each change becomes an experiment with a number attached. A sensible order is by cost:

1. Fix chunking, so that headings travel with their paragraphs and tables are not cut in half.
2. Add hybrid search, as above.
3. Retrieve more, then rerank. Fetch fifty and let a cross-encoder choose the best eight.
4. Change the embedding model last, because it means re-embedding everything.

Stop when recall stops being the limit. Only then is the prompt the right thing to edit, and you will know it is, because the right passage was sitting there and the answer was still wrong.
