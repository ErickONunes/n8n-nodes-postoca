# @postoca/n8n-nodes-postoca

This is an n8n community node. It lets you use [Postoca](https://postoca.com.br) in your n8n workflows.

Postoca is a social media tool for agencies: create posts, get client approval, schedule and publish to Instagram, Facebook, TikTok, YouTube, LinkedIn, X, Threads, Pinterest, Bluesky and Google Business Profile.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/sustainable-use-license/) workflow automation platform.

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) and use the package name `@postoca/n8n-nodes-postoca`.

## Operations

| Resource | Operations |
|---|---|
| Post | Create, Get, Get Many, Update, Delete, Send for Approval, Approve, Publish Now |
| Media | Upload, Import From URL, Get Many |
| Brand | Get Many |
| Account | Get Many |
| Metric | Get Many |
| Usage | Get |

## Credentials

1. In Postoca, open **API e MCP** and create a key.
2. In n8n, create a **Postoca API** credential and paste the key.

Use a **write** key to create or change anything. **Approve**, **Publish Now** and *After Creating: Publish* also need a key created by someone with permission to do that in Postoca. An owner or admin can do all of them.

Keep the default **Base URL** unless support tells you to change it.

## Usage

- **Create a post with an image:** use *Media: Upload* (or *Import From URL*), then *Post: Create* with the returned `id` in **Media IDs**.
- **After Creating** decides what happens next. *Keep as Draft* is the default. *Send for Approval* sends the post to the client. *Publish* skips client approval.
- **If creating fails because of validation issues, the draft is already saved.** Update that draft instead of creating the post again.
- **Dates without an offset** are read in the brand's time zone in **Schedule For**, and in the workflow's time zone in the filters.
- **Privacy:** YouTube and TikTok default to private. Change it under **Options** in the network entry.
- **Starting a workflow from Postoca:** add n8n's **Webhook** node (method POST), copy its production URL and register it in Postoca under **API e MCP**. Events: post published, post failed, post approved and changes requested. See the [webhook guide](https://postoca.com.br/docs/webhooks), which also explains how to check the signature.
- Error messages from the Postoca API are in Portuguese.

## Compatibility

Tested with n8n 2.50.20.

## Resources

- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- [Postoca API documentation](https://postoca.com.br/docs)
