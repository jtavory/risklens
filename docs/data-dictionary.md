# Data dictionary

| Object or field | Definition and constraints |
| --- | --- |
| workspaces.id | Primary key. The synthetic organization uses demo. |
| workspaces.version | Integer revision, initially 1. Each committed mutation increments it. |
| workspaces.data | JSON document containing risks, projects, policies, incidents and history. |
| risks.id | Stable identifier. Seed uses R-101 through R-112. Later records receive prefixed UUIDs. |
| name, owner, department, controls | Required trimmed text up to 220 characters. Controls describe measures already implemented. |
| category | Operational, Financial, Technology, Strategic or Compliance. |
| likelihood, severity | Integer 1–5 ordinal assessments. The separate financial frequency and impact inputs drive dollar estimates. |
| frequency | Expected events per year, 0–10. Several events can occur within one year. |
| impact | Arithmetic mean gross USD loss per event, 0–1 billion. |
| control | Estimated percentage reduction in event severity, whole percent 0–100. |
| due, status | Valid ISO calendar date and Monitoring, In progress, Planned or Complete. |
| projects.id, name, riskId | Identified project linked to one active risk. Multiple alternatives may link to one risk. |
| projects.strategy | Avoidance, Reduction, Retention or Transfer. |
| projects.cost, reduction | First-year USD cost, 0–1 billion, and estimated incremental reduction in current residual loss, 0–100%. |
| policies.id, name, riskId | Each policy structure links to one exposure scenario. |
| deductible, limit, premium | Per-event deductible, maximum per-event payment, and annual premium in USD, each 0–1 billion. |
| incidents.date, riskId, loss | Synthetic historical event date, original risk reference and realized USD loss. Read-only demonstration records. |
| history.date, event, risk | ISO timestamp, event type and full assessment snapshot. Changes append a snapshot. Deletions retain the final snapshot. |
| historical aggregate | Latest assessment of each surviving risk at the last recorded observation in a month. Months with no observations have no plotted point. |
| KRI counts | Critical residual scores, overdue open actions, recorded incident count and total historical incident losses. |
| currency | USD throughout. Financial summaries round for display. Downloads retain model precision. |

