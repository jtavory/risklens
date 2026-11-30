import { eal, gross, score, portfolio, level, mitigation } from "./model.mjs";
export const money = (n) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
export const compact = (n) =>
  n >= 1e6
    ? "$" + (n / 1e6).toFixed(2) + "M"
    : n >= 1e3
      ? "$" + (n / 1e3).toFixed(0) + "K"
      : money(n);
export function csv(rows) {
  return (
    "\uFEFF" +
    rows
      .map((row) =>
        row
          .map((v) => {
            const text = String(v ?? "");
            return (
              '"' +
              (typeof v === "string" && /^[\s]*[=+@-]/.test(text) ? "'" : "") +
              text.replaceAll('"', '""') +
              '"'
            );
          })
          .join(","),
      )
      .join("\r\n")
  );
}
export function download(content, type, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
export function registerCSV(rs) {
  const keys = [
    "id",
    "name",
    "department",
    "category",
    "owner",
    "likelihood",
    "severity",
    "frequency",
    "impact",
    "control",
    "controls",
    "due",
    "status",
  ];
  return csv([
    [
      ...keys,
      "Inherent score",
      "Residual score",
      "Gross EAL USD",
      "Residual EAL USD",
    ],
    ...rs.map((r) => [
      ...keys.map((k) => r[k]),
      r.likelihood * r.severity,
      score(r),
      gross(r),
      eal(r),
    ]),
  ]);
}
export function reportLines(data) {
  const { risks, projects, policies, incidents } = data,
    p = portfolio(risks),
    top = [...risks].sort((a, b) => eal(b) - eal(a));
  return [
    "MERIDIAN INDUSTRIAL  /  SYNTHETIC DEMONSTRATION",
    "Enterprise risk briefing",
    new Date().toISOString().slice(0, 10),
    "",
    "Portfolio position",
    risks.length +
      " assessed risks | " +
      p.critical +
      " critical | " +
      p.score.toFixed(1) +
      "/100 enterprise score",
    "Annual residual exposure " +
      money(p.exposure) +
      "; inherent exposure " +
      money(p.baseline) +
      ".",
    "Estimated reduction from existing controls: " + p.effect.toFixed(1) + "%.",
    "",
    "Priority exposures",
    ...top
      .slice(0, 5)
      .map(
        (r) =>
          r.name + " | " + r.owner + " | " + money(eal(r)) + " | " + level(r),
      ),
    "",
    "Treatment decisions",
    ...projects.map(
      (x) =>
        x.name +
        " | modeled first-year net benefit " +
        money(
          mitigation(
            risks.find((r) => r.id === x.riskId),
            x,
          ).net,
        ),
    ),
    "",
    "Insurance and incidents",
    policies.length +
      " policy alternatives recorded; " +
      incidents.length +
      " historical incidents.",
    "Review deductibles and event limits against severe single-loss scenarios.",
    "",
    "Recommendations",
    ...(top[0]
      ? [
          "Review " +
            top[0].name +
            " with " +
            top[0].owner +
            " by " +
            top[0].due +
            ".",
        ]
      : []),
    "Validate control estimates against incident and recovery evidence.",
    "",
    "Methodology and limitations",
    "Annual loss = event frequency x mean event severity x remaining control fraction.",
    "Score = mean residual likelihood-impact score scaled from 25 to 100.",
    "Insurance layers are per occurrence. Exclusions and aggregate limits require separate review.",
    "Frequency is Poisson; severity is lognormal with log standard deviation 0.8.",
    "Inputs are synthetic judgments. Estimates are sensitive to frequency and tail assumptions.",
  ];
}
export async function pdf(data) {
  if (!window.PDFLib) {
    await new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "/vendor/pdf-lib.min.js";
      s.onload = res;
      s.onerror = () => rej(Error("PDF engine failed to load"));
      document.head.appendChild(s);
    });
  }
  download(
    await pdfBytes(data, window.PDFLib),
    "application/pdf",
    "RiskLens-executive-brief.pdf",
  );
}
export async function pdfBytes(data, engine) {
  const { PDFDocument, StandardFonts, rgb } = engine,
    doc = await PDFDocument.create(),
    font = await doc.embedFont(StandardFonts.Helvetica),
    bold = await doc.embedFont(StandardFonts.HelveticaBold);
  let page, y;
  function newPage() {
    page = doc.addPage([612, 792]);
    page.drawRectangle({
      x: 0,
      y: 736,
      width: 612,
      height: 56,
      color: rgb(0.07, 0.14, 0.2),
    });
    page.drawText("RiskLens", {
      x: 42,
      y: 755,
      font: bold,
      size: 18,
      color: rgb(1, 1, 1),
    });
    y = 703;
  }
  newPage();
  for (const line of reportLines(data)) {
    let words = line.replace(/[^ -~]/g, " ").split(" "),
      buf = "";
    const write = (t) => {
      if (y < 44) newPage();
      page.drawText(t, {
        x: 42,
        y,
        font: line.length < 32 ? bold : font,
        size: 11,
      });
      y -= 16;
    };
    for (const word of words) {
      if (font.widthOfTextAtSize(buf + word, 11) > 515) {
        write(buf);
        buf = "";
      }
      buf += word + " ";
    }
    write(buf);
  }
  return await doc.save();
}
