# RiskLens

RiskLens is a single-workspace enterprise risk assessment application for Meridian Industrial, a fictional manufacturer. The seed includes 12 risks across five categories, 72 historical assessments, four incidents, four mitigation alternatives and three policies. All values are synthetic and denominated in USD.

## Run locally

Install Node.js 22.13 or newer with npm and Python 3 for source packaging. Unzip this repository, open a terminal in the directory containing package.json, and run the following on macOS or Linux.

```sh
npm ci
npm test
python3 scripts/package-source.py
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_yellow_sprite.sql
npm start
```

Open the local URL printed by Wrangler. Run the migration once per new local database. The first workspace request seeds the records. Later restarts retain edits in the local database. Run `npm run build` again after source changes. Run `npm run samples` to regenerate the sample PDF and CSV. The downloadable source archive can be regenerated with the Python command above.

## Demonstrate in three minutes

1. Open Overview. Read the $3,172,475 residual expected annual loss and 3 critical risks. Click the top-right heat-map cell to isolate supplier concentration.
2. Open the risk. Its inherent score is 25, residual score is 18.5 and annual expected loss is $596,440. Expand its assessment history. In a local copy, increase control effectiveness from 26% to 36% and save. Annual supplier exposure falls by $80,600. Reload to verify persistence.
3. Open Quantitative analysis. Run 5,000 years with seed 42, then repeat with shared stress. Compare P95 to the analytical mean. Retain the same seed when comparing runs.
4. Open Mitigation. The baseline supplier project costs $80,000 and models $226,647 of annual avoided loss. Open Insurance and apply a $1.5M covered event to the cyber layer. It transfers $1M and retains $500,000.
5. Download the executive PDF and register CSV in Executive reports. For a presentation without live edits, use the artifacts in samples/.

## Implementation

React 19 with Next.js App Router conventions runs on Vinext and Cloudflare Workers. Server-side JavaScript runs the same model the UI uses for analytical summaries. A D1 SQL database persists the workspace. SVG charts, keyboard-accessible heat-map controls, and native dialogs support the display and editing flows. PDF generation uses a bundled copy of pdf-lib. No market data, credentials, or paid feeds are required to run locally.

| Directory | Contents |
| --- | --- |
| app, components | Dashboard, register, quantitative analysis, treatment, insurance, reporting, and methodology |
| app/api/workspace, lib | HTTP endpoints, validation, seed, analytical model, and exports |
| db, drizzle | Database definition and initial SQL migration |
| tests | Calculation, data-integrity, API and SQLite persistence tests |
| docs | Architecture, data dictionary, methodology, resume bullets and interview guide |
| samples | Seed-based PDF briefing and risk register CSV |

## Hosting and access

The managed deployment uses owner-private site access. Run a personal interview demonstration by opening the site while signed in or screen-sharing. The standalone local server binds to loopback. The application contains one writable workspace and relies on its hosting gateway for access control. For a multi-user rollout, implement identity-based workspace authorization, role separation, attributable audit records, backups and retention policies before connecting another organization’s data. This build has no tenant isolation or independent user login.

To publish the repository to your own GitHub account, create an empty repository named risklens. From the extracted source root, run the following, replacing YOUR_ACCOUNT with your GitHub username. GitHub may prompt for your account credentials.

```sh
git init -b main
git add .
git commit -m "Add RiskLens enterprise risk assessment platform"
git remote add origin https://github.com/YOUR_ACCOUNT/risklens.git
git push -u origin main
```

The included GitHub Actions workflow tests and builds on pushes and pull requests. The source archive excludes runtime state, database contents, dependencies, deployment credentials and Git history. Generating the archive is optional for local analytics and required for the in-app repository download.

## Portfolio materials

Start with [the interview and portfolio guide](docs/portfolio.md). The [architecture](docs/architecture.md), [data dictionary](docs/data-dictionary.md) and [methodology](docs/methodology.md) provide the implementation details behind the demonstration.

