The official MCP Registry is a public list of MCP servers at `registry.modelcontextprotocol.io`. On December 30, 2026, it had 110,376 active listings. A listing isn't a safety check, and the registry says so itself.

We downloaded every latest listing to see what's in there.

![Engraved drawing of a vast archive with long rows of filing cabinets, a ladder, and a gold ribbon running to one open drawer](/assets/art/mcp-registry.webp "More drawers than anyone can open.")

## What is the MCP Registry?

It's a catalog of descriptions, not a place that stores or runs servers. Each entry says what the server is called, who published it, and where to get it: a package, a web address, or both.

It opened as a preview on [September 8, 2025](https://blog.modelcontextprotocol.io/posts/2025-09-08-mcp-registry-preview/), and it's [still marked as one](https://modelcontextprotocol.io/registry/about). It's mainly meant for marketplaces and other directories, which add their own ratings and checks. AI apps then read those.

## How many MCP servers are there?

| Listings | Count |
| --- | --- |
| All latest listings | 112,091 |
| Active | 110,376 |
| Deprecated | 1,715 |

That's the number of listings, not of useful servers. At least 23 still carry the placeholder text "Description of my MCP server." Private servers don't appear at all, so the true total is unknown.

## How fast is it growing?

Quickly, and most of it is new. We drew a random sample of 1,500 active listings and looked up when each was first published.

![Bar chart of when sampled listings were first published, rising from 4.1 percent in June 2026 to 23.3 percent in November and 30.2 percent in December](/assets/articles/mcp-registry-growth.webp "More than half of the sampled listings first appeared in November or December 2026.")

About 30% first appeared in December 2026, and another 23% in November. With a sample this size, those shares could be off by about 2 percentage points either way.

Being new isn't bad, but it means there's little track record. In the same sample, 58% had only ever published one version.

## Are MCP servers local or remote?

Mostly remote. About two-thirds of active listings offer only a web address.

![Bar chart of how active listings are delivered: remote only 67.2 percent, package only 25.9 percent, both 6.1 percent, and neither 0.8 percent](/assets/articles/mcp-registry-delivery.webp "Most listings point to a hosted server, not to something you install.")

Among the packages, npm leads with 23,985, followed by PyPI with 7,096 and container images with 3,084.

This matters for trust. You can read the code of a package before you run it. With a remote server, you see only what it says about itself.

About 58% of active listings link to a source code repository.

## Who publishes them?

A namespace is the first part of a server's name, such as `io.github.someone`. It's close to one per publisher. There are 69,117, and 62,880 of them have published a single server.

It's also uneven. The ten largest namespaces hold 14.2% of active listings, so the total partly reflects a few bulk publishers.

## Is a server in the registry safe?

Don't assume so. The registry confirms that a publisher controls its namespace, such as a GitHub account or a domain. It doesn't review the code.

Its [moderation policy](https://modelcontextprotocol.io/registry/moderation-policy) calls the registry "quite permissive" and tells users to "assume minimal-to-no moderation." It removes illegal content, malware, spam, and completely broken servers. Low quality and security bugs aren't reasons for removal.

## How do you choose a server from the list?

1. Search the vendor's own site first. If it has an official server, use that.
2. Check that the namespace matches the company, such as `com.example` for `example.com`.
3. Open the repository and look at recent changes and issues.
4. Pin the exact version when you install it, and update it for security fixes.
5. Read the tool descriptions before you approve anything.

[The MCP security guide](/articles/mcp-security) explains each check.

## What about MCP marketplaces?

Marketplaces and app directories sit on top of lists like this one. Some review what they list, and some copy everything. Ask what "verified" means on that site, because it might only confirm who published the server.

## How do you publish a server?

The [official quickstart](https://modelcontextprotocol.io/registry/quickstart) has the current steps:

1. Publish your package, for example to npm, with your server name in it.
2. Describe the server in a `server.json` file.
3. Sign in and publish with the `mcp-publisher` command-line tool.

Haven't built one yet? [Start with this tutorial](/articles/how-to-build-an-mcp-server).

## How we collected the data

We read the registry's public API on December 30, 2026, and kept the latest version of each listing. Percentages use the 110,376 active listings unless we say otherwise.

First publication dates come from a random sample of 1,500 active listings, checked one by one. Listings that were removed or marked as deprecated aren't in the sample, so it describes today's list and not every server ever published.

[Download the summary data (CSV)](/assets/articles/mcp-registry-summary-2026-12-30.csv).
