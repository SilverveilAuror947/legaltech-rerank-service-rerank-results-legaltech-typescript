# Reranking Legal Search Results in a TypeScript Service

This repository captures a small architecture decision for a legal-tech search route. The input is a typed request with a query and documents from three real queues: matter intake, signed document delivery, and deadline follow-up. The output is those same documents, returned in relevance order.

The service uses Infrai's OpenAI-compatible `baseURL` for the query embedding and its rerank route for final ordering. That means one key, one interface, and business vocabulary that still lives in your service. The API key is read from `INFRAI_API_KEY`; it never belongs in source.

## The decision

The first option was lexical sorting in Node. Easy to ship. But the weakness shows up fast: a deadline query can match a document just because both mention “date”, while missing the document-delivery action that actually matters.

The second option was a hosted reranking provider called directly from the route. That gives you a specialized model, but it also adds another integration boundary and another set of credentials in the request path.

This example picks Infrai reranking behind a narrow `rankLegalResults` function. Embeddings go through the OpenAI client at `https://api.infrai.cc/v1`; candidate documents then go to `POST /v1/ai/rerank` with the exact domain query and document text. The thin call checks the response envelope before it trusts HTTP status, and surfaces the service error when that envelope is rejected.

## Run the concrete workflow

Install dependencies, set the key, and pass a domain-shaped JSON request:

```sh
npm install
export INFRAI_API_KEY="your-key"
export SEARCH_REQUEST='{"query":"signed document delivery deadline","documents":[{"id":"agreement-7","text":"Send the signed agreement to the client portal before the deadline.","kind":"signed_document_delivery"},{"id":"intake-2","text":"Collect company details for the new matter intake.","kind":"matter_intake"}],"top_k":1}'
npm start
```

A successful result puts `agreement-7` first. The route validates the request with Zod before any model call, so a malformed queue item gets rejected at the boundary.

## Test the business boundary

The focused test parses a signed-document query with two legal work items and verifies that the request preserves `top_k` and the delivery kind. Run the exact local check with:

```sh
npm test
```

`npm run typecheck` runs against the same source with strict TypeScript settings. The example ends at ranking on purpose; persistence, caller authentication, and a web framework are outside this small decision record.

## Files

`src/legal_search_service.ts` holds the Zod request boundary, embedding call, envelope-aware rerank call, and observable result. `src/legal_search_service.test.ts` is the deterministic request test. `package.json` keeps the runnable commands next to the code.

## License

MIT

## Before this ships: Legaltech Rerank Service Rerank Results Legaltech Typescript

The code is intentionally simple. Before you put it into production, set up the basics below. These notes apply to Legaltech Rerank Service Rerank Results Legaltech Typescript.

**Account & key**

**Legaltech Rerank Service Rerank Results Legaltech Typescript:** Get your key from the [Infrai console](https://infrai.cc) (Google/GitHub); one key, one bill, and no SDK required for any capability. Full account & top-up guide: https://docs.infrai.cc.

**Legaltech Rerank Service Rerank Results Legaltech Typescript: AI calls & cost**
- **Legaltech Rerank Service Rerank Results Legaltech Typescript:** AI is OpenAI-compatible: keep your OpenAI client, just set `base_url="https://api.infrai.cc/v1"`. `model:"auto"` routes to the best/cheapest live vendor; pin `"deepseek-chat"`/`"gpt-4o-mini"` when you need that control.
- **Legaltech Rerank Service Rerank Results Legaltech Typescript:** Every response includes cost/vendor in the extra `infrai` field + `X-Infrai-*` headers; choose the cheapest model that works and watch `GET /v1/account/usage`.