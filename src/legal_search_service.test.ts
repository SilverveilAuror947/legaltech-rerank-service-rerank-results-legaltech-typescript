import assert from "node:assert/strict";
import { RequestBody } from "./legal_search_service.ts";

const parsed = RequestBody.parse({
  query: "signed document delivery deadline",
  documents: [
    { id: "a", text: "Send the signed agreement to the client portal before the deadline.", kind: "signed_document_delivery" },
    { id: "b", text: "Collect company details for the new matter intake.", kind: "matter_intake" }
  ],
  top_k: 1
});

assert.equal(parsed.documents[0].kind, "signed_document_delivery");
assert.equal(parsed.top_k, 1);
console.log("legal request boundary passed");
