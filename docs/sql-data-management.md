# From Loan Records to Lending Insights

**Data management and SQL · BAN 6020, Data Management for Business Analytics, Wake Forest MSBA · Fall 2026**
**Additional practice: Northgate SQL coursework (revenue aggregation, window functions)**

## Business question

How can relational data about districts, accounts, and loans answer real lending questions — which regions lend the most, how loan sizes break down, and how revenue moves year over year?

## What this is

My BAN 6020 coursework used a relational banking database ("Linden Bank") with district, account, and loan tables, and separate Northgate coursework covered revenue aggregation, CTEs, and window functions. The original exam files and instructor-owned materials are course assessment artifacts and are **not reproduced here**.

This write-up is an **independent portfolio reconstruction**: a description of the query patterns I wrote myself, not the graded assignment, and not actual Linden Bank records or results.

## Skills demonstrated

- Relational joins across district → account → loan
- Date filtering and conditional segmentation (`CASE WHEN`)
- Aggregation and regional summarization (`GROUP BY`, `SUM`, `COUNT`)
- CTEs and window functions (`LAG`, `DENSE_RANK`)
- `LEFT JOIN` + `COALESCE` to preserve entities with no matching transactions
- `NULLIF` to guard against division by zero
- Distinct counts to avoid double-counting

## Status and limits

This is coursework, not a production reporting system or a client engagement.

Portfolio case study: https://andrew-nguyen-portfolio-vercel-1.vercel.app/project-evidence.html#sql
