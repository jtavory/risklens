import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { workspaceAPI } from "../lib/api.mjs";
function setup() {
  const sql = new DatabaseSync(":memory:");
  sql.exec(
    readFileSync(
      new URL("../drizzle/0000_yellow_sprite.sql", import.meta.url),
      "utf8",
    ),
  );
  const binding = {
    prepare(query) {
      return {
        bind(...args) {
          return {
            async first() {
              return sql.prepare(query).get(...args);
            },
            async run() {
              return { meta: sql.prepare(query).run(...args) };
            },
          };
        },
      };
    },
  };
  const api = workspaceAPI(binding),
    origin = "https://risk.test";
  const post = (body, headers = {}) =>
    api.POST(
      new Request(origin + "/api/workspace", {
        method: "POST",
        body: JSON.stringify(body),
        headers: {
          "Content-Type": "application/json",
          Origin: origin,
          ...headers,
        },
      }),
    );
  return { api, post, sql };
}
test("SQL migration, cold initialization, saved revision and stale write protection", async () => {
  const { api, post, sql } = setup();
  try {
    const initial = await (await api.GET()).json();
    const values = { ...initial.data.risks[0], name: "Verification record" };
    const body = { version: 1, op: "create", kind: "risks", values };
    const results = await Promise.all([post(body), post(body)]);
    assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
    const saved = await (await api.GET()).json();
    assert.equal(saved.version, 2);
    assert.equal(saved.data.risks.length, 13);
    assert.equal(saved.data.history.at(-1).risk.name, "Verification record");
    const id = saved.data.risks.at(-1).id;
    assert.equal(
      (await post({ op: "delete", kind: "risks", version: 2, id })).status,
      200,
    );
    const deleted = await (await api.GET()).json();
    assert.equal(deleted.data.risks.length, 12);
    assert.equal(deleted.data.history.at(-1).event, "Deleted");
  } finally {
    sql.close();
  }
});
test("API rejects cross-origin writes, invalid values and wrong content types", async () => {
  const { post, sql } = setup();
  try {
    assert.equal(
      (await post({}, { Origin: "https://other.test" })).status,
      403,
    );
    assert.equal(
      (await post({}, { "Content-Type": "text/plain" })).status,
      415,
    );
    assert.equal(
      (await post({ version: 1, kind: "risks", op: "create", values: {} }))
        .status,
      422,
    );
    assert.equal(
      (
        await post({
          version: 1,
          op: "simulate",
          iterations: 100,
          seed: 9,
          stress: false,
        })
      ).status,
      200,
    );
  } finally {
    sql.close();
  }
});
