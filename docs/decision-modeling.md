# Finding the Constraints That Actually Matter

**Prescriptive analytics and decision modeling · BAN 6050, Decision Modeling, Wake Forest MSBA · November 2026**
**Tools: Excel Solver, linear programming, integer programming, sensitivity analysis**

## Case A — Production planning (Deacon Furniture Company, fictional)

**Business question:** Given limited trimming, shaping, and assembly capacity, how many standard, narrow, and wide bookcases should the company produce each month to maximize profit contribution?

**Model:** Maximize `8S + 6N + 10W` subject to trimming (`0.2S + 0.4N + 0.6W ≤ 150`), shaping (`0.6S + 0.2N + 0.5W ≤ 150`), and assembly (`0.4S + 0.4N + 0.4W ≤ 600`) hour constraints, with all quantities non-negative.

**Documented classroom result:** 150 standard and 300 narrow bookcases (no wide), for $3,000 in monthly profit contribution. Trimming and shaping run at full capacity (150/150 hours each); assembly uses only 180 of 600 hours.

**Business takeaway:** The 420 idle assembly hours are not the bottleneck — trimming and shaping are. Adding assembly capacity would not improve profit under this model; resources should be judged by marginal value, not utilization alone.

This is a documented classroom exercise, worked through with AI-assisted analysis. It reflects my interpretation of a course model, not an independently implemented optimization system, and is not a claim of real operational savings.

## Case B — Loading dock assignment (regional food distributor, fictional)

**Business question:** How should truckloads from four logistics providers be assigned across five loading docks (each capped at four truckloads per period) to minimize handling cost while meeting demand?

Actual provider demand and handling-cost coefficients were not supplied for this exercise, so the cost structure is symbolic. An illustrative scenario considered 18 truckloads against 20 available dock slots. **No real operating data was used, and no actual cost savings are claimed.**

## Interactive component

The production-planning sandbox on the portfolio lets a visitor adjust standard/narrow/wide production quantities and see profit, resource usage, and feasibility update live against the documented model above, with a reset to the optimal mix.

## Status and limits

Academic coursework, not a deployed planning tool or client deliverable.

Portfolio case study: https://andrew-nguyen-portfolio-vercel-1.vercel.app/project-evidence.html#optimization
