Model Context Protocol (MCP) is an open standard that lets AI applications connect to outside tools and data in one common way. Someone writes a connection to a calendar, a database, or a code host once, as an MCP server. Any AI app that supports MCP can then use it.

The model still does the thinking. MCP defines how the app finds out what a server offers, how it asks for something, and how the answer comes back.

![Engraved drawing of a domed observatory joined by four stone bridges to four smaller buildings, with gold ribbons along each bridge](/assets/art/what-is-mcp.webp "One hall, many buildings, and the same kind of bridge to each.")

## What does MCP mean?

In AI, MCP stands for Model Context Protocol:

- **Model:** the large language model (LLM), such as Claude or GPT.
- **Context:** the information the model can see while it answers you.
- **Protocol:** an agreed set of messages, so programs from different teams understand each other.

The same three letters also name microchips, finger joints, and a Minecraft toolkit. This guide only covers the protocol.

## What is MCP, explained simply?

Think of a wall socket. The kettle doesn't know which power station is behind the wall, and the power station doesn't know about the kettle. Both follow the same plug.

MCP is the plug between an AI app and everything else. Without it, each app needs its own custom connection to each service. Five apps and 20 services could mean 100 connections. With a shared protocol, it's closer to 25: one for each app and one for each service.

## How does MCP work?

The [official architecture](https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture) names three parts:

1. **Host:** the AI application you use, such as Claude Desktop or Visual Studio Code.
2. **Client:** the piece inside the host that talks to one server. The host creates one client per server.
3. **Server:** the program that offers tools or data. It can run on your computer or on the internet.

![Diagram of a host with three clients, each connected to its own server: a local file server, a remote issue tracker, and a remote database](/assets/articles/mcp-host-client-server.webp "One host, one client for each server.")

Say you ask, "What's still open in the release project?" The app has already asked the issue tracker's server for its list of tools. The model picks a search tool and fills in the project name. The client sends the call, the server runs it, and the result goes back to the model, which writes your answer.

Messages use JSON-RPC 2.0, a small format for calling functions on another program. Local servers talk through standard input and output. Remote servers use HTTP.

[What is an MCP server?](/articles/mcp-server) covers tools, resources, and prompts in more detail.

## Who created MCP, and when?

Anthropic released MCP as open source on [November 25, 2024](https://www.anthropic.com/news/model-context-protocol). David Soria Parra and Justin Spahr-Summers created it there.

In December 2025, the project [moved to the Agentic AI Foundation](https://blog.modelcontextprotocol.io/posts/2025-12-09-mcp-joins-agentic-ai-foundation/), which is part of the Linux Foundation. Anthropic still takes part, but it no longer owns the project.

By its [second anniversary](https://blog.modelcontextprotocol.io/posts/mcp-turns-two/), the project reported more than 2,500 contributors and 5 billion total downloads of its software development kits. Downloads include automated builds, so don't read that as 5 billion users.

## What is the latest version of MCP?

The current specification is dated **July 28, 2026**. MCP versions are dates, so there's no official "MCP 2.0." People often use that name for this release because it's the [largest revision since launch](https://blog.modelcontextprotocol.io/posts/2026-07-28/).

The biggest change is that the protocol is now stateless. Each request carries what the server needs to answer it, so a remote server no longer has to remember a session. That makes it easier to spread the work across several copies of a server.

Many tutorials still describe the older opening handshake. Check the date before you copy code. The project's [release plan](https://blog.modelcontextprotocol.io/posts/mcp-release-cycle/) targets March 30, 2027, for the next version.

## Do you need MCP?

You probably do if:

- You want an AI app to work with your files, tickets, or internal systems.
- You offer a product and want people to use it from several AI apps.
- Your team keeps rebuilding the same connection for different assistants.

You probably don't if one program calls one service in a fixed order. A direct API call is simpler. See [MCP vs API](/articles/mcp-vs-api) for that choice, and [MCP vs CLI vs skills](/articles/mcp-vs-cli-vs-skills) if your agent already has a terminal.

## What are the limits of MCP?

- **It doesn't make a model accurate.** The model can still pick the wrong tool or misread the result.
- **It doesn't make a server safe.** A local server runs with your user account's access. Read [the MCP security guide](/articles/mcp-security) before you install one.
- **It takes up context.** Tool descriptions use space in the model's working memory unless the app loads them on demand.
- **Support varies.** Apps implement different parts, as the official [client matrix](https://modelcontextprotocol.io/extensions/client-matrix) shows.

## Where to start

To use MCP, [add a connector to Claude](/articles/mcp-connectors-claude). To make something, [build a small server in Python](/articles/how-to-build-an-mcp-server).

## How this was researched

This guide uses the MCP specification, the project's own blog, and Anthropic's announcement, read on December 30, 2026. The connection counts in the socket example are arithmetic, not a measurement.
