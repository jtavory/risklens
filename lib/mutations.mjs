import { categories, lifecycle, strategies } from "./model.mjs";
export const fields = {
  risks: {
    name: "Risk name",
    owner: "Risk owner",
    department: "Department",
    category: categories,
    likelihood: [1, 5, 1],
    severity: [1, 5, 1],
    frequency: [0, 10, 0.01],
    impact: [0, 1000000000, 0.01],
    control: [0, 100, 1],
    controls: "Existing controls",
    due: "date",
    status: lifecycle,
  },
  projects: {
    name: "Project name",
    riskId: "risk",
    strategy: strategies,
    cost: [0, 1000000000, 0.01],
    reduction: [0, 100, 1],
  },
  policies: {
    name: "Policy name",
    riskId: "risk",
    deductible: [0, 1000000000, 0.01],
    limit: [0, 1000000000, 0.01],
    premium: [0, 1000000000, 0.01],
  },
};
export function mutate(
  data,
  body,
  now = new Date().toISOString(),
  uuid = () => crypto.randomUUID(),
) {
  const { kind, op, id, values } = body;
  if (
    !Object.hasOwn(fields, kind) ||
    !["create", "edit", "delete"].includes(op)
  )
    throw Error("Unsupported action.");
  const list = data[kind],
    index = list.findIndex((x) => x.id === id);
  if (op !== "create" && index < 0) throw Error("Record no longer exists.");
  if (op === "delete") {
    if (
      kind === "risks" &&
      [...data.projects, ...data.policies].some((x) => x.riskId === id)
    )
      throw Error(
        "Remove linked projects and policies before deleting this risk.",
      );
    if (kind === "risks")
      data.history.push({ date: now, event: "Deleted", risk: list[index] });
    list.splice(index, 1);
    return;
  }
  if (op === "create" && list.length >= 100)
    throw Error("Workspace limit is 100 records per module.");
  const row = {
    id:
      op === "create"
        ? { risks: "R", policies: "I", projects: "P" }[kind] + "-" + uuid()
        : id,
  };
  for (const [key, spec] of Object.entries(fields[kind])) {
    const v = values?.[key];
    let ok = false;
    if (Array.isArray(spec)) {
      if (typeof spec[0] === "number") {
        ok =
          typeof v === "number" &&
          Number.isFinite(v) &&
          v >= spec[0] &&
          v <= spec[1] &&
          (spec[2] !== 1 || Number.isInteger(v));
      } else ok = spec.includes(v);
    } else if (spec === "risk") ok = data.risks.some((r) => r.id === v);
    else if (spec === "date")
      ok =
        typeof v === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(v) &&
        Number.isFinite(Date.parse(v)) &&
        new Date(v).toISOString().slice(0, 10) === v;
    else ok = typeof v === "string" && v.trim().length > 0 && v.length <= 220;
    if (!ok) throw Error("Check the " + key + " field.");
    row[key] = typeof v === "string" ? v.trim() : v;
  }
  if (op === "create") list.push(row);
  else list[index] = row;
  if (kind === "risks")
    data.history.push({
      date: now,
      event: op === "create" ? "Created" : "Reassessed",
      risk: { ...row },
    });
}
