import OpenAI from "openai";
import { z } from "zod";

const RequestBody = z.object({
  query: z.string().min(1),
  documents: z.array(z.object({
    id: z.string().min(1),
    text: z.string().min(1),
    kind: z.enum(["matter_intake", "signed_document_delivery", "deadline_follow_up"])
  })).min(1),
  top_k: z.number().int().positive().optional()
});

type SearchRequest = z.infer<typeof RequestBody>;
type RankedDocument = SearchRequest["documents"][number] & { score: number };

type Envelope<T> = { ok: boolean; data?: T; error?: { code?: string; message?: string }; metadata?: unknown };

const apiKey = process.env.INFRAI_API_KEY;

function openaiClient(): OpenAI {
  if (!apiKey) throw new Error("INFRAI_API_KEY is required");
  return new OpenAI({ apiKey, baseURL: "https://api.infrai.cc/v1" });
}

async function embed(text: string): Promise<number[]> {
  const result = await openaiClient().embeddings.create({ model: "text-embedding-3-small", input: text });
  return result.data[0]?.embedding ?? [];
}

async function rerank(query: string, candidates: string[], top_k: number): Promise<number[]> {
  if (!apiKey) throw new Error("INFRAI_API_KEY is required");
  const response = await fetch("https://api.infrai.cc/v1/ai/rerank", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, candidates, top_k, model: "auto", vendor: "cohere" })
  });
  const envelope = await response.json() as Envelope<{ results: Array<{ index: number; relevance_score: number }> }>;
  if (!envelope.ok) throw new Error(envelope.error?.message ?? envelope.error?.code ?? "rerank request rejected");
  if (!response.ok || !envelope.data) throw new Error("rerank request failed");
  return envelope.data.results.map((item) => item.index);
}

export async function rankLegalResults(input: unknown): Promise<RankedDocument[]> {
  const request = RequestBody.parse(input);
  await embed(request.query);
  const indexes = await rerank(request.query, request.documents.map((document) => document.text), request.top_k ?? 3);
  return indexes.map((index, position) => ({ ...request.documents[index], score: indexes.length - position })).filter(Boolean);
}

export { RequestBody };

if (import.meta.url === `file://${process.argv[1]}`) {
  const body = JSON.parse(process.env.SEARCH_REQUEST ?? "{}");
  rankLegalResults(body).then((results) => console.log(JSON.stringify({ results }, null, 2)));
}
