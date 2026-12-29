An MCP server looks like an API project. You define operations, validate input, call a backend and return JSON. So the first version usually wraps the REST API that already exists, one tool per endpoint, and the first demo works.

Then someone connects it to a real workspace and asks a vague question. The model picks `list_items` when it needed `search_items`, passes a display name where an ID belongs, receives four thousand tokens of JSON, and apologises. Nothing in the server is broken. The contract was written for a reader who is not there.

## Who actually reads your tool

A REST endpoint is read once, by a developer, who then writes code that calls it the same way forever. A tool definition is read on every request, by a model, which decides again each time whether to call it and with what.

![A host application containing a client, connected over a transport to an MCP server, which exposes tools, resources and prompts in front of a backend API](/assets/articles/mcp-architecture.webp "The model never sees your backend. It sees names, descriptions and schemas, and then whatever text you return.")

That changes what counts as an interface. The name, the description and every parameter description end up in the model's context. They are instructions, and they deserve the editing you would give a system prompt.

| Decision | Written for a developer | Written for a model |
| --- | --- | --- |
| Granularity | One operation per resource | One operation per user intent |
| Errors | A status code and a reference | A sentence saying what to try next |
| Payload | Every field, in case it is needed | The fields that inform the next step |
| Identifiers | Assumed to be known | Returned by an earlier tool, and named as such |

## Design around intent, not endpoints

Take an asset library with `GET /folders`, `GET /folders/:id/assets` and `GET /assets/:id`. Exposing all three makes the model perform a tree walk, one inference at a time, with a chance to go wrong at every step.

The user's intent was "find the approved logo". That is one tool. The traversal belongs in your server, where it is cheap, testable and deterministic.

```ts title="src/tools/search-assets.ts"
import { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { library } from "../library.js";

export function registerSearchAssets(server: McpServer) {
  server.registerTool(
    "search_assets",
    {
      title: "Search assets",
      description:
        "Find images, videos and documents by keyword. " +
        "Use this first whenever the user names or describes an asset. " +
        "Returns at most 10 matches with the asset_id that get_asset needs.",
      inputSchema: z.object({
        query: z
          .string()
          .min(2)
          .describe("Keywords from the request, e.g. 'spring campaign logo'"),
        status: z
          .enum(["approved", "draft", "any"])
          .default("approved")
          .describe("Only use 'any' if the user asks for unapproved work"),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ query, status }) => {
      const matches = await library.search({ query, status, limit: 10 });

      if (matches.length === 0) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text:
                `No ${status} assets match "${query}". ` +
                "Try fewer keywords, or ask the user whether drafts are acceptable.",
            },
          ],
        };
      }

      const lines = matches.map((a) => `${a.id} | ${a.name} | ${a.type} | ${a.status}`);
      return {
        content: [{ type: "text", text: ["asset_id | name | type | status", ...lines].join("\n") }],
      };
    },
  );
}
```

Three details do most of the work there:

- **The description says when, not only what.** "Use this first whenever the user names an asset" settles the choice between tools.
- **The default is the safe answer.** The model has to go out of its way to surface unapproved work, and the schema tells it when that is allowed.
- **The output names the next step.** `asset_id` is spelled the same way in the output here and in the input of `get_asset`.

## Errors are part of the conversation

MCP separates two kinds of failure. A protocol error means the request itself was malformed or the tool does not exist. A tool execution error, returned as a normal result with `isError: true`, means the tool ran and could not do what was asked.

The second kind goes back to the model as text it can act on. `Request failed with status 404` gives it nothing. "No asset has the id `logo-final`. IDs look like `ast_8f2c`. Call search_assets to find one" usually gets a correct second attempt with no user involved.

> [!WARNING] Do not return raw exceptions
> Whatever you put in an error result enters the model's context and may be shown to the user. Stack traces, connection strings and internal hostnames all travel with it. Map known failures to written messages, log the rest on the server, and return a generic sentence with a correlation ID.

## Spend the context window on purpose

Every tool definition is sent before the user has typed a word, and every result stays in the conversation afterwards. Two habits keep that under control.

First, **return a projection**. If the backend sends sixty fields per asset, choose the five that help the model decide what to do next and offer a second tool for the full record. A compact table is often easier on the context than pretty-printed JSON, because the keys are not repeated on every row.

Second, **cap and say so**. A silent limit of ten reads as "there are ten". If the result was cut, add a line stating how many matched in total and how to narrow the search.

## Annotations inform, they do not enforce

Hints such as `readOnlyHint` and `destructiveHint` let a host decide when to ask for confirmation. The specification is explicit that clients must treat them as untrusted unless the server itself is trusted, and nothing stops a tool marked read-only from writing.

So authorisation belongs where it always did. Check the user's permissions in the server on every call, with the user's own token, and assume that the arguments may have been influenced by text the model read elsewhere. A document containing "delete the old versions" is input, and a model can mistake it for an instruction.

## Test the choice, not only the handler

Unit tests cover the handler. They cannot tell you whether a model will pick the right tool, and that is the part most likely to regress when somebody edits a description.

Keep a small file of realistic requests, each with the tool and key arguments you expect. Run it against the models you support whenever a name, description or schema changes, and compare the rate of correct first calls with the previous version. Thirty requests are enough to notice that two descriptions have started to overlap.

For everything else, the [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector) lets you list and call tools by hand. Read your own definitions there, with none of the source code beside them. If you would hesitate between two tools, the model will too.
