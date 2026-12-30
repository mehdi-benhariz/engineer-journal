You can build a working MCP server in about 30 lines of Python: install the official kit, write a normal function, and mark it as a tool. This tutorial makes a server that searches and reads a folder of notes, then tests it and connects it to Claude.

We ran every command that builds or tests the server on December 30, 2026, with version 2.4.1 of the Python kit.

![Engraved drawing of a stone gatehouse under construction, with a crane, scaffolding, and a gold ribbon running from a plan on a drafting table](/assets/art/how-to-build-an-mcp-server.webp "Start from the plan: what should the model be able to ask for?")

## What do you need first?

- Python 3.11 or later
- [uv](https://docs.astral.sh/uv/), a Python package manager
- Node.js, only for the test tool: 22.23.4 or later, 24.22.1 or later, or 26.12.1 or later
- Basic Python: functions, lists, and files

New to the idea? Read [what an MCP server is](/articles/mcp-server) first.

## Step 1: Create the project

```bash title="Terminal"
uv init notes-server
cd notes-server
uv add "mcp[cli]>=2.4.1,<3"
mkdir notes
echo "# Deploy checklist
Run the tests, tag the release, then watch the logs." > notes/deploy.md
```

## Step 2: Write the server

```python title="server.py"
from pathlib import Path

from mcp.server import MCPServer
from mcp.server.mcpserver.exceptions import ToolError

NOTES = Path(__file__).parent / "notes"

mcp = MCPServer("notes", version="1.0.0", subscriptions=False)


@mcp.tool()
def search_notes(query: str, limit: int = 5) -> list[dict[str, str]]:
    """Search my notes for a word or phrase. Returns file names and first lines."""
    hits = []
    for path in sorted(NOTES.glob("*.md")):
        text = path.read_text(encoding="utf-8")
        if text.strip() and query.lower() in text.lower():
            hits.append({"file": path.name, "title": text.strip().splitlines()[0]})
    return hits[:limit]


@mcp.tool()
def read_note(file: str) -> str:
    """Read one note. Use a file name that search_notes returned."""
    allowed = {path.name: path for path in NOTES.glob("*.md")}
    if file not in allowed:
        raise ToolError(f"No note called {file}. Call search_notes first.")
    return allowed[file].read_text(encoding="utf-8")


if __name__ == "__main__":
    mcp.run(transport="stdio")
```

Older tutorials import a class called `FastMCP`. In the current kit it's `MCPServer`.

## How does the code become a tool?

The `@mcp.tool()` line does the work. The kit turns the function into a tool definition:

- The function name becomes the tool name.
- The docstring becomes the description that the model reads.
- The type hints become the input schema, so `limit: int` rejects a word such as "many."

![Diagram of one tool call in five steps: you ask, the model picks a search tool, the client sends the call, the server runs the function, and the model answers](/assets/articles/mcp-tool-call-steps.webp "What happens between your question and the answer.")

Three details matter more than they look:

1. **The description is an instruction.** The line about using a file name that `search_notes` returned shows the model which tool comes first.
2. **`read_note` checks a list of allowed names.** Without that check, a request for `../server.py` could read files outside the folder.
3. **`ToolError` carries a message to the model.** In our test, a plain `ValueError` reached the model only as a general error about `read_note`. With `ToolError`, the model saw the reason and what to do next.

## Step 3: Test it

The [MCP Inspector](/articles/mcp-inspector) calls your server without an AI app. List the tools:

```bash title="Terminal"
npx @modelcontextprotocol/inspector --cli uv run server.py --method tools/list
```

Then call one:

```bash title="Terminal"
npx @modelcontextprotocol/inspector --cli uv run server.py \
  --method tools/call --tool-name search_notes --tool-arg query=logs
```

You should see `deploy.md` in the result. Now try to break it:

```bash title="Terminal"
npx @modelcontextprotocol/inspector --cli uv run server.py \
  --method tools/call --tool-name read_note --tool-arg file=../server.py
```

The server refuses, and the result has `"isError": true`.

## Step 4: Connect it to Claude

For Claude Code, run this with your own full path:

```bash title="Terminal"
claude mcp add --scope user --transport stdio notes -- uv --directory /full/path/to/notes-server run server.py
```

The `--scope user` part makes the server available in all your projects.

Claude Desktop uses a settings file instead. The [connector guide](/articles/mcp-connectors-claude) shows where to find it. Add this, then restart the app:

```json title="claude_desktop_config.json"
{
  "mcpServers": {
    "notes": {
      "command": "uv",
      "args": ["--directory", "/full/path/to/notes-server", "run", "server.py"]
    }
  }
}
```

Then ask, "What do my notes say about deploying?"

## Why does my server fail to connect?

- **You used `print()`.** A stdio server talks through standard output, so [stray text corrupts the messages](https://modelcontextprotocol.io/docs/2026-07-28/develop/build-server). Write logs to standard error.
- **The path is relative.** The app starts your server from a different folder. Use a full path.
- **The app can't find `uv`.** Give the full path to it, which `which uv` prints.

## How do you make it remote?

Change the last line:

```python title="server.py"
    mcp.run(transport="streamable-http")
```

In our test, the server then answered at `http://127.0.0.1:8000/mcp`. That's fine for a short test, although other programs on your computer can reach it too. Before you put it on the internet, add HTTPS and sign-in, because anyone who finds the address could read your notes.

## What makes a good MCP server?

- **Few tools, named after tasks.** Models choose better from a short list.
- **Small results.** Add a limit, and return a summary before the full text.
- **Useful errors.** Say what to do next.
- **Narrow access.** Read-only first, then one folder or one account.

[The MCP security guide](/articles/mcp-security) covers what changes when other people use your server.

## How this was tested

We ran the server with the MCP Inspector 2.21.0 over stdio and over HTTP, on macOS. We checked the Claude Code command against [its documentation](https://code.claude.com/docs/en/mcp), but didn't run it.
