"use client";
import React, { useEffect, useState } from "react";
import {
  Radar,
  LayoutDashboard,
  ListTree,
  ChartNoAxesCombined,
  ShieldCheck,
  Umbrella,
  Files,
  BookOpen,
  Building2,
  Layers,
  ChevronRight,
  Plus,
  Download,
  Menu,
  X,
  Search,
  ClipboardList,
  FileText,
  Table2,
  Activity,
  CalendarDays,
} from "lucide-react";
import { categories, eal, score, level, portfolio } from "../lib/model.mjs";
import {
  compact,
  money,
  registerCSV,
  download,
  pdf,
  reportLines,
} from "../lib/exports.mjs";
import { Metrics, Trend, Heat, Breakdown, Monthly } from "../components/charts";
import { Insurance, Treatments, Quant } from "../components/analysis";
import Editor from "../components/editor";
const nav = [
  ["overview", "Overview", LayoutDashboard],
  ["register", "Risk register", ListTree],
  ["analysis", "Quantitative analysis", ChartNoAxesCombined],
  ["mitigation", "Mitigation", ShieldCheck],
  ["insurance", "Insurance", Umbrella],
  ["reports", "Executive reports", Files],
  ["method", "Methodology", BookOpen],
];
const headings = [
  "Enterprise overview",
  "Risk register",
  "Quantitative analysis",
  "Mitigation projects",
  "Insurance analysis",
  "Executive reports",
  "Assessment methodology",
];
const subs = [
  "A consolidated view of exposure, controls, and priority risks.",
  "Assess exposures, assign ownership, and review assessment history.",
  "Explore annual loss distributions and test portfolio assumptions.",
  "Evaluate treatment alternatives and their financial impact.",
  "Compare coverage structures and identify retained exposures.",
  "Download portfolio findings and the underlying risk calculations.",
  "Model definitions, assumptions, and interpretation.",
];
const iso = "https://committee.iso.org/standard/65694.html",
  coso = "https://www.coso.org/enterprise-risk-management";
function Table({ rs, edit, short = false }) {
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            <th>Risk name</th>
            <th>Rating</th>
            {!short && (
              <>
                <th>Owner</th>
                <th>Status</th>
                <th>Deadline</th>
              </>
            )}
            <th>Annual exposure</th>
          </tr>
        </thead>
        <tbody>
          {rs.map((r) => (
            <tr key={r.id}>
              <td>
                <button className="link" onClick={() => edit(r)}>
                  {r.name}
                </button>
                <small>
                  {r.category} · {r.department}
                </small>
              </td>
              <td>
                <span className={"pill " + level(r).toLowerCase()}>
                  {level(r)}
                </span>
              </td>
              {!short && (
                <>
                  <td>{r.owner}</td>
                  <td>{r.status}</td>
                  <td>{r.due}</td>
                </>
              )}
              <td className="num">{compact(eal(r))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rs.length && <p className="empty">No risks match this view.</p>}
    </div>
  );
}
export default function App() {
  const [page, P] = useState("overview"),
    [record, D] = useState(null),
    [error, E] = useState(""),
    [modal, M] = useState(null),
    [menu, U] = useState(false),
    [query, Q] = useState(""),
    [cat, C] = useState("All categories"),
    [cell, H] = useState(null),
    [busy, B] = useState(false);
  async function reload() {
    try {
      const res = await fetch("/api/workspace", { cache: "no-store" }),
        json = await res.json();
      if (!res.ok) throw Error(json.error);
      D(json);
      E("");
    } catch (e) {
      E(e.message);
    }
  }
  useEffect(() => {
    reload();
    const sync = () => {
      const id = location.hash.slice(1);
      P(nav.some((n) => n[0] === id) ? id : "overview");
      U(false);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const go = (id) => {
    location.hash = id;
    P(id);
    U(false);
  };
  async function request(body) {
    const res = await fetch("/api/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, version: record.version }),
    });
    const v = await res.json();
    if (!res.ok) throw Error(v.error || "Request failed");
    return v;
  }
  async function save(body) {
    D(await request(body));
    E("");
  }
  const data = record?.data,
    rs = data?.risks ?? [],
    idx = nav.findIndex((n) => n[0] === page),
    kind =
      page === "mitigation"
        ? "projects"
        : page === "insurance"
          ? "policies"
          : "risks",
    edit = (row) => M({ kind, row }),
    prior = [...rs].sort((a, b) => score(b) - score(a) || eal(b) - eal(a));
  async function exportPDF() {
    B(true);
    try {
      await pdf(data);
    } catch (e) {
      E(e.message);
    } finally {
      B(false);
    }
  }
  const tableCsv = () =>
    download(
      registerCSV(rs),
      "text/csv;charset=utf-8",
      "RiskLens-register.csv",
    );
  const overdue = rs.filter(
    (r) =>
      r.status !== "Complete" && r.due < new Date().toISOString().slice(0, 10),
  ).length;
  return (
    <div className="shell">
      {menu && (
        <button
          className="scrim"
          aria-label="Close navigation"
          onClick={() => U(false)}
        />
      )}
      <aside className={menu ? "shown" : ""}>
        <div className="brand">
          <span className="brandmark">
            <Radar size={31} />
          </span>
          RiskLens
        </div>
        <div className="navgroup">WORKSPACE</div>
        <nav>
          {nav.slice(0, 6).map(([id, label, Icon]) => (
            <a
              key={id}
              aria-current={page === id ? "page" : undefined}
              className={page === id ? "active" : ""}
              href={"#" + id}
              onClick={() => U(false)}
            >
              <Icon size={18} />
              {label}
            </a>
          ))}
        </nav>
        <div className="navgroup resources">RESOURCES</div>
        <nav>
          <a href="#method" className={page === "method" ? "active" : ""}>
            <BookOpen size={18} />
            Methodology
          </a>
        </nav>
        <div className="sidebottom">
          <span className="companyIcon">
            <Building2 size={20} />
          </span>
          <div>
            <b>Meridian Industrial</b>
            <small>Enterprise workspace</small>
          </div>
        </div>
      </aside>
      <main>
        <header>
          <button
            className="mobile"
            aria-label="Open navigation"
            onClick={() => U(true)}
          >
            <Menu size={18} />
          </button>
          <span className="crumb">
            <Layers size={16} /> Workspace <ChevronRight size={13} />{" "}
            <b>{nav[idx][1]}</b>
          </span>
          <div className="synth">
            <i />
            Synthetic demo
          </div>
        </header>
        <div className="content">
          <div className="pagehead">
            <div>
              <div className="eyebrow">
                <i />
                MERIDIAN INDUSTRIAL
              </div>
              <h1>{headings[idx]}</h1>
              <p>{subs[idx]}</p>
            </div>
            {data && (
              <div className="actions">
                {(page === "overview" || page === "reports") && (
                  <button disabled={busy} onClick={exportPDF}>
                    <Download size={16} />
                    {busy ? "Preparing…" : "Export PDF"}
                  </button>
                )}
                {page === "register" && (
                  <button onClick={tableCsv}>
                    <Download size={16} />
                    CSV
                  </button>
                )}
                {["overview", "register", "insurance", "mitigation"].includes(
                  page,
                ) && (
                  <button className="primary" onClick={() => M({ kind })}>
                    <Plus size={16} />
                    Add{" "}
                    {kind === "risks"
                      ? "risk"
                      : kind === "policies"
                        ? "policy"
                        : "project"}
                  </button>
                )}
              </div>
            )}
          </div>
          {error && (
            <div role="alert" className="error">
              {error} <button onClick={reload}>Reload workspace</button>
            </div>
          )}
          {!data && !error && <p>Loading assessments…</p>}
          {data && (
            <>
              {page === "overview" && (
                <>
                  <div className="sectionCaption">
                    <span>Portfolio snapshot</span>
                    <i />
                  </div>
                  <Metrics risks={rs} />
                  <div className="duo">
                    <Trend history={data.history} />
                    <Heat
                      risks={rs}
                      open={(l, s) => {
                        H([l, s]);
                        Q("");
                        C("All categories");
                        go("register");
                      }}
                    />
                  </div>
                  <div className="duo lower">
                    <section className="panel">
                      <div className="panelHead">
                        <div>
                          <h2>Priority risks</h2>
                          <p>Highest residual risk scores</p>
                        </div>
                        <button
                          onClick={() => {
                            H(null);
                            go("register");
                          }}
                        >
                          View register
                        </button>
                      </div>
                      <Table rs={prior.slice(0, 4)} edit={edit} short />
                    </section>
                    <Breakdown risks={rs} />
                  </div>
                  <section className="panel">
                    <h2>Key risk indicators</h2>
                    <div className="kri">
                      <div>
                        <b>{overdue}</b> overdue open actions
                      </div>
                      <div>
                        <b>{data.incidents.length}</b> recorded incidents
                      </div>
                      <div>
                        <b>
                          {money(
                            data.incidents.reduce((a, x) => a + x.loss, 0),
                          )}
                        </b>{" "}
                        recorded incident losses
                      </div>
                    </div>
                    <details>
                      <summary>
                        Control effectiveness by assessment month
                      </summary>
                      <div className="scroll">
                        <table>
                          <thead>
                            <tr>
                              <th>Assessment month</th>
                              <th>Inherent EAL</th>
                              <th>Residual EAL</th>
                              <th>Modeled reduction</th>
                            </tr>
                          </thead>
                          <tbody>
                            {Monthly(data.history)
                              .slice()
                              .reverse()
                              .map((x) => (
                                <tr key={x.month}>
                                  <td>{x.month}</td>
                                  <td>{money(x.baseline)}</td>
                                  <td>{money(x.exposure)}</td>
                                  <td>{x.effect.toFixed(1)}%</td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                    </details>
                  </section>
                </>
              )}
              {page === "register" && (
                <section className="panel">
                  <div className="panelHead">
                    <h2>
                      Enterprise risks <em>{rs.length}</em>
                    </h2>
                  </div>
                  <div className="filters">
                    <label className="search">
                      <Search size={16} />
                      <input
                        aria-label="Search risks"
                        placeholder="Search risks or owners…"
                        value={query}
                        onChange={(e) => Q(e.target.value)}
                      />
                    </label>
                    <select
                      aria-label="Risk category"
                      value={cat}
                      onChange={(e) => C(e.target.value)}
                    >
                      {["All categories", ...categories].map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                    {cell && (
                      <button onClick={() => H(null)}>
                        Likelihood {cell[0]} × impact {cell[1]} <X size={14} />
                      </button>
                    )}
                  </div>
                  <Table
                    rs={prior.filter(
                      (r) =>
                        (!cell ||
                          (r.likelihood === cell[0] &&
                            r.severity === cell[1])) &&
                        (cat === "All categories" || cat === r.category) &&
                        (r.name + " " + r.owner + " " + r.department)
                          .toLowerCase()
                          .includes(query.toLowerCase()),
                    )}
                    edit={edit}
                  />
                </section>
              )}
              {page === "analysis" && (
                <Quant
                  key={record.version}
                  data={data}
                  request={request}
                  fail={E}
                />
              )}
              {page === "mitigation" && <Treatments data={data} edit={edit} />}
              {page === "insurance" && <Insurance data={data} edit={edit} />}
              {page === "reports" && (
                <>
                  <div className="duo equal">
                    <section className="panel report">
                      <FileText />
                      <h2>Executive briefing</h2>
                      <p>
                        Portfolio metrics, priority exposures, treatment
                        economics, and recommendations.
                      </p>
                      <button onClick={exportPDF} disabled={busy}>
                        <Download size={15} />
                        Download PDF
                      </button>
                    </section>
                    <section className="panel report">
                      <Table2 />
                      <h2>Risk register & calculations</h2>
                      <p>
                        Export all assessments, financial estimates, ownership,
                        and deadlines.
                      </p>
                      <button onClick={tableCsv}>
                        <Download size={15} />
                        Download CSV
                      </button>
                    </section>
                  </div>
                  <section className="panel">
                    <h2>Executive summary</h2>
                    {reportLines(data)
                      .slice(5, 8)
                      .map((s) => (
                        <p key={s}>{s}</p>
                      ))}
                  </section>
                  <section className="panel">
                    <h2>Historical incidents</h2>
                    {data.incidents.map((i) => (
                      <div className="listrow" key={i.date}>
                        <b>
                          {rs.find((r) => r.id === i.riskId)?.name || i.riskId}
                        </b>
                        <span>
                          {i.date} · {money(i.loss)}
                        </span>
                      </div>
                    ))}
                  </section>
                </>
              )}
              {page === "method" && (
                <section className="panel method">
                  <h2>How RiskLens measures exposure</h2>
                  {[
                    [
                      "Assessment and ownership",
                      "Owners rate inherent likelihood and impact from 1 to 5. Their product is the inherent score. Residual score applies the remaining control fraction. Thresholds of 4, 9, and 15 distinguish moderate, high, and critical exposures.",
                    ],
                    [
                      "Annual loss and controls",
                      "Frequency × mean event loss gives inherent expected annual loss. Existing controls reduce severity by the entered percentage. The portfolio sums residual expected losses before insurance. Control effectiveness is the fraction of inherent exposure removed.",
                    ],
                    [
                      "Portfolio and history",
                      "The enterprise score is four times the unweighted average residual score. Historical points use the last available assessment for each risk at each recorded month end. Historical estimates reflect the assumptions recorded at the time.",
                    ],
                    [
                      "Frequency, severity, and dependence",
                      "Each simulated year draws Poisson counts and lognormal losses with log standard deviation 0.8. The default assumes independent risks. Shared stress applies one common frequency multiplier across risks for each year. P5 and P95 are favorable and adverse scenarios. Losses can exceed P99.",
                    ],
                    [
                      "Treatment and transfer",
                      "One-year net benefit equals residual expected loss times proposed reduction, less cost. ROI divides net benefit by cost. Each insurance structure transfers the loss above its deductible up to its occurrence limit. Premiums are annual and shown separately.",
                    ],
                    [
                      "Interpretation",
                      "All company data, incidents, and assumptions are synthetic. Control reductions are estimates. The model omits inflation, discounting, contractual exclusions, aggregate limits, and industry calibration. Review estimates with the assigned owner.",
                    ],
                  ].map(([h, t]) => (
                    <article key={h}>
                      <h3>{h}</h3>
                      <p>{t}</p>
                    </article>
                  ))}
                  <h3>Framework references</h3>
                  <p>
                    Ownership, evaluation, treatment, monitoring, and reporting
                    draw on selected ISO 31000 and COSO ERM principles. RiskLens
                    makes no certification or compliance claim.
                  </p>
                  <a href={iso}>ISO 31000</a> · <a href={coso}>COSO ERM</a>
                  <hr />
                  <a href="/RiskLens-source.zip" download>
                    Download the repository and portfolio guide
                  </a>
                </section>
              )}
            </>
          )}
        </div>
      </main>
      {modal && (
        <Editor {...modal} data={data} close={() => M(null)} save={save} />
      )}
    </div>
  );
}
