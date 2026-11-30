import { readFile, writeFile, mkdir } from "node:fs/promises";
import { runInThisContext } from "node:vm";
import { seedData } from "../lib/seed.mjs";
import { pdfBytes, registerCSV } from "../lib/exports.mjs";
const pdfSource = await readFile(
  new URL("../public/vendor/pdf-lib.min.js", import.meta.url),
  "utf8",
);
const module = { exports: {} };
runInThisContext("(function(module,exports){" + pdfSource + "\n})")(
  module,
  module.exports,
);
const d = seedData();
await mkdir("samples", { recursive: true });
await writeFile(
  "samples/meridian-executive-brief.pdf",
  await pdfBytes(d, module.exports),
);
await writeFile("samples/meridian-risk-register.csv", registerCSV(d.risks));
