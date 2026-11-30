# Portfolio and interview guide

## Resume bullets

- Developed a React enterprise risk assessment application that connects a 12-risk synthetic manufacturing register to financial exposure metrics, control tracking, mitigation decisions and insurance scenarios.
- Implemented a seeded compound Poisson–lognormal simulation with up to 20,000 annual trials, configurable frequency dependence, percentile estimates and loss exceedance curves.
- Built automated tests for loss calculations, policy layers, treatment ROI, assessment history, API validation and concurrent updates, and generated downloadable executive PDF and CSV reports.

## LinkedIn project description

RiskLens applies concepts from my Risk Management and Insurance studies at Temple University’s Fox School of Business to a fictional manufacturer. The application connects a working risk register to annual loss estimates, Monte Carlo simulations, insurance structure comparisons and executive reporting. I can trace a supplier concentration exposure from an owner’s assessment to a proposed second-source investment, explain the financial assumptions, and show how the decision changes if the estimated effectiveness falls short. The case data and modeled benefits are synthetic.

## Interview walkthrough

Use the unedited seed for these numbers. In an interview, explain the financial decision before opening the model.

**What management decision does this support?**

Meridian is deciding whether to spend $80,000 to qualify a second supplier. Its current supplier exposure has 1.3 expected events a year and $620,000 mean gross severity. Its existing controls remove an estimated 26% of severity, giving $596,440 annual expected loss. A further 38% reduction would save about $226,647 per year, or $146,647 after the first-year cost. Break-even requires about 13.4% incremental reduction. I would ask procurement what evidence supports the 38% assumption.

**Why use both an ordinal score and dollars?**

The score helps managers prioritize assessments with a common scale. Dollars support budgets and treatment choices. Here, supplier concentration scores 18.5 out of 25 after controls. Its score cannot be used as a loss probability. Annual frequency and loss severity determine its dollar estimate.

**Why simulate when expected loss already has a formula?**

EAL prices the average year. A funding decision may depend more on an adverse year. The simulation estimates the distribution of annual aggregate losses, including a year with multiple events. I compare its mean with analytical EAL as a basic validation.

**What changes when risks move together?**

The shared-stress option doubles all frequencies in 20% of years and reduces them to 75% in the other years. The weighted frequency multiplier remains one. More losses can occur together in bad years even though the analytical average stays constant. I would compare P95 and P99 over several seeds before drawing a conclusion from the tail.

**How would you explain a $1.5 million insured incident?**

With a $100,000 deductible and $1 million per-event limit, the cyber policy pays $1 million on a fully covered $1.5 million loss. Meridian retains $500,000, including the deductible and the loss above the layer. The $58,000 annual premium is a separate expense. The scenario assumes coverage attaches.

**How do you interpret the control effectiveness figure?**

It compares modeled inherent and residual annual loss. It is exposure-weighted. Actual control effectiveness would need evidence such as incident frequency, severity trends, recovery tests and exposure changes. A decline in expected loss immediately after an edited assumption is a model update.

**How are edits preserved?**

The server validates each command and writes the revised workspace and assessment snapshot in one version-checked SQL update. A stale browser receives a conflict. The historical trend reconstructs month-end portfolio estimates from saved snapshots. An unlinked risk can be removed from the current register while its past assessment remains.

**What would you change before a corporate rollout?**

I would calibrate severity distributions and control effectiveness with credible data, model annual policy aggregates, and agree on risk appetite with management. For enterprise operations I would add tenant-specific authorization, role separation, user-attributed audit records, normalized database tables and tested backups.

**What did you verify personally?**

Describe the checks you have repeated on your own machine. The repository includes automated tests and a walkthrough you can rerun. During the build, the preview was used to verify that a saved edit survived reload, a simulation returned percentiles, heat-map drilldown opened the filtered register, and the report actions initiated PDF and CSV downloads.

## Claims to use carefully

Report financial benefits as hypothetical outputs of a synthetic case. Use “estimated” or “modeled” for reductions. Describe the implemented JavaScript Worker and D1 backend accurately. No real-world deployment for an employer, client savings, statistical calibration, or formal ISO/COSO certification is claimed.

