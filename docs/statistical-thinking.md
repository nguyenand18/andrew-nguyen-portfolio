# When Relationships in Data Aren't What They Seem

**Statistical thinking and business interpretation · BAN 6001, Statistical Thinking, Wake Forest MSBA · Summer 2026**
**Tools: Excel, multiple regression, hypothesis testing, confidence intervals, interaction terms, residual diagnostics**

## Case A — CareWell Insurance (fictional)

**Business question:** How do BMI, age, and smoking status relate to insurance charges, and does that relationship depend on smoking status?

**Reported findings:** The association between BMI and insurance charges was stronger among smokers than non-smokers. A model including the BMI × smoking interaction term reported an in-sample R² of approximately 0.840. Residual diagnostics showed non-normality and unequal variance, so model fit alone doesn't establish reliability or real-world predictive performance — association isn't causation.

The original workbook was not recovered; these findings come from a saved writing sample of my own interpretation, not from a re-derived dataset. No regression coefficients, confidence interval endpoints, or observations beyond what's listed above are claimed.

## Case B — NFL Combine performance analysis (Team 14 project)

**Business question:** Do measurable physical attributes (height, weight, vertical jump, bench press, broad jump) meaningfully predict 40-yard dash performance for running backs, wide receivers, and cornerbacks?

**Documented findings:** Starting from 1,219 players, the final regression used 566 complete cases. The average 40-yard dash time was 4.515 seconds against a 4.50-second benchmark — a 0.015-second difference, statistically significant at p < 0.001. The final regression explained 21.6% of observed variation.

**Takeaway:** A statistically significant difference isn't automatically a practically useful one — 21.6% explained variation means measurable attributes are part of the story, not the whole evaluation. These findings are the team's (Team 14's), not solely my own; I contributed to the analysis and interpretation, not sole authorship of the result.

## Interactive component

The portfolio's statistical-interpretation explorer visualizes both cases conceptually: illustrative BMI–charge slopes by smoking status (not fitted coefficients), and the Combine's significance-vs-explained-variation split (21.6% explained / 78.4% unexplained).

## Status and limits

Academic coursework. No raw data, regression coefficients, or dataset beyond the reported findings above is published here.

Portfolio case study: https://andrew-nguyen-portfolio-vercel-1.vercel.app/project-evidence.html#statistics
