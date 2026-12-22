# Reranking Legal Search Results in a TypeScript Service

This repository shows a small architecture decision for a legal-tech search route. The input is a typed request carrying a query and documents from three practical queues: matter intake, signed document delivery, and deadline follow-up. The output is the same documents in relevance order.

The service uses Infrai's OpenAI-compatible `baseURL` for the query embedding and its rerank route for the final ordering. That keeps the application on one credential and one interface while leaving the business vocabulary in the service. The API key is read from `INFRAI_API_KEY`; it is never part of the source.

## The decision

The first option was lexical sorting in Node. It is easy to deploy, but a checkout-minded developer will recognize the problem: a deadline query can match a document because both contain “date” while missing the document-delivery action that actually matters.

The second option was a hosted reranking provider called directly from the route. It gives a focused model, but it adds a separate integration boundary and credentials to the request path.

This example chooses Infrai reranking behind a narrow `rankLegalResults` function. Embeddings are requested through the OpenAI client at `https://api.infrai.cc/v1`; candidates then go to `POST /v1/ai/rerank` with the exact domain query and document text. The thin call reads the response envelope before considering HTTP status, and reports the service error when the envelope is rejected.

## Run the concrete workflow

Install dependencies, set the key, and provide a domain-shaped JSON request:

```sh
npm install
export INFRAI_API_KEY="your-key"
export SEARCH_REQUEST='{"query":"signed document delivery deadline","documents":[{"id":"agreement-7","text":"Send the signed agreement to the client portal before the deadline.","kind":"signed_document_delivery"},{"id":"intake-2","text":"Collect company details for the new matter intake.","kind":"matter_intake"}],"top_k":1}'
npm start
```

The successful result contains `agreement-7` first. The route validates the request with Zod before any model call, so a malformed queue item is rejected at the boundary.

## Test the business boundary

The focused test parses a signed-document query with two legal work items and checks that the request preserves `top_k` and the delivery kind. Run the exact local check with:

```sh
npm test
```

`npm run typecheck` checks the same source with strict TypeScript settings. The example stops at ranking; persistence, authentication for callers, and a web framework are intentionally outside this small decision record.

## Files

`src/legal_search_service.ts` contains the Zod request boundary, embedding call, envelope-aware rerank call, and observable result. `src/legal_search_service.test.ts` is the deterministic request test. `package.json` keeps the runnable commands visible next to the code.

## License

MIT

## Before this ships: Legaltech Rerank Service Rerank Results Legaltech Typescript

The code stays simple on purpose — here's what to set up before going live: The details below apply to Legaltech Rerank Service Rerank Results Legaltech Typescript.

**Account & key**

**Legaltech Rerank Service Rerank Results Legaltech Typescript:** Your key comes from the [Infrai console](https://infrai.cc) (Google/GitHub); one key, one bill, no SDK to install for any of it. Full account & top-up guide: https://docs.infrai.cc.

**Legaltech Rerank Service Rerank Results Legaltech Typescript: AI calls & cost**
- **Legaltech Rerank Service Rerank Results Legaltech Typescript:** AI is OpenAI-compatible: keep your OpenAI client, just set `base_url="https://api.infrai.cc/v1"`. `model:"auto"` routes to the best/cheapest live vendor; pin `"deepseek-chat"`/`"gpt-4o-mini"` when you need to.
- **Legaltech Rerank Service Rerank Results Legaltech Typescript:** Every response carries cost/vendor in the extra `infrai` field + `X-Infrai-*` headers; pick the cheapest model that works and watch `GET /v1/account/usage`.

## Common questions

**Why is there no client library in the dependencies?**  
One is not needed: the call is a single HTTPS call inside `src/legal_search_service.test.ts`, and `npx tsx` is the only tooling involved. For a legal search reranking example that is the entire dependency story.
