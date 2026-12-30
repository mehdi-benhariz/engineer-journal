An MCP gateway is a service that sits between your AI apps and your MCP servers. Apps connect to one address. The gateway checks who's asking, decides which tools they can use, passes the call on, and keeps a record.

You probably don't need one for yourself. It starts to pay off when several people share several servers.

![Engraved drawing of a stone lock house where several channels meet, with gates, a control wheel, and gold ribbons passing through](/assets/art/mcp-gateway.webp "Every channel passes one gatehouse.")

## What does an MCP gateway do?

- **Sign-in:** people use their company account once, instead of one key per server.
- **Allowlist:** each team sees only the servers and tools it's approved for. This holds only if the servers refuse connections that go around the gateway.
- **Credentials:** the gateway holds the service keys, so they aren't copied onto laptops.
- **Logs:** one record shows who called which tool, and when.
- **Tool search:** some gateways load tools on demand, so the model doesn't read hundreds of descriptions.

![Diagram comparing two setups: without a gateway, three apps each connect to three servers with nine links; with a gateway, three apps and three servers share six links through one control point](/assets/articles/mcp-gateway-before-after.webp "Fewer links matter less than having one place for rules and logs.")

## MCP gateway vs API gateway

| | API gateway | MCP gateway |
| --- | --- | --- |
| Main traffic | Requests from code | Tool calls chosen by a model |
| Rules apply to | Addresses and methods | Tools, servers, and people |
| Extra job | Rate limits and routing | Which tools the model can see |
| Log shows | Which address was called | Which tool, and for whom |

An API gateway can stand in front of a remote MCP server. Without MCP support, though, it might treat every tool call as the same request. The [July 2026 version](https://blog.modelcontextprotocol.io/posts/2026-07-28/) helps by putting the method and tool name in HTTP headers, so ordinary network tools can route and log calls.

## When do you need one?

A gateway is worth it if two or more of these are true:

- More than one team uses MCP.
- Servers reach customer data, money, or production systems.
- You can't list which servers people have connected.
- An auditor or customer will ask who did what.
- Keys for the same service sit on many laptops.

## When don't you need one?

Skip it if you're one developer with a few local servers, or a small team that uses one vendor's hosted server. Pinned versions, small permissions, and approval prompts go further. [The MCP security guide](/articles/mcp-security) has the list.

A gateway also adds a system to run. If it stops, every tool stops.

## What are the options?

These three take different approaches. We read their documentation and didn't test them, so this isn't a ranking.

| Option | What it is | Suits |
| --- | --- | --- |
| [Docker MCP Gateway](https://docs.docker.com/ai/mcp-catalog-and-toolkit/mcp-gateway/) | Open source. Runs servers in isolated containers. Built into Docker Desktop's MCP Toolkit, or a manual install | Developers who want local servers contained |
| [Cloudflare MCP server portals](https://developers.cloudflare.com/cloudflare-one/access-controls/ai-controls/mcp-portals/) | Hosted. One address with chosen tools per portal. Remote servers only | Companies that already use Cloudflare for access |
| [Amazon Bedrock AgentCore Gateway](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html) | Managed. Turns existing APIs and Lambda functions into tools | Teams building agents on AWS |

Most comparison pages for this topic come from companies that sell a gateway. Check who wrote the one you're reading.

## Can you do it without a gateway?

Sometimes. MCP has an [Enterprise-Managed Authorization](https://modelcontextprotocol.io/extensions/auth/enterprise-managed-authorization) extension that lets a company control access through its identity provider. It covers who can connect. It doesn't give you one log of every tool call, and both the app and the server must support it.

Some AI apps also let administrators choose which connectors people can use. Check that first, because you might already have it.

## What should you ask before you buy?

1. Which protocol versions does it support, for both apps and servers?
2. Does it cover local servers, or only remote ones?
3. Can you allow one tool and block another on the same server?
4. Whose identity reaches the service: the person's, or a shared account?
5. What goes in the logs, and can you keep private content out of them?
6. Can it notice when a server changes a tool's description?
7. Can people skip the gateway and use a server's direct address?
8. Are a server's new tools blocked until someone approves them?
9. What happens to users if the gateway is down?

Question four matters most. With a shared account, the service can't tell people apart, and everyone gets the same access.

## Does a gateway stop prompt injection?

No. It can limit the damage, because a blocked tool can't be called through it. But the model still reads the text, and an attack that uses approved tools still looks like normal use. Keep a person in the loop for actions you can't undo.

## Where to start

Write down the servers in use and what each one can reach. Remove what nobody needs. If the remaining list is short, you might not need a gateway yet. If you're new to the topic, read [what an MCP server is](/articles/mcp-server) first.

## How this was researched

Product details come from each vendor's documentation, read on December 30, 2026. The two-or-more test for needing a gateway is our judgment, not a standard.
