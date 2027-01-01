An MCP connector links Claude to an outside service, such as Notion, GitHub, or your own server. Look in Claude's connectors directory first. If the service isn't there, choose **+ Add**, then **Add custom connector**, and paste the server's address. For a server on your own computer, use Claude Desktop's settings file or one Claude Code command.

![Engraved drawing of a desk with a switchboard on one side and an archive on the other, joined by a gold cable along a stone stair](/assets/art/mcp-connectors-claude.webp "One cable from the desk to the archive.")

## What's the difference between a connector and an MCP server?

The server is the program that does the work. The connector is Claude's saved link to it: the address, the sign-in, and your permissions. Other apps use different names for the same idea.

[What is an MCP server?](/articles/mcp-server) explains the other half.

## Which method should you use?

![Diagram of two routes: a remote connector goes from Claude through Anthropic's cloud to a public server, and a local server starts on your own computer and reads your files](/assets/articles/mcp-connector-routes.webp "A remote connector starts from Anthropic's cloud, even in the desktop app.")

| You want to connect | Use |
| --- | --- |
| A web service, everywhere you use Claude | Remote connector |
| Files or programs on your computer | Claude Desktop settings file |
| Anything, while you code | [Claude Code](/articles/what-is-claude-code) |

## How do you add a remote connector?

These steps follow [Claude's help page](https://support.claude.com/en/articles/11175166) for Pro and Max:

1. Go to the connectors page and choose **+ Add**.
2. Choose **Add custom connector**.
3. Paste the server's full address, including any path such as `/mcp`.
4. Choose **Continue**, then check the name and sign-in method.
5. Choose **Add**, and sign in if the service asks.

To use it in a chat, open the **+** menu, choose **Connectors**, and switch it on.

On Team and Enterprise plans, an owner adds the connector for the organization first. On Enterprise, some custom roles can do this too. Each member then connects with their own account. If the connector uses a shared API key instead, everyone gets that key's access.

## Are custom connectors free?

Custom connectors work on every Claude plan. Free accounts can add one. The service you connect to might need its own paid plan.

## How do you add a local server to Claude Desktop?

Open **Settings**, then **Developer**, then **Edit Config**. That opens `claude_desktop_config.json`:

| System | Location |
| --- | --- |
| macOS | `~/Library/Application Support/Claude/` |
| Windows | `%APPDATA%\Claude\` |
| Linux | `~/.config/Claude/` |

This example, based on the [official guide](https://modelcontextprotocol.io/docs/2026-07-28/develop/connect-local-servers), lets Claude work with one folder. It needs Node.js 24 or later:

```json title="claude_desktop_config.json"
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem@2.6.0",
        "/Users/you/Documents/project"
      ]
    }
  }
}
```

Save the file, then quit and reopen Claude Desktop. The version number is there on purpose: it stops a new release from running before you've looked at it. Check npm for the current version, and update the number when a security fix comes out.

## How do you add a server to Claude Code?

For a remote server:

```bash title="Terminal"
claude mcp add --transport http notion https://mcp.notion.com/mcp
```

For a local one, put its start command after `--`:

```bash title="Terminal"
claude mcp add --scope user --transport stdio notes -- uv --directory /full/path/to/notes-server run server.py
```

Then type `/mcp` inside Claude Code to see the connection and sign in. The [scope](https://code.claude.com/docs/en/mcp) decides who gets the server:

- `local`, the default: only you, only in this project
- `project`: everyone on the team, through a shared `.mcp.json` file
- `user`: only you, in all your projects

Don't put passwords or keys in `.mcp.json`, because it's meant to be committed.

## Why won't my connector connect?

- **The server isn't public.** Claude reaches remote connectors from Anthropic's cloud, not from your computer. A server on `localhost`, behind a VPN, or on a private network won't work. Enterprise plans can use an MCP tunnel.
- **It uses another port.** The address must use standard HTTPS on port 443.
- **The path is missing.** Many servers live at `/mcp`, not at the bare domain.
- **The details changed.** You can't edit a custom connector. Remove it and add it again.
- **A local server fails.** Use full paths, then [test it with the MCP Inspector](/articles/mcp-inspector).

## Can you use the same server in ChatGPT, Cursor, or VS Code?

Often, yes. That's the point of a shared protocol. The setup differs, so follow each app's own guide: [VS Code](https://code.visualstudio.com/docs/agent-customization/mcp-servers) and [ChatGPT](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt) both document it. For Cursor and others, check the [client matrix](https://modelcontextprotocol.io/extensions/client-matrix) to see which features an app supports.

## What should you check before you connect?

- Is the server run by the company that owns the service?
- Do the permissions match what you need?
- Can it change or delete things? If so, keep approval on for those actions.
- Do you still use it? Remove connectors you don't.

A connector lets Claude act with your account. [The MCP security guide](/articles/mcp-security) explains the risks in plain terms.

## How this was researched

The steps come from the Claude help center, the Claude Code documentation, and the MCP guides, read on December 30, 2026. Menus change, so trust the linked page if it differs.
