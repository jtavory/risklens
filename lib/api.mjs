import { seedData } from "./seed.mjs";
import { mutate } from "./mutations.mjs";
import { simulate } from "./model.mjs";
const json = (value, status = 200) =>
  Response.json(value, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
export function workspaceAPI(db) {
  async function read() {
    const q = db
      .prepare("SELECT data,version FROM workspaces WHERE id=?")
      .bind("demo");
    let row = await q.first();
    if (!row) {
      await db
        .prepare(
          "INSERT OR IGNORE INTO workspaces(id,version,data) VALUES(?,1,?)",
        )
        .bind("demo", JSON.stringify(seedData()))
        .run();
      row = await q.first();
    }
    return { data: JSON.parse(row.data), version: row.version };
  }
  async function GET() {
    try {
      return json(await read());
    } catch {
      return json(
        { error: "Workspace unavailable. Reload to reconnect." },
        503,
      );
    }
  }
  async function POST(req) {
    try {
      const origin = req.headers.get("origin");
      if (!origin || origin !== new URL(req.url).origin)
        return json({ error: "Origin rejected" }, 403);
      if (!req.headers.get("content-type")?.startsWith("application/json"))
        return json({ error: "JSON required" }, 415);
      const raw = await req.text();
      if (raw.length > 13000) return json({ error: "Request too large" }, 413);
      let body;
      try {
        body = JSON.parse(raw);
      } catch {
        return json({ error: "Invalid JSON" }, 400);
      }
      const { data, version } = await read();
      if (body?.version !== version)
        return json(
          { error: "The workspace changed. Reload before retrying." },
          409,
        );
      try {
        if (body.op === "simulate") {
          if (typeof body.stress !== "boolean")
            throw Error("Invalid dependence setting.");
          return json(
            simulate(data.risks, body.iterations, body.seed, body.stress),
          );
        }
        mutate(data, body);
      } catch (e) {
        return json({ error: e.message }, 422);
      }
      const payload = JSON.stringify(data);
      if (new TextEncoder().encode(payload).length > 1500000)
        return json({ error: "Workspace history has reached capacity." }, 422);
      const result = await db
        .prepare(
          "UPDATE workspaces SET version=version+1,data=? WHERE id=? AND version=?",
        )
        .bind(payload, "demo", version)
        .run();
      return result.meta.changes === 1
        ? json({ data, version: version + 1 })
        : json(
            { error: "Another assessment was saved. Reload before retrying." },
            409,
          );
    } catch {
      return json({ error: "Unable to complete the request." }, 503);
    }
  }

  return { GET, POST };
}
