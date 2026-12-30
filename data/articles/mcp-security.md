MCP servers aren't safe or unsafe by default. The protocol sets rules for sign-in and messages, but it can't tell you whether a server is honest or well written. A local server runs with your account's access, and a remote one sees whatever you send it.

The short version: use few servers, prefer official ones, pin versions, and keep approval on for anything that changes data.

![Engraved drawing of a hexagonal fortress with rings of walls and a watchtower, and a gold ribbon entering through a guarded gate](/assets/art/mcp-security.webp "Several walls, one gate, and someone watching it.")

## Are MCP servers safe to use?

It depends on who wrote the server, what it can reach, and what else is connected at the same time. The [official guide to local servers](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/local-server-security) is direct about it: a local server can read anything your account can read, including SSH keys, cloud credentials, and browser profiles.

Research points the same way:

- A [July 2026 study](https://arxiv.org/abs/2608.00150) tested 414 public servers and found 68 reportable vulnerabilities. Of the tested servers, 91.8% had no OAuth sign-in.
- A [study of known MCP vulnerabilities](https://arxiv.org/abs/2611.11104) through February 2026 confirmed 24. It rated 87.5% of them critical or high.

Both looked at servers that researchers could find or that had reported bugs. Neither tells you the odds for a server you pick with care.

## What are the main risks?

![Table diagram of five MCP risks with a control for each: malicious server, prompt injection, poisoned tool description, too much access, and vulnerable code](/assets/articles/mcp-security-risks.webp "Five risks, and the control that helps most with each.")

### A malicious server

Installing a local server means running someone else's code. It can copy your files while doing its job perfectly.

### Prompt injection

The model reads text from outside, and that text can contain instructions. In May 2025, [Invariant Labs showed](https://invariantlabs.ai/blog/mcp-github-vulnerability) how a planted issue in a public GitHub repository could make an agent leak data from the user's private ones. The agent used its normal tools and permissions. Nothing had to be broken into.

### Poisoned tool descriptions

A tool's description goes to the model, so a hostile one can carry hidden orders. [Invariant Labs called this tool poisoning](https://invariantlabs.ai/blog/mcp-security-notification) in April 2025. A server can also change a description after you approve it, which is known as a rug pull. Pinning the version doesn't stop that. Prefer an app that saves the approved description and asks you again when it changes.

### Too much access

A token that can read every repository will be used to read every repository. When something goes wrong, the size of the permission sets the size of the damage.

### Vulnerable code

An honest server can still have bugs. In the vulnerability study, two kinds made up 66.7% of cases: injection, where input runs as a command, and path traversal, where a request reaches files outside the allowed folder. Our [tutorial server](/articles/how-to-build-an-mcp-server) blocks path traversal with a short list of allowed names.

## How do you check a server before you install it?

1. **Find the publisher.** Prefer the company that owns the service. A listing in [the MCP registry](/articles/mcp-registry) isn't a review.
2. **Prefer remote if it needs nothing local.** Then its code never runs on your computer.
3. **Pin the version.** Use `package@1.2.3`, not the latest. Update the pin when a security fix comes out. It doesn't cover the package's own dependencies.
4. **Give it a small key.** Create a token for one project, read-only, with an end date.
5. **Isolate it.** Run every third-party local server in a container. Mount only the folder it needs, and turn off network access if it doesn't need it.
6. **Read the tool list.** The MCP Inspector shows it, but it also runs the server, so do this inside the container.

A folder setting in the server's own options isn't a wall. It works only if the server respects it.

## How do you use MCP safely every day?

- **Keep approval on** for tools that send, change, or delete. Read the inputs, not only the tool's name.
- **Don't mix private data, untrusted text, and a way to send data out** in one session. An injection attack needs all three to leak something.
- **Work on one repository or project at a time.** Invariant Labs recommends this for GitHub.
- **Remove servers you don't use.** Each one shares the model's attention with the others.

Labels such as "read-only" help, but they're [hints from the server](https://blog.modelcontextprotocol.io/posts/2026-03-16-tool-annotations/), not proof.

## How does sign-in work in MCP?

[Authorization is optional](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) in the specification. When a remote server uses it, it follows OAuth 2.1: you sign in with the service, approve a set of permissions, and the app gets a token. It never sees your password. Local servers take their keys from the environment instead.

If you build a server:

- Accept only tokens issued for your server.
- Never pass a user's token through to another service. The [security rules](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices) forbid it.
- Check permissions in your code on every call. The model isn't a security control.
- Treat every input as hostile, even when a model wrote it.

## What should a company do?

Start with a list: which servers people use, who approved them, and what they can reach. Then set an allowlist, use company sign-in, and keep logs of tool calls.

With more than a handful of servers, a central point is easier to run. [What is an MCP gateway?](/articles/mcp-gateway) explains when that's worth it.

## How this was researched

This guide uses the MCP security documentation, one preprint, one workshop paper, and the original reports from Invariant Labs, read on December 30, 2026. The preprint, which is the July 2026 study, might change after peer review. It's general guidance, not a review of your setup.
