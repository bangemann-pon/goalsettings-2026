# goalsettings-2026
Dashboard about Goalsettings 2026 and how they were achieved

## At a Glance: yearly evidence

The existing default At a Glance tab compares **2025** (Oct 1–Dec 31, the only months with Jira data) with
**2026 YTD** (Jan 1–Dec 8), without overlapping windows. All five original tabs,
their data, and the existing deployment workflow are unchanged.

A read-only full-2025 Jira refresh on December 8 found no matching resolutions
before October under the same project/current-assignee criteria. The query
returned 28 rows including 2 sub-tasks; all 26 eligible tickets were already in
the embedded snapshot. This is **not a complete work-history baseline** and
does not establish that no earlier work occurred. Yearly rates are descriptive,
not proof of velocity growth. Live source fields may change.

| Metric | 2025 | 2026 YTD |
| --- | ---: | ---: |
| All-work tickets / estimated SP | 26 / 40 | 88 / 172 |
| All-work SP / calendar week | 3.04 | 3.52 |
| Frontend-labelled Stories / SP | 10 / 22 | 55 / 137 |
| Frontend Story SP / calendar week | 1.67 | 2.80 |
| Frontend Stories / calendar week | 0.76 | 1.13 |
| Average SP / estimated frontend Story | 2.20 | 2.49 |
| Frontend estimated Stories ≥3 SP | 5/10 (50%) | 22/55 (40%) |
| Backend contribution review pool | 1 | 16 |

Frontend Stories require both the Jira Story type and Frontend label, including
dual Frontend/Backend labels. All 65 have estimates. Current labels do not
reconstruct historical label transitions. Average SP and ≥3 SP share describe
estimated complexity, not velocity; the falling frontend ≥3 SP share prevents
a blanket complexity-growth conclusion.

In At a Glance, missing estimates are excluded from average/share denominators,
not treated as zero; genuine zero estimates remain included. All-work estimate
coverage is 26/26 and 84/88. SP/calendar week divides by inclusive calendar days
over seven: 92/7 for 2025 (Oct 1–Dec 31, the covered period) and 342/7 for 2026 YTD.

The 2026 backend review pool is 15 Backend-labelled tickets plus MIXB2C-5781
(Personio XML integration), not 16 independently completed mixed-stack tickets.
The 2025 pool is MIXB2C-5255 only. MIXB2C-5800 has no Backend label or description
and is excluded here; its old cache note is unsupported. Cache requirements
belong to MIXB2C-5848. Four showcase cards summarize checked Jira requirements
and closed status, not a code audit. Independent completion, reduced senior
assistance and AI usage are not inferred.

Only minimal frontend-Story and missing-estimate ID sets supplement the existing
snapshot; no credentials or raw Jira descriptions/responses are retained.
Other tabs preserve legacy interpretations, including the original selection
of 17; use the reviewed At a Glance definitions for manager-facing KPI claims.

## Reading the output

The static Jira snapshot runs through December 8, 2026. December and Q4 are
to date, not complete reporting periods. User-provided availability context:

- August 2026: parental leave.
- September–November 2026: 24h/week, 60% of a 40h/week baseline.
- From December 1, 2026: 32h/week, 80% of that baseline.

Ticket records and output totals are unchanged. No hours-normalized output is
calculated, and no schedule is inferred for other months. SP per calendar week
uses inclusive calendar days divided by seven; it does not adjust for leave,
reduced hours, holidays, or actual working days. Lower raw output does not imply
lower performance, and resolution dates do not necessarily indicate when work
was performed.

## Preview and deployment

`index.html` is the dashboard; there is no build step. Serve the repository with
`python3 -m http.server 8000` and open `http://localhost:8000` to preview it.
Tailwind CSS, Chart.js, and Lucide are loaded from CDNs, so rendering requires
network access.

Run focused calculation/source-cohort checks with
`node --test tests/dashboard.test.cjs`.

`.github/workflows/pages.yml` deploys the repository to GitHub Pages on pushes
to `main` (or manual workflow dispatch). Validate changes in an isolated worktree
before publishing, and do not overwrite concurrent changes to `main`.
