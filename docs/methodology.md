# Methodology and limitations

## Assessment

The illustrative 1–5 ratings describe relative likelihood and impact. An inherent score of 25 represents the highest ordinal priority. Residual score multiplies inherent score by one minus the control reduction. Residual scores below 4 are low, 4 to below 9 are moderate, 9 to below 15 are high, and 15 or more are critical. The heat map uses inherent ratings and counts. The priority register ranks residual scores and breaks ties on dollars of residual expected loss. The enterprise score equals the mean residual score multiplied by four. This management indicator has no interpretation as an event probability.

## Frequency and severity

Let λ be expected annual frequency, m the arithmetic mean event severity, and c the control fraction. Inherent EAL equals λm. Residual EAL equals λm(1−c). Portfolio EAL sums risk-level estimates. Insurance is assessed separately. In the synthetic baseline, inherent EAL is $4,424,700 and residual EAL is $3,172,475. The implied 28.3% control effectiveness weights risks by inherent exposure. It measures a modeled reduction. Observed incidents alone cannot establish a causal control benefit.

For each simulated year and risk, generate a Poisson event count. Event losses are independent lognormal draws with log standard deviation 0.8. A unit-mean draw is exp(0.8Z−0.32) with standard normal Z. Multiply by m(1−c), sum within each risk and then across risks. Poisson counts use the multiplicative algorithm and normal values use Box–Muller. The seeded generator is for reproducible demonstration runs. Bounds of 100 to 20,000 years control runtime.

## Dependence, scenarios and sensitivity

The baseline assumes independent counts and event severities across risks. Shared stress draws a common frequency multiplier once per year. It equals 2 with probability 0.2 and 0.75 otherwise. Its expected value is 1. The stress mode creates positive count dependence and changes dispersion while preserving analytical EAL. More granular dependency calibration would require credible joint incident or exposure data.

P5 denotes a favorable year, the sample mean the expected case, P95 an adverse year and P99 a severe tail year. A lognormal distribution has unbounded support. A literal worst-case portfolio loss is unbounded for a portfolio with positive frequency and severity. Zero is the literal best possible annual loss. The exceedance curve reports the empirical probability of a total strictly greater than each plotted threshold. Percentiles use nearest ranks and the chart displays 51 quantile-spaced thresholds. At 100 iterations the 99th percentile depends on very few observations. Repeated seeds reveal sampling variation. Structural uncertainty remains even at high iteration counts.

Sensitivity increases one risk’s frequency by 20%, holding everything else fixed. The change in portfolio EAL is 20% of that risk’s baseline residual EAL. This is a local, one-variable scenario.

## Treatment and insurance

First-year avoided loss equals residual EAL times the proposed reduction. Net benefit subtracts first-year cost. ROI divides net benefit by cost and is undefined at zero cost. Alternatives are ranked by net benefit. They are independent proposals and are never automatically stacked. A transfer proposal can reduce the company’s retained loss while the underlying physical loss stays the same. Its reduction percentage is an explicit scenario input.

For event loss L, deductible D and per-occurrence limit U, payment equals min(max(L−D,0),U). Retained loss equals L minus payment. The coverage gap list flags exposures without a linked policy for investigation. A recorded link alone cannot establish contractual coverage. A retention may also be intentional. Premiums are annual and are shown separately from event losses. The comparison excludes annual aggregate limits, exclusions, coinsurance, reinstatements and multiple-policy coordination.

## Framework references

Recording and assigning risks supports identification and accountability. Scoring, treatment economics and policy scenarios support evaluation and treatment. Assessment snapshots and management reporting support review and communication. These choices draw on ISO 31000 guidance and selected COSO ERM themes. Inputs, thresholds and models are application-specific. No certification or formal compliance assessment is claimed.

[ISO 31000 risk management guidelines](https://committee.iso.org/standard/65694.html)

[COSO Enterprise Risk Management](https://www.coso.org/enterprise-risk-management)

