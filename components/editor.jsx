"use client";
import { useEffect, useRef, useState } from "react";
import { X, Trash2 } from "lucide-react";
import { fields } from "../lib/mutations.mjs";
import { money } from "../lib/exports.mjs";
import { eal, score, inherent } from "../lib/model.mjs";
const labels = {
  riskId: "Linked risk",
  frequency: "Expected events / year",
  impact: "Mean loss per event ($)",
  control: "Control effectiveness (%)",
  likelihood: "Likelihood (1–5)",
  severity: "Impact rating (1–5)",
  due: "Mitigation deadline",
  cost: "First-year cost ($)",
  reduction: "Expected loss reduction (%)",
  deductible: "Per-event deductible ($)",
  limit: "Per-event limit ($)",
  premium: "Annual premium ($)",
};
export default function Editor({ kind, row, data, close, save }) {
  const dlg = useRef(null),
    [step, setStep] = useState(false),
    [busy, B] = useState(false),
    [err, E] = useState("");
  const defs = fields[kind],
    single = { risks: "risk", projects: "project", policies: "policy" }[kind];
  useEffect(() => {
    dlg.current.showModal();
  }, []);
  async function submit(op, values) {
    B(true);
    E("");
    try {
      await save({ kind, op, id: row?.id, values });
      close();
    } catch (e) {
      E(e.message);
    } finally {
      B(false);
    }
  }
  return (
    <dialog
      ref={dlg}
      onCancel={(e) => {
        if (busy) e.preventDefault();
        else close();
      }}
    >
      <div className="dialoghead">
        <div>
          <div className="eyebrow">Meridian Industrial</div>
          <h2>
            {row ? "Edit" : "New"} {single}
          </h2>
        </div>
        <button aria-label="Close" disabled={busy} onClick={close}>
          <X size={17} />
        </button>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const values = Object.fromEntries(new FormData(e.currentTarget));
          for (const [key, s] of Object.entries(defs))
            if (Array.isArray(s) && typeof s[0] === "number")
              values[key] = +values[key];
          submit(row ? "edit" : "create", values);
        }}
      >
        <div className="formgrid">
          {Object.entries(defs).map(([key, s]) => {
            const title =
              labels[key] ||
              (typeof s === "string" ? s : key[0].toUpperCase() + key.slice(1));
            const nums = Array.isArray(s) && typeof s[0] === "number",
              opts =
                s === "risk"
                  ? data.risks.map((r) => [r.id, r.name])
                  : Array.isArray(s) && !nums
                    ? s.map((v) => [v, v])
                    : null;
            return (
              <label key={key}>
                {title}
                {opts ? (
                  <select
                    required
                    name={key}
                    defaultValue={row?.[key] ?? opts[0]?.[0]}
                  >
                    {opts.map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    required
                    name={key}
                    defaultValue={row?.[key] ?? (nums ? s[0] : "")}
                    type={nums ? "number" : s === "date" ? "date" : "text"}
                    min={nums ? s[0] : undefined}
                    max={nums ? s[1] : undefined}
                    step={nums ? s[2] : undefined}
                    maxLength={220}
                  />
                )}
              </label>
            );
          })}
        </div>
        {row && kind === "risks" && (
          <details>
            <summary>Assessment history</summary>
            {data.history
              .filter((h) => h.risk.id === row.id)
              .slice()
              .reverse()
              .map((h, i) => (
                <div className="hist" key={i}>
                  <b>
                    {h.date.slice(0, 10)} · {h.event}
                  </b>
                  <span>
                    Inherent {inherent(h.risk)} · residual{" "}
                    {score(h.risk).toFixed(1)} · {money(eal(h.risk))}
                  </span>
                </div>
              ))}
          </details>
        )}
        {err && (
          <p role="alert" className="error">
            {err}
          </p>
        )}
        {step && (
          <div className="error">
            Permanently delete this {single}?{" "}
            <button
              type="button"
              disabled={busy}
              onClick={() => submit("delete")}
            >
              Confirm deletion
            </button>{" "}
            <button type="button" onClick={() => setStep(false)}>
              Keep
            </button>
          </div>
        )}
        <div className="dialogfoot">
          {row && (
            <button type="button" disabled={busy} onClick={() => setStep(true)}>
              <Trash2 size={15} />
              Delete
            </button>
          )}
          <div className="grow" />
          <button type="button" disabled={busy} onClick={close}>
            Cancel
          </button>
          <button className="primary" disabled={busy}>
            {busy ? "Saving…" : "Save " + single}
          </button>
        </div>
      </form>
    </dialog>
  );
}
