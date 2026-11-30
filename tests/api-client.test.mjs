import assert from "node:assert/strict";
import test from "node:test";
import { loadSource } from "./support/load-source.cjs";

test("client gives a safe error when the JSON endpoint emits an HTML page", async () => {
  for (const status of [200, 503]) {
    const { studioAPI, APIRequestError } = loadSource("src/lib/api/client.ts", {
      globals: {
        fetch: async () =>
          new Response("<!DOCTYPE html><h1>Gateway unavailable</h1>", {
            status,
            headers: { "Content-Type": "text/html" },
          }),
      },
    });
    await assert.rejects(studioAPI("/api/backend/events"), (error) => {
      assert.ok(error instanceof APIRequestError);
      assert.equal(error.message, "No se pudo completar la acción");
      assert.equal(error.transient, true);
      return true;
    });
  }
});

test("client preserves JSON API errors for actions the user can address", async () => {
  const { studioAPI, APIRequestError } = loadSource("src/lib/api/client.ts", {
    globals: {
      fetch: async () =>
        Response.json(
          { error: "La lista de destinatarios cambió." },
          { status: 409 },
        ),
    },
  });
  await assert.rejects(studioAPI("/api/backend/events", "POST"), (error) => {
    assert.ok(error instanceof APIRequestError);
    assert.equal(error.message, "La lista de destinatarios cambió.");
    assert.equal(error.transient, false);
    return true;
  });
});
