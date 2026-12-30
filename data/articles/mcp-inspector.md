The MCP Inspector is the official tool for testing MCP servers. It connects to a server, lists its tools, resources, and prompts, and lets you call them yourself. No AI model is involved, so you can tell whether a problem is in your server or in the app that uses it.

Start it with one command:

```bash title="Terminal"
npx @modelcontextprotocol/inspector
```

![Engraved drawing of an open instrument case with a magnifying glass, gauges, and calipers, and a gold ribbon passing under the lens](/assets/art/mcp-inspector.webp "Look at the connection itself before you blame the model.")

## How do you install the MCP Inspector?

You don't need to. `npx` downloads and runs it. The [documentation](https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector) asks for Node.js 22.23.4 or later, 24.22.1 or later, or 26.12.1 or later.

The command prints a web address that includes a token, which lasts until you stop the Inspector. Open that address instead of typing `localhost:6274` yourself.

## Which mode should you use?

| Mode | Start it with | Best for |
| --- | --- | --- |
| Web | no flag | Exploring a server by hand |
| Command line | `--cli` | Scripts, automated checks, and coding agents |
| Terminal interface | `--tui` | Working over SSH |

## How do you test a local server?

Put your server's start command after the Inspector's:

```bash title="Terminal"
npx @modelcontextprotocol/inspector uv run server.py
```

In the web page, connect to the server and open **Tools**. Pick a tool, fill in its inputs, and run it. You'll see the same raw result that an AI app would receive.

These tabs help most when something is wrong:

- **Protocol:** every message in both directions
- **Console:** what a local server writes to its error output
- **Network:** the HTTP requests to a remote server

## How do you test a remote server?

Give it the address and the transport:

```bash title="Terminal"
npx @modelcontextprotocol/inspector --cli \
  --server-url https://example.com/mcp --transport http \
  --method tools/list
```

## How do you use it from the command line?

The command line prints the result and exits, which suits scripts. List the tools:

```bash title="Terminal"
npx @modelcontextprotocol/inspector --cli uv run server.py --method tools/list
```

Call one:

```bash title="Terminal"
npx @modelcontextprotocol/inspector --cli uv run server.py \
  --method tools/call --tool-name search_notes --tool-arg query=logs
```

These examples use the [notes server from our tutorial](/articles/how-to-build-an-mcp-server). When we asked it for a file it doesn't allow, the Inspector exited with code 5 instead of 0. An automated build can catch that.

Add `--strict` to `tools/list` to check that your input schemas work across AI apps. The [CLI documentation](https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector/cli) says it exits with code 6 if it finds a serious problem.

## Which protocol version does it use?

By default, the Inspector connects with the older opening handshake. Our test server reported version 2025-11-25 that way. To test the July 2026 version, add a flag:

```bash title="Terminal"
npx @modelcontextprotocol/inspector --cli uv run server.py \
  --protocol-era modern --method tools/list
```

Test both if you publish a server, because some of your users' apps still use the older version. [What is MCP?](/articles/what-is-mcp#what-is-the-latest-version-of-mcp) explains the change.

## How do you find out where the problem is?

Run the same call in the Inspector and compare.

![Decision diagram: if the server doesn't connect, check the command and paths; if the tool call fails, check the inputs and sign-in, then the server; if it works in the Inspector but not in the app, check the app's settings and tool descriptions](/assets/articles/mcp-inspector-decision.webp "Three questions that narrow down most MCP problems.")

1. **It doesn't connect.** Check the start command, full paths, and anything printed to standard output.
2. **It connects, but the call fails.** Check your inputs, the sign-in, and the service behind the server. Then look for a bug in the server. Read the Console tab for a local server, or the Network tab for a remote one.
3. **It works here but not in the app.** Check the app's settings and restart it. Try the call again with `--protocol-era modern`, because the app might use the newer version. If the app connects but the model picks the wrong tool, rewrite the tool's description.

## Is the MCP Inspector safe to use?

Mostly, if you keep its defaults. It can start programs on your computer, so the token matters:

- Don't set `DANGEROUSLY_OMIT_AUTH=true`. It turns the token off.
- Don't open the Inspector to your network or the internet.
- Know where your keys go. They're kept in the system keychain when there is one. Otherwise, they're saved to a file in your home folder that isn't encrypted by default.

The Inspector also runs the server you point it at, with your account's access. Testing an unknown server isn't a safe way to check whether it's malicious. [The MCP security guide](/articles/mcp-security) covers that case.

## How this was tested

We ran the command-line examples for the local server with version 2.21.0 on December 30, 2026. The details about tabs and saved keys come from the official documentation.
