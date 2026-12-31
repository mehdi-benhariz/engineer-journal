# The Engineer Journal

Engineering blog and video course site for Mehdi Ben Hariz ([mehdibenhariz.dev](https://mehdibenhariz.dev/)).
Next.js App Router, TypeScript and Tailwind CSS. The site starts empty, and each page shows a short notice until its first entry is added. All content lives in `data/` and `public/assets/`; there is no CMS and no database.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # validates all content, then renders every page to static HTML
```

## Add an article

1. **Add a cover** to `public/assets/articles/`. Use 16:10, ideally 1600 × 1000, as WebP, PNG or JPG.
2. **Write the text** in `data/articles/my-article.md`. Start at `##`, because the title comes from the JSON.
3. **Add an entry** to `data/content.json`:

```json
{
  "id": "article-my-article",
  "slug": "my-article",
  "type": "article",
  "issueNumber": "01",
  "title": "My Article",
  "subtitle": "One line under the title",
  "excerpt": "Between 40 and 260 characters. Used in lists, search results and share cards.",
  "category": "Backend",
  "tags": ["PostgreSQL"],
  "coverImage": "/assets/articles/my-article-cover.webp",
  "coverAlt": "What the picture shows",
  "publishedAt": "2027-01-12",
  "featured": true,
  "level": "Production",
  "readTimeMinutes": 6,
  "body": "data/articles/my-article.md",
  "keyTakeaways": ["The one thing to remember"]
}
```

Every article ends with an author note and a reference to cite, built from `data/site.json`. The author page is `/about`.

Order in the file does not matter, since pages sort by `publishedAt`. The homepage counts, index, topics, search, related reading, sitemap, RSS feed, share image and structured data all update from this entry.

| Field | Allowed values |
| --- | --- |
| `category` | `AI & MCP`, `Backend`, `DevOps`, `RAG & LLMs`, `Architecture`, `Careers` |
| `level` | `Foundations`, `Production`, `Deep Dive` |
| `featured` | The newest entry set to `true` fills the homepage frame |
| `posterImage` | Optional 4:5 image for that frame. Without it, the cover is cropped |
| `updatedAt` | Optional ISO date, shown in the byline and sent to search engines. Set it when the content really changed |
| `dataset` | Optional `{ "name", "description", "file" }` for an article that publishes its own data file. Adds dataset details that Google Dataset Search can read |
| `seo` | Optional `{ "title", "description" }` for search results: up to 60 and 50 to 160 characters. Useful when the excerpt is longer than 160, because Google cuts it |

### What the Markdown supports

Headings (`##`, `###`), paragraphs, lists, tables, quotes, links, bold, italic and inline code, plus:

````md
```ts title="src/server.ts"
// A code block with a file name and a copy button
```

![Alt text](/assets/articles/diagram.webp "Caption under the diagram")

> [!NOTE] Optional title
> A callout. Use [!WARNING] for a warning.
````

Images are 1600×760. Charts and diagrams go in `public/assets/articles/` and scroll sideways on phones, so their labels stay readable. Drawings without labels go in `public/assets/art/` and shrink to fit.

**Light and dark.** The site follows the reader's system setting, and the button in the header overrides it. An image can have a light version beside it, named `my-image-light.webp`. For a flat cover on near-black, make one with:

```bash
npm run assets:light -- public/assets/articles/my-cover.webp
```

The engravings in `public/assets/art/` are drawn twice, once in ivory on near-black and once in dark ink on paper (`#F7F6F4`). Don't recolour them with the script.

Without a light version, an image is the same in both themes, which is right for photos. If you add a `-light.webp` file by hand, run `npm run assets:light` with no file to list it in `data/light-images.json`.

If a code block has no colours, add its language to `LANGUAGES` in `lib/highlight.ts`.

`body` can also be an array of blocks written directly in the JSON, with code kept in `codeSnippets`. See `blockSchema` in `lib/schema.ts` for every block type.

## Add a video course

1. **Add a cover** to `public/assets/courses/` (16:10).
2. **Add an entry** to `data/content.json`. It has the same shared fields as an article, plus:

```json
{
  "type": "course",
  "duration": "1h 5m",
  "lessonCount": 2,
  "videoUrl": "https://www.youtube.com/watch?v=VIDEO_ID_11",
  "overview": ["One paragraph per string."],
  "outcomes": ["What a viewer can do afterwards"],
  "prerequisites": ["What they need first"],
  "modules": [
    {
      "title": "First module",
      "duration": "35m",
      "videoUrl": "https://vimeo.com/123456789",
      "summary": "What this module covers.",
      "resources": [
        { "label": "Example code", "url": "https://github.com/…", "kind": "code" }
      ]
    },
    { "title": "Second module", "duration": "30m", "summary": "Plays the course videoUrl." }
  ]
}
```

- **Videos are hosted elsewhere.** `videoUrl` takes a normal YouTube, Vimeo or Bunny Stream link, or any other `https` embed URL. Keep recordings out of `public/`: they would be stored in git forever and served without adaptive quality. A file such as `/assets/courses/intro.mp4` works, but only suits very short clips.
- The course `videoUrl` plays on the course page, so use an introduction or trailer there.
- The site calls each entry in `modules` a lesson. Set `"firstLessonNumber": 0` when the first one is an introduction.
- Every lesson that can be watched has its own page at `/courses/<course>/<module>`, with its own title, description and video data for search engines. Write a `summary` that is unique to that module.
- A module without its own `videoUrl` plays the course video and is left out of the sitemap.
- A module's address comes from its title. Add `"slug": "first-module"` to keep the address when you reword the title later.
- `lessonCount` must equal the number of modules, and `duration` must equal their sum.
- `resources` also works on the course itself, for links such as the playlist. Resource `kind` is `docs`, `code`, `paper`, `playlist` or `download`. For a download, put the file in `public/assets/courses/` and link to it.
- Viewers' progress is stored in their browser under the module address.

### Announce a course before its videos are public

Set `"comingSoon": true` on the course, a module or a resource. It is listed as "Coming soon", without a link, a player or a page of its own. You can already fill in its `videoUrl` or `url`: it stays hidden until you remove the flag.

- On the course, the flag covers the course video and every lesson without its own `videoUrl`.
- A course stays out of the RSS feed until one lesson can be watched. Set `publishedAt` to that day.

To release the Forward Deployed Engineer Course (Demo to Production):

1. **Lesson 0 and the course video:** once the video is public on YouTube, remove `comingSoon` from the course.
2. **Lessons 1 to 10:** add the lesson's `videoUrl` and remove its `comingSoon`.
3. **Playlist and code:** remove `comingSoon` from the entry in `resources`. The code also needs a `url`.

## Check the writing

[Vale](https://vale.sh/) checks spelling and style in `data/articles/` against Google's developer style guide.

```bash
brew install vale      # once per machine
npm run prose:setup    # once per checkout, downloads the style rules
npm run prose          # checks every article
```

If it flags a correct technical word, add the word to `.vale/styles/config/vocabularies/Journal/accept.txt`. Rules are switched on and off in `.vale.ini`.

## Group entries into a collection

A collection is a playlist of articles and courses. Add one to `data/collections.json`:

```json
[
  {
    "slug": "docker-from-zero",
    "title": "Docker From Zero",
    "description": "Between 40 and 260 characters. Shown on the card and in search results.",
    "items": ["my-first-article", "my-course"],
    "match": { "topics": ["DevOps"], "tags": ["Docker"] }
  }
]
```

- `items` lists slugs by hand, in reading order.
- `match` adds every entry that has **any** of the topics or tags, oldest first. New entries join on their own.
- Use either one or both. With both, the hand-picked entries come first.
- An entry can be in several collections. Its page shows its position in each one, and what comes next.
- `coverImage` and `coverAlt` give the collection its own 16:10 artwork. Without them, it uses the cover of the first entry.
- A collection with no entries stays hidden, so check the spelling of a tag if one does not appear.

## When something is wrong

The build stops and lists every problem with the entry it belongs to:

```text
data/content.json is not valid (2 problems):
  - [0] my-article > category: Invalid option: expected one of "AI & MCP"|"Backend"|…
  - [0] my-article > publishedAt: must be an ISO date, e.g. 2026-11-03
```

Missing images, missing Markdown files, duplicate slugs and duplicate issue numbers are caught as well.

## Before you publish

- [ ] **Domain.** On Netlify, canonical links, the sitemap and the feed use the site's main address automatically. Add the custom domain under Domain management, then redeploy. Elsewhere, set `NEXT_PUBLIC_SITE_URL` at build time, or `url` in `data/site.json`.
- [ ] **Search engines.** Add the domain to Google Search Console and Bing Webmaster Tools, and submit `/sitemap.xml`.
- [ ] **Portrait.** Replace `public/assets/author/portrait.webp` (4:5) and update `portraitAlt` in `data/site.json`.

## Where things are

```text
data/site.json          Name, navigation, hero copy, author, audit offer, SEO defaults
data/content.json       All articles and courses
data/collections.json   Collections of articles and courses
data/articles/          Article text in Markdown
lib/schema.ts           The content rules (Zod)
lib/content.ts          Loader, cross-checks and queries
app/globals.css         Colour (light and dark), type and prose tokens
components/             UI, grouped by page where it is specific to one
scripts/                npm run assets draws the author monogram if it is missing
                        npm run assets:light makes light versions of flat covers
```
