# goalsettings-2026
Dashboard about Goalsettings 2026 and how they were achieved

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

`.github/workflows/pages.yml` deploys the repository to GitHub Pages on pushes
to `main` (or manual workflow dispatch). Validate changes in an isolated worktree
before publishing, and do not overwrite concurrent changes to `main`.
