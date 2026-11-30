"use client";
import React, { useState } from "react";
import { Play, Download, Shield, SlidersHorizontal } from "lucide-react";
import { eal, layer, mitigation, sum } from "../lib/model.mjs";
import { csv, compact, money, download } from "../lib/exports.mjs";
export function Quant({ data, request, fail }) {
  const [n, N] = useState(5000),
    [seed, S] = useState(42),
    [stress, T] = useState(false),
    [res, R] = useState(null),
    [busy, B] = useState(false);
  const rs = data.risks,
    mean = sum(rs, eal);
  async function run(e) {
    e.preventDefault();
    B(true);
    try {
      R(await request({ op: "simulate", iterations: +n, seed: +seed, stress }));
    } catch (e) {
      fail(e.message);
    } finally {
      B(false);
    }
  }
  return (
    <>
      <section className="panel">
        <div className="panelHead">
          <div>
            <h2>Annual loss simulation</h2>
            <p>Compound Poisson frequency and lognormal event severity</p>
          </div>
          <SlidersHorizontal size={19} />
        </div>
        <form className="inlineform" onSubmit={run}>
          <label>
            Iterations
            <input
              type="number"
              min="100"
              max="20000"
              value={n}
              required
              onChange={(e) => N(e.target.value)}
            />
          </label>
          <label>
            Random seed
            <input
              type="number"
              min="0"
              max="2147483647"
              value={seed}
              required
              onChange={(e) => S(e.target.value)}
            />
          </label>
          <label>
            Frequency dependence
            <select
              value={String(stress)}
              onChange={(e) => T(e.target.value === "true")}
            >
              <option value="false">Independent risks</option>
              <option value="true">Shared stress year</option>
            </select>
          </label>
          <button className="primary" disabled={busy}>
            <Play size={15} />
            {busy ? "Simulating…" : "Run simulation"}
          </button>
        </form>
        <p className="helper">
          A shared stress year doubles all frequencies in 20% of years. Other
          years use 75% of baseline frequency, preserving the long-run mean.
        </p>
      </section>
      {res && (
        <>
          <div className="metrics">
            {[
              ["Favorable · P5", res.p05],
              ["Simulated mean", res.mean],
              ["Adverse · P95", res.p95],
              ["Severe · P99", res.p99],
            ].map(([l, v]) => (
              <div className="metric" key={l}>
                <span>{l}</span>
                <strong>{compact(v)}</strong>
              </div>
            ))}
          </div>
          <section className="panel">
            <div className="panelHead">
              <div>
                <h2>Annual loss exceedance</h2>
                <p>
                  {res.iterations.toLocaleString()} simulated years · seed{" "}
                  {res.seed} · {res.stress ? "shared stress" : "independent"} ·
                  analytical mean {compact(mean)}
                </p>
              </div>
              <button
                onClick={() =>
                  download(
                    csv([
                      ["Annual loss USD", "Probability of greater loss"],
                      ...res.curve.map((x) => [x.loss, x.prob]),
                    ]),
                    "text/csv",
                    "RiskLens-exceedance.csv",
                  )
                }
              >
                <Download size={15} />
                CSV
              </button>
            </div>
            <svg
              role="img"
              aria-label="Probability of annual loss greater than the horizontal axis threshold"
              viewBox="0 0 680 214"
              className="trend"
            >
              {[0, 0.25, 0.5, 0.75, 1].map((p) => (
                <g key={p}>
                  <line
                    x1="54"
                    x2="650"
                    y1={172 - p * 145}
                    y2={172 - p * 145}
                    stroke="#dfe5e8"
                  />
                  <text x="48" y={176 - p * 145} textAnchor="end">
                    {p * 100}%
                  </text>
                </g>
              ))}
              <polyline
                fill="none"
                stroke="#207777"
                strokeWidth="3"
                points={res.curve
                  .map(
                    (x) =>
                      54 +
                      (596 * x.loss) / Math.max(1, res.curve.at(-1).loss) +
                      "," +
                      (172 - x.prob * 145),
                  )
                  .join(" ")}
              />
              {[0, 0.25, 0.5, 0.75, 1].map((p) => (
                <text x={54 + 596 * p} y="200" textAnchor="middle" key={p}>
                  {compact(res.curve.at(-1).loss * p)}
                </text>
              ))}
            </svg>
          </section>
        </>
      )}
      <section className="panel">
        <h2>Frequency sensitivity</h2>
        <p>
          Increase one risk’s annual frequency by 20% while holding all other
          inputs fixed.
        </p>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Risk</th>
                <th>Base EAL</th>
                <th>Portfolio increase</th>
                <th>Stressed portfolio EAL</th>
              </tr>
            </thead>
            <tbody>
              {[...rs]
                .sort((a, b) => eal(b) - eal(a))
                .map((r) => (
                  <tr key={r.id}>
                    <td>{r.name}</td>
                    <td>{money(eal(r))}</td>
                    <td>{money(0.2 * eal(r))}</td>
                    <td>{money(mean + 0.2 * eal(r))}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
export function Treatments({ data, edit }) {
  const ranked = data.projects
    .map((p) => {
      const r = data.risks.find((r) => r.id === p.riskId);
      return { ...p, r, ...mitigation(r, p) };
    })
    .sort((a, b) => b.net - a.net);
  return (
    <section className="panel">
      <h2>Mitigation priorities</h2>
      <p>
        Ranked by projected first-year net benefit. Alternatives are evaluated
        individually.
      </p>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {[
                "Project / risk",
                "Strategy",
                "Cost",
                "Reduction",
                "Loss avoided",
                "Net benefit",
                "ROI",
              ].map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ranked.map((p) => (
              <tr key={p.id}>
                <td>
                  <button className="link" onClick={() => edit(p)}>
                    {p.name}
                  </button>
                  <small>{p.r.name}</small>
                </td>
                <td>{p.strategy}</td>
                <td>{money(p.cost)}</td>
                <td>{p.reduction}%</td>
                <td>{money(p.saved)}</td>
                <td>{money(p.net)}</td>
                <td>
                  {p.roi === null ? "N/A" : (100 * p.roi).toFixed(0) + "%"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!ranked.length && <p>No projects recorded.</p>}
    </section>
  );
}
export function Insurance({ data, edit }) {
  const [loss, L] = useState(1500000),
    [filter, F] = useState("All risks");
  const choices = data.policies.filter(
    (p) => filter === "All risks" || p.riskId === filter,
  );
  return (
    <>
      <section className="panel">
        <h2>Insurance structure comparison</h2>
        <p>Apply the same single-occurrence loss to each selected policy.</p>
        <div className="inlineform">
          <label>
            Occurrence loss (USD)
            <input
              type="number"
              min="0"
              max="10000000000"
              value={loss}
              onChange={(e) =>
                L(Math.min(1e10, Math.max(0, Number(e.target.value))))
              }
            />
          </label>
          <label>
            Linked exposure
            <select value={filter} onChange={(e) => F(e.target.value)}>
              <option>All risks</option>
              {data.risks.map((r) => (
                <option value={r.id} key={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {[
                  "Policy / exposure",
                  "Deductible",
                  "Limit",
                  "Annual premium",
                  "Transferred",
                  "Retained",
                ].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {choices.map((p) => {
                const result = layer(loss, p);
                return (
                  <tr key={p.id}>
                    <td>
                      <button className="link" onClick={() => edit(p)}>
                        {p.name}
                      </button>
                      <small>
                        {data.risks.find((r) => r.id === p.riskId)?.name}
                      </small>
                    </td>
                    <td>{money(p.deductible)}</td>
                    <td>{money(p.limit)}</td>
                    <td>{money(p.premium)}</td>
                    <td>{money(result.transferred)}</td>
                    <td>{money(result.retained)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!choices.length && <p>No matching policy.</p>}
        <p className="helper">
          Each row assumes the event is covered. Policies are compared
          separately. Contract exclusions and annual aggregate limits are
          outside this model.
        </p>
      </section>
      <section className="panel">
        <h2>Coverage gaps to investigate</h2>
        {data.risks
          .filter((r) => !data.policies.some((p) => p.riskId === r.id))
          .map((r) => (
            <div className="listrow" key={r.id}>
              <b>{r.name}</b>
              <span>No policy linked · {compact(eal(r))} EAL</span>
            </div>
          ))}
      </section>
    </>
  );
}
