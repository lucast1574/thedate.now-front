import assert from "node:assert/strict";
import test from "node:test";
import { loadSource } from "./support/load-source.cjs";

function proxyFixture(
  token,
  fetchImpl = () => Response.json({ status: "ok" }),
) {
  return loadSource("src/lib/api/studio-proxy.ts", {
    mocks: {
      "next/headers": {
        cookies: async () => ({
          get: () => (token ? { value: token } : undefined),
        }),
      },
    },
    globals: { fetch: async (...args) => fetchImpl(...args) },
  }).proxyStudio;
}
function request(method = "GET", origin = "https://crea.thedate.now") {
  return new Request("https://crea.thedate.now/api/backend/events", {
    method,
    headers: { host: "crea.thedate.now", origin },
    ...(method === "GET" ? {} : { body: '{"title":"Fiesta"}' }),
  });
}

test("admin courtesy lookup forwards only the exact email and permits account events", async () => {
  const targets = [];
  const proxy = proxyFixture("local-test-session", (url) => {
    targets.push(url);
    return Response.json([]);
  });
  await proxy(
    new Request(
      "https://crea.thedate.now/api/backend/admin/users?email=tester%40example.test&role=admin",
    ),
    ["admin", "users"],
    "GET",
  );
  const response = await proxy(
    request(),
    ["admin", "users", "tester-id", "events"],
    "GET",
  );
  assert.equal(response.status, 200);
  assert.deepEqual(targets, [
    "https://api.thedate.now/admin/users?email=tester%40example.test",
    "https://api.thedate.now/admin/users/tester-id/events",
  ]);
});

test("organization scope reaches the backend without forwarding arbitrary query options", async () => {
  let target;
  const proxy = proxyFixture("local-test-session", (url) => {
    target = url;
    return Response.json([]);
  });
  await proxy(
    new Request(
      "https://crea.thedate.now/api/backend/events?scope=organization&ownerId=other",
    ),
    ["events"],
    "GET",
  );
  assert.equal(target, "https://api.thedate.now/events?scope=organization");
});

test("studio proxy rejects missing sessions, unsafe paths and foreign origins before forwarding", async () => {
  assert.equal(
    (await proxyFixture()(request(), ["events"], "GET")).status,
    401,
  );
  const proxy = proxyFixture("local-test-session", () => {
    throw new Error("must not reach backend");
  });
  assert.equal(
    (await proxy(request(), ["auth", "register"], "GET")).status,
    404,
  );
  assert.equal(
    (await proxy(request(), ["events", "..", "auth"], "GET")).status,
    404,
  );
  assert.equal(
    (await proxy(request("POST", "https://other.example"), ["events"], "POST"))
      .status,
    403,
  );
  assert.equal(
    (await proxy(request("POST", "not-a-url"), ["events"], "POST")).status,
    403,
  );
});

test("studio proxy preserves method, JSON body, authorization and upstream status", async () => {
  let captured;
  const proxy = proxyFixture("local-test-session", (url, init) => {
    captured = { url, init };
    return Response.json({ error: "Event full" }, { status: 409 });
  });
  const result = await proxy(request("POST"), ["events"], "POST");
  assert.equal(result.status, 409);
  assert.equal((await result.json()).error, "Event full");
  assert.equal(captured.url, "https://api.thedate.now/events");
  assert.equal(
    captured.init.headers.Authorization,
    "Bearer local-test-session",
  );
  assert.equal(captured.init.method, "POST");
  assert.equal(captured.init.body, '{"title":"Fiesta"}');
  assert.equal(captured.init.cache, "no-store");
});

test("backend failures become a controlled 502", async () => {
  const proxy = proxyFixture("local-test-session", async () => {
    throw new Error("offline");
  });
  assert.equal((await proxy(request(), ["events"], "GET")).status, 502);
});

test("malformed session JSON remains a 400 response", async () => {
  const { POST } = loadSource("src/app/api/session/route.ts");
  const result = await POST(
    new Request("https://crea.thedate.now/api/session", {
      method: "POST",
      body: "invalid",
    }),
  );
  assert.equal(result.status, 400);
});

test("scoped collaborator deletion and administrative proxy paths keep auth and origin checks", async () => {
  const proxy = proxyFixture("session");
  assert.equal(
    (
      await proxy(
        request("DELETE"),
        ["events", "event-id", "collaborators", "member-id"],
        "DELETE",
      )
    ).status,
    200,
  );
  assert.equal(
    (
      await proxy(
        request("DELETE", "https://evil.test"),
        ["events", "event-id", "collaborators", "member-id"],
        "DELETE",
      )
    ).status,
    403,
  );
  assert.equal(
    (await proxy(request(), ["admin", "overview"], "GET")).status,
    200,
  );
  assert.equal(
    (await proxy(request(), ["admin", "users", "..", "role"], "GET")).status,
    404,
  );
});

test("OAuth continuations and referral codes reject untrusted redirects and path injection", () => {
  const { safeContinuation, safeReferral } = loadSource(
    "src/lib/auth/continuation.ts",
  );
  assert.equal(safeContinuation("/profile"), "/profile");
  assert.equal(
    safeContinuation("/join/" + "a".repeat(48)),
    "/join/" + "a".repeat(48),
  );
  for (const value of [
    "//evil.test",
    "https://evil.test",
    "/admin?next=https://evil.test",
    "/join/../admin",
    "/join/%2f%2fevil",
  ]) {
    assert.equal(safeContinuation(value), "/");
  }
  assert.equal(safeReferral("b".repeat(24)), "b".repeat(24));
  for (const value of ["a.b", "$where", "../admin", "b".repeat(25)])
    assert.equal(safeReferral(value), "");
});

test("OAuth callback clears state and continuation at their original cookie path", async () => {
  const cleared = [];
  const { GET } = loadSource("src/app/api/auth/google/callback/route.ts", {
    mocks: {
      "next/headers": {
        cookies: async () => ({
          get: () => undefined,
          set: (name, value, options) => cleared.push({ name, value, options }),
        }),
      },
    },
    globals: {
      process: {
        env: {
          GOOGLE_CLIENT_ID: "fixture",
          GOOGLE_CLIENT_SECRET: "fixture",
          NODE_ENV: "production",
        },
      },
    },
  });
  const response = await GET(
    new Request(
      "https://studio.save.thedate.now/api/auth/google/callback?code=fixture",
      { headers: { host: "studio.save.thedate.now" } },
    ),
  );
  assert.equal(response.status, 302);
  assert.equal(cleared.length, 2);
  for (const c of cleared) {
    assert.equal(c.options.path, "/api/auth/google");
    assert.equal(c.options.maxAge, 0);
    assert.equal(c.value, "");
  }
});

test("studio proxy forwards only the supported delivery retry path", async () => {
  let captured;
  const proxy = proxyFixture("local-test-session", (url) => {
    captured = url;
    return Response.json({ phase: "sending" }, { status: 202 });
  });
  const result = await proxy(
    request("POST"),
    ["events", "wedding", "delivery", "retry"],
    "POST",
  );
  assert.equal(result.status, 202);
  assert.equal(
    captured,
    "https://api.thedate.now/events/wedding/delivery/retry",
  );
  assert.equal(
    (
      await proxy(
        request("POST"),
        ["events", "wedding", "delivery", "reset"],
        "POST",
      )
    ).status,
    404,
  );
});

test("guest management forwards authenticated corrections and deletions", async () => {
  const captured = [];
  const proxy = proxyFixture("local-test-session", (url, init) => {
    captured.push({ url, method: init.method });
    return Response.json({ status: "updated" });
  });
  for (const method of ["PATCH", "DELETE"]) {
    const result = await proxy(
      request(method),
      ["events", "wedding", "guests", "guest-one"],
      method,
    );
    assert.equal(result.status, 200);
  }
  assert.deepEqual(captured, [
    {
      url: "https://api.thedate.now/events/wedding/guests/guest-one",
      method: "PATCH",
    },
    {
      url: "https://api.thedate.now/events/wedding/guests/guest-one",
      method: "DELETE",
    },
  ]);
  assert.equal(
    (
      await proxy(
        request("PATCH"),
        ["events", "wedding", "guests", "guest-one", "admin"],
        "PATCH",
      )
    ).status,
    404,
  );
});

test("sharing scope reaches the backend without forwarding arbitrary query options", async () => {
  let target;
  const proxy = proxyFixture("local-test-session", (url) => {
    target = url;
    return Response.json([]);
  });
  await proxy(
    new Request(
      "https://crea.thedate.now/api/backend/events?scope=sharing&ownerId=other",
    ),
    ["events"],
    "GET",
  );
  assert.equal(target, "https://api.thedate.now/events?scope=sharing");
});

test("studio proxy replaces upstream HTML with a private JSON error", async () => {
  for (const status of [200, 401, 503]) {
    const proxy = proxyFixture(
      "session",
      () =>
        new Response("<!DOCTYPE html><h1>Gateway</h1>", {
          status,
          headers: { "Content-Type": "text/html" },
        }),
    );
    const result = await proxy(
      request(),
      ["events", "event", "seating"],
      "GET",
    );
    assert.equal(result.status, 502);
    assert.equal(result.headers.get("Cache-Control"), "private, no-store");
    assert.deepEqual(await result.json(), {
      error: "No se pudo completar la acción",
    });
  }
});
