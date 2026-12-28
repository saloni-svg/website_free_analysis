# DigitalRyze free website analysis

The "Free website analysis" for digitalryze.com: a form, the report page and the report email.
The reports themselves are built by RyzeIQ (`/api/analysis`); this site only asks for them.

- `/` – the form (this section moves into digitalryze.com later)
- `/report/<id>` – the report (link in the email)
- `/api/start` – the form sends here; asks RyzeIQ to build the report
- `/api/done` – RyzeIQ calls this when a report is ready; emails it

Settings: see `.env.example`. `ANALYSIS_API_KEY` must be the same in this project and in RyzeIQ.
