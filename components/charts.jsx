"use client";
import React, { useState } from "react";
import {
  BarChart3,
  Activity,
  ShieldCheck,
  TriangleAlert,
  Wallet,
  ChevronDown,
  Grid2X2,
  TrendingUp,
} from "lucide-react";
import {
  portfolio,
  eal,
  gross,
  sum,
  categories,
  colors,
} from "../lib/model.mjs";
import { compact, money } from "../lib/exports.mjs";
export function Monthly(history) {
  const live = new Map(),
    months = new Map();
  for (const h of [...history].sort((a, b) => a.date.localeCompare(b.date))) {
    if (h.event === "Deleted") live.delete(h.risk.id);
    else live.set(h.risk.id, h.risk);
    months.set(h.date.slice(0, 7), portfolio([...live.values()]));
  }
  return [...months].map(([month, p]) => ({ month, ...p }));
}
export function Metrics({ risks }) {
  const p = portfolio(risks);
  const cards = [
    [
      "Annual exposure",
      compact(p.exposure),
      "Expected residual loss",
      Wallet,
      "blue",
    ],
    [
      "Enterprise risk score",
      p.score.toFixed(1),
      "Mean residual score",
      Activity,
      "navy",
    ],
    [
      "Critical risks",
      String(p.critical).padStart(2, "0"),
      "of " + risks.length + " assessed risks",
      TriangleAlert,
      "red",
    ],
    [
      "Control effectiveness",
      p.effect.toFixed(0) + "%",
      "Modeled loss reduction",
      ShieldCheck,
      "teal",
    ],
  ];
  return (
    <div className="metrics">
      {cards.map(([label, value, note, Icon, c], i) => (
        <div className={"metric " + c} key={label}>
          <div className="metricLabel">
            <span>{label}</span>
            <Icon size={17} />
          </div>
          <strong>
            {value}
            {i === 1 && <small> / 100</small>}
          </strong>
          <span className="sub">
            {i === 2 && <i className="dot redDot" />}
            {note}
          </span>
        </div>
      ))}
    </div>
  );
}
export function Trend({ history }) {
  const [range, change] = useState(6),
    [hover, set] = useState(null);
  const rows = Monthly(history).slice(-range),
    max = Math.max(1, ...rows.map((x) => x.baseline)) * 1.12;
  const x = (i) => 65 + (i * 480) / Math.max(1, rows.length - 1),
    y = (v) => 174 - (v / max) * 150;
  const path = (k) =>
    rows.map((r, i) => (i ? "L" : "M") + x(i) + "," + y(r[k])).join(" ");
  const month = (s) =>
    new Date(s + "-15T12:00Z").toLocaleDateString("en-US", {
      month: "short",
      timeZone: "UTC",
    });
  return (
    <section className="panel">
      <div className="panelHead">
        <div>
          <h2>Exposure trend</h2>
          <p>Annualized financial exposure over time</p>
        </div>
        <select
          aria-label="Trend period"
          value={range}
          onChange={(e) => {
            change(+e.target.value);
            set(null);
          }}
        >
          <option value="6">6 months</option>
          <option value="3">3 months</option>
          <option value="120">All history</option>
        </select>
      </div>
      <div className="legend">
        <span>
          <i style={{ background: "#1b7378" }} />
          Residual exposure
        </span>
        <span>
          <i className="dashed" />
          Inherent exposure
        </span>
      </div>
      <svg
        className="trend"
        viewBox="0 0 580 215"
        role="img"
        aria-label="Monthly inherent and residual expected loss"
      >
        <defs>
          <linearGradient id="fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#90c8c0" stopOpacity=".4" />
            <stop offset="100%" stopColor="#90c8c0" stopOpacity=".04" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3, 4].map((t) => (
          <g key={t}>
            <line
              x1="65"
              x2="547"
              y1={y((max * t) / 4)}
              y2={y((max * t) / 4)}
              stroke="#e1e7eb"
              strokeDasharray="3 4"
            />
            <text x="52" textAnchor="end" y={y((max * t) / 4) + 4}>
              {compact((max * t) / 4).replace(".00", "")}
            </text>
          </g>
        ))}
        {rows.length > 0 && (
          <>
            <path
              d={
                path("exposure") + " L" + x(rows.length - 1) + ",174 L65,174 Z"
              }
              fill="url(#fill)"
            />
            <path
              d={path("baseline")}
              fill="none"
              stroke="#8295a7"
              strokeWidth="2.5"
              strokeDasharray="6 5"
            />
            <path
              d={path("exposure")}
              fill="none"
              stroke="#23767a"
              strokeWidth="3"
            />
            {rows.map((r, i) => (
              <g
                key={r.month}
                tabIndex="0"
                onFocus={() => set(r)}
                onBlur={() => set(null)}
                onMouseEnter={() => set(r)}
                onMouseLeave={() => set(null)}
              >
                <rect
                  x={x(i) - 20}
                  width="40"
                  y="10"
                  height="170"
                  fill="transparent"
                />
                <circle
                  cx={x(i)}
                  cy={y(r.exposure)}
                  r="4.2"
                  stroke="#23767a"
                  strokeWidth="2"
                  fill="white"
                />
                <text x={x(i)} y="199" textAnchor="middle">
                  {month(r.month)}
                </text>
                <title>{r.month + " · " + money(r.exposure)}</title>
              </g>
            ))}
          </>
        )}
      </svg>
      <div className="chartFoot">
        <i className="dot" />
        {hover
          ? hover.month + " · " + money(hover.exposure) + " residual"
          : rows.length
            ? "Latest assessment · " + rows.at(-1).month
            : "No assessment history"}
      </div>
    </section>
  );
}
const heat = ["#e1ebdf", "#cbdcbe", "#eae2b3", "#edca99", "#e8a68f", "#ce8078"];
const tone = (n) =>
  n <= 3 ? 0 : n <= 6 ? 1 : n <= 9 ? 2 : n <= 12 ? 3 : n <= 16 ? 4 : 5;
export function Heat({ risks, open }) {
  return (
    <section className="panel">
      <div className="panelHead">
        <div>
          <h2>Risk heat map</h2>
          <p>Inherent likelihood × impact</p>
        </div>
        <Grid2X2 className="panelIcon" size={18} />
      </div>
      <div className="heatwrap">
        <span className="vertical">Likelihood</span>
        <div className="heat">
          {[5, 4, 3, 2, 1].map((l) => (
            <React.Fragment key={l}>
              <span>{l}</span>
              {[1, 2, 3, 4, 5].map((s) => {
                const n = risks.filter(
                  (r) => r.likelihood === l && r.severity === s,
                ).length;
                return (
                  <button
                    key={s}
                    onClick={() => open(l, s)}
                    aria-label={
                      "Likelihood " + l + ", impact " + s + ", " + n + " risks"
                    }
                    style={{ background: heat[tone(l * s)] }}
                  >
                    {n || "·"}
                  </button>
                );
              })}
            </React.Fragment>
          ))}
          <span />
          {[1, 2, 3, 4, 5].map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
      </div>
      <div className="axis">Impact</div>
      <div className="chartFoot scale">
        Low{" "}
        {heat.map((c) => (
          <i key={c} style={{ background: c }} />
        ))}{" "}
        High
      </div>
    </section>
  );
}
export function Breakdown({ risks }) {
  const [group, set] = useState("category");
  const items = Object.entries(
    risks.reduce(
      (a, r) => ({ ...a, [r[group]]: (a[r[group]] || 0) + eal(r) }),
      {},
    ),
  ).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...items.map((x) => x[1]));
  return (
    <section className="panel">
      <div className="panelHead">
        <div>
          <h2>Exposure breakdown</h2>
          <p>Residual expected annual loss</p>
        </div>
        <select
          aria-label="Group exposure"
          value={group}
          onChange={(e) => set(e.target.value)}
        >
          <option value="category">Category</option>
          <option value="department">Department</option>
        </select>
      </div>
      <div className="bars">
        {items.map(([label, value], i) => (
          <div key={label}>
            <div>
              <span>{label}</span>
              <b>{compact(value)}</b>
            </div>
            <div className="track">
              <i
                style={{
                  width: (100 * value) / max + "%",
                  background: colors[i % colors.length],
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
