# Oriane node for n8n

Search Instagram, TikTok and YouTube posts and creator profiles in your n8n workflows, or fetch named accounts and posts live, with [Oriane](https://www.oriane.xyz?utm_source=n8n&utm_medium=distribution).

Find posts by what is written in the caption, said in the video, shown on screen, tagged or mentioned, or by how they look, then filter by platform, format, date, language, country, views and author followers. The node also works as a tool for the n8n AI Agent.

[Installation](#installation) · [Credentials](#credentials) · [Operations](#operations) · [Credits](#credits) · [Examples](#examples) · [Resources](#resources)

## Installation

In n8n, open **Settings > Community nodes**, select **Install**, and enter `@oriane-xyz/n8n-nodes-oriane`. See the n8n [community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/).

## Credentials

1. [Create an Oriane account](https://app.oriane.xyz/signup?utm_source=n8n&utm_medium=distribution).
2. [Create an API key](https://app.oriane.xyz/billing/subscription?tab=api&utm_source=n8n&utm_medium=distribution) in your workspace.
3. In n8n, create an **Oriane API** credential and paste the key.

n8n sends the key as `Authorization: Bearer <key>` to `https://connect.oriane.xyz/rest`, and checks it with the free workspace endpoint when you save the credential.

## Operations

| Resource | Operation | What it does |
| --- | --- | --- |
| Content | Search | Searches indexed posts, reels, shorts and carousels with common filters, or with a full query tree in JSON |
| Content | Acquire | Fetches posts, or the latest posts of accounts, live from the platforms |
| Content | Acquire in Background | Starts a task that fetches many posts live |
| Profile | Search | Searches indexed creator and brand accounts by bio, name, handle, language, location and followers |
| Profile | Acquire | Fetches accounts live from the platforms |
| Profile | Acquire in Background | Starts a task that fetches many accounts live |
| Task | Get | Gets the status, counts and credits of an acquisition task |
| Task | Get Many | Lists the acquisition tasks of the workspace |
| Task | Get Results | Gets the contents or profiles a finished task acquired |
| Asset | Create | Creates an image or text asset to search contents that look like it |
| Account | Get Workspace, Get Wallet, Get Pricing | Reads the workspace, its credit balance and its prices |

Search and Acquire return one item per result. Turn off **Simplify** to get the whole response instead, with the total count, the credits consumed, the aggregations and the targets that could not be fetched.

For filters the fields do not cover, set **Query** to **Using JSON** and send the body of the [search endpoint](https://connect.oriane.xyz/rest/docs), which combines any filter in and/or groups.

## Credits

Searches and acquisitions cost credits for each returned result, and asset creation costs credits for each call. Richer projections cost more: **Basic** is the cheapest, **Default** adds transcripts, on-screen text and author details, and **Full** adds frames and comments. **Account > Get Pricing** returns the prices of your workspace and **Account > Get Wallet** its balance, both for free.

The node defaults to the Basic projection and 10 results. Raise them only as far as the workflow needs.

## Examples

**Weekly brand mentions.** Schedule Trigger, then Oriane **Content > Search** with **Mentioned Handles** `yourbrand` and **Published After** `{{ $now.minus({ days: 7 }).toISO() }}`, then send the results to Slack or a spreadsheet.

**Find creators.** Oriane **Profile > Search** with **Bio Contains** `skincare`, **Min Followers** `10000` and **Platforms** Instagram and TikTok, sorted by followers.

**Look-alike posts.** Oriane **Asset > Create** with an image URL of your product, then **Content > Search** with **Visually Similar to Asset ID** `{{ $json.id }}` and the sort **Most Visually Similar First**.

**Track accounts.** Oriane **Content > Acquire in Background** with the handles of the accounts, then **Task > Get** until the status is `successful`, then **Task > Get Results** with **Return All**.

**AI Agent.** Add the Oriane node as a tool of an AI Agent and ask your question. The agent writes the filters, the sorting and the number of results itself, with no other setup. To let it search by picture, add the node a second time with **Resource** set to **Asset**. Set a field yourself to take it back from the agent, for example **Max Results** to cap the credits of each search.

## Coverage

Oriane indexes accounts with at least 5,000 followers and about two years of their posts. Transcripts exist for videos with at least 5,000 views, and frames for visual search for videos of the last 90 days with at least 20,000 views. Acquire fetches the accounts and posts you name live from the platforms, and they appear in Search shortly after.

## Compatibility

Requires n8n 2.46.1 or later.

## Resources

- [Oriane REST API documentation](https://connect.oriane.xyz/rest/docs)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- [Oriane agent kit](https://github.com/oriane-xyz/agent-kit), the MCP server and the search skill for AI agents

## License

[MIT](LICENSE.md)
