# @greenpt/n8n-nodes-greenpt

This is an n8n community node package. It lets you use [GreenPT](https://greenpt.ai) chat, embedding, reranking and speech-to-text models in your n8n workflows, AI agents and chains, and search the web and read pages and documents.

GreenPT is a sustainable AI platform that serves open-weight models through an OpenAI-compatible API, hosted in Europe, with a US region available.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/sustainable-use-license/) workflow automation platform.

[Installation](#installation)
[Nodes](#nodes)
[Credentials](#credentials)
[Compatibility](#compatibility)
[Usage](#usage)
[Resources](#resources)

## Installation

1. In self-hosted n8n, open **Settings > Community Nodes** and select **Install**. This needs an owner or admin account. If the page has no **Install** button, start n8n with the environment variable `N8N_UNVERIFIED_PACKAGES_ENABLED=true`.
2. Enter `@greenpt/n8n-nodes-greenpt`, accept the risk notice and select **Install**.

The [n8n installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) covers other setups, such as Docker with a queue.

## Nodes

| Node | Type | Use it for |
| --- | --- | --- |
| **GreenPT Chat Model** | Chat model sub-node | The **Chat Model** input of an AI Agent, Basic LLM Chain or other AI root node |
| **Embeddings GreenPT** | Embeddings sub-node | The **Embedding** input of a vector store, to insert and to query documents |
| **Reranker GreenPT** | Reranker sub-node | The **Reranker** input of a vector store with **Rerank Results** turned on |
| **GreenPT** | Action node, also usable as an AI Agent tool | **Create Embedding**, **Rerank Documents**, **Transcribe Audio**, **Search**, **Read Page** and **Read** a document |

Every model list loads live from the region set in your credential, so new GreenPT models appear without updating the package. The chat model list leaves out style variants (`-caveman`, `-honey`, `-ponytail` and their `-lite`/`-ultra` levels) and `-raw` models; select **Expression** and type the ID to use one.

### GreenPT Chat Model

| Parameter | Description |
| --- | --- |
| Model | A GreenPT chat model. Defaults to `glm-5.3`. |
| Maximum Number of Tokens | Upper limit on generated tokens. Reasoning models spend part of this budget on thinking. |
| Max Retries | Retries after a failed request. |
| Sampling Temperature | Randomness of the output, from 0 to 2. |
| Timeout | Request timeout in milliseconds. |
| Top P | Nucleus sampling. Change this or temperature, not both. |

### Embeddings GreenPT

Defaults to `green-embedding`. Use the same embedding model to insert documents and to query them.

### Reranker GreenPT

Defaults to `green-rerank`. **Top N** sets how many documents the vector store returns after reranking; each keeps its `relevanceScore` in its metadata.

### GreenPT

| Resource | Operation | Input | Output |
| --- | --- | --- | --- |
| Model | Create Embedding | Text | `embedding`, `model`, `usage` |
| Model | Rerank Documents | Query, a JSON array of document texts, Top N | One item per document: `index`, `relevanceScore`, `document` |
| Model | Transcribe Audio | An audio file in a binary field, language code; options to identify speakers, punctuate and smart-format | `transcript`, `confidence`, `duration`, `words` |
| Web | Search | What to search for; options for the number of results, the language and reading the pages | One item per result: `title`, `link`, `content` |
| Web | Read Page | The address of a page | `text` as Markdown, `title`, `description`, `language`, `url` |
| Document | Read | A PDF, Word, Excel, PowerPoint, OpenDocument, CSV or HTML file or an image, in a binary field | `text` as Markdown, `fileName` |

Reranking, transcribing, the web and documents need the EU region.

## Credentials

1. Create a GreenPT account at [account.greenpt.ai](https://account.greenpt.ai/onboarding/signup). Every plan includes API access.
2. Create an API key at [account.greenpt.ai/api/keys](https://account.greenpt.ai/api/keys).
3. In n8n, create a **GreenPT API** credential and paste the key.

Leave **Base URL** at `https://api.greenpt.ai/v1`, or set it to `https://api.us.greenpt.ai/v1` to keep requests in the US region.

## Compatibility

Tested with n8n 2.42.6 and 3.7.6. The web and document operations are tested with n8n 2.50.24.

## Usage

### Chat model in an AI agent

1. Add a **Chat Trigger** and an **AI Agent** node, and connect them.
2. Click the agent's **Chat Model** input and choose **GreenPT Chat Model**.
3. Select your **GreenPT API** credential and pick a model.
4. Open the chat and send a message.

The chat model calls GreenPT's Chat Completions endpoint, so tool calling works with the AI Agent node. You can also set any model with an expression, for example to pick a model per item.

### Example workflows

Copy the content of a file, paste it on the n8n canvas and select your credential in the GreenPT nodes.

| File | What it shows |
| --- | --- |
| [ai-agent.json](https://github.com/Green-PT/n8n-nodes-greenpt/blob/main/examples/ai-agent.json) | A chat agent with memory, on a GreenPT chat model |
| [document-search.json](https://github.com/Green-PT/n8n-nodes-greenpt/blob/main/examples/document-search.json) | Documents embedded in a vector store, then searched and reranked |

## Resources

* [GreenPT documentation](https://docs.greenpt.ai)
* [GreenPT in n8n](https://docs.greenpt.ai/automation/n8n)
* [Model cards](https://docs.greenpt.ai/model-cards)
* [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
