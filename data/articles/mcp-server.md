An MCP server is a program that offers tools, data, or prompts to AI applications through the Model Context Protocol. The AI app connects, asks what's available, and calls what it needs. The server does the work and returns the result.

"Server" sounds like a machine in a data center. Often it's a small script on your own laptop.

![Engraved cutaway of a stone workshop with a tool wall, a library, and a shelf of cards, and a gold ribbon entering from outside](/assets/art/mcp-server.webp "Tools on one wall, reference material on another, and one door for every request.")

If the protocol itself is new to you, start with [what is MCP?](/articles/what-is-mcp)

## What does an MCP server do?

It sits between an AI app and a system that the app can't reach alone. A GitHub server turns "list my open pull requests" into the right GitHub request. A file server reads a folder you chose. A database server runs a query.

A server can offer [three kinds of things](https://modelcontextprotocol.io/docs/2026-07-28/learn/server-concepts):

| Feature | What it is | Who decides to use it | Example |
| --- | --- | --- | --- |
| Tools | Actions the model can call | The model | Create a ticket |
| Resources | Read-only data | The application | A file or a table schema |
| Prompts | Ready-made instructions | You | A "summarize this incident" command |

![Diagram of a server's three features: tools, chosen by the model; resources, chosen by the application; and prompts, chosen by the user](/assets/articles/mcp-server-features.webp "The difference is who decides to use each one.")

Tools are the part you'll meet most. A tool has a name, a description, and a list of inputs. The model reads the description to decide when to call it, so a vague description leads to wrong calls.

## What's the difference between a local and a remote server?

| | Local server | Remote server |
| --- | --- | --- |
| Runs on | Your computer | Someone's cloud |
| Connection | Standard input and output (stdio) | HTTP |
| Starts when | The AI app launches it | It's already running |
| Sign-in | Keys in the environment | OAuth recommended, but some use a key or nothing |
| Good for | Files, local databases, developer tools | Shared services and teams |

A local server keeps the traffic between app and server on your machine. The results still go to the model, so they leave your computer if the model runs in the cloud. The server itself can send data out too, so install only ones you trust.

OAuth is the "sign in with your account" flow: you approve access on the service's own page, and the app never sees your password.

## Which port does an MCP server use?

A local stdio server uses no port at all. The app starts it as a child process and passes messages through its input and output.

A remote server uses whatever port its host chooses, normally 443 for HTTPS. In our test, the Python kit's HTTP mode listened on port 8000 by default. The MCP Inspector, a separate test tool, opens on port 6274.

## Where do you find and install MCP servers?

- **The vendor's own documentation.** This is the best first stop, because it links the version the vendor supports.
- **Your AI app's directory.** Claude, VS Code, and others list servers you can add.
- **The official registry.** It's a public list with little screening. Our [analysis of the MCP registry](/articles/mcp-registry) found more than 110,000 active listings.

Installing usually means pasting a web address or a short command. The [Claude connector guide](/articles/mcp-connectors-claude) shows both.

## Are MCP servers free?

The protocol is open source, and many servers are too. You might still pay for:

- The service behind the server, such as a paid API
- Hosting, if you run a remote server
- Model usage, because tool descriptions and results count as input

## Which MCP server is best?

There's no single best one. Start from a task you repeat, then check four things:

1. **Who publishes it?** Prefer the company that owns the service.
2. **What can it change?** Start with a read-only option if there is one.
3. **How many tools does it add?** We [measured five public servers](/articles/mcp-vs-cli-vs-skills#how-many-tokens-do-mcp-tools-use) that ranged from 9 to 38 tools.
4. **Is it maintained?** Look at the last release and the open issues.

If two servers do the same job, take the one with fewer permissions.

## Do MCP servers store your data?

The protocol doesn't require it, and it doesn't forbid it. A server can log every request, so the answer depends on who runs it. Read the provider's privacy policy for remote servers, and the source code for local ones.

## Can you build your own?

Yes. A useful server can be about 30 lines of Python. [Build an MCP server](/articles/how-to-build-an-mcp-server) walks through one that searches a folder of notes, and the [MCP Inspector guide](/articles/mcp-inspector) shows how to test it.

## How this was researched

The definitions come from the official MCP documentation, read on December 30, 2026. The port and tool counts come from servers we ran on the same day.
