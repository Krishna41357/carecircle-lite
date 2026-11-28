# CareCircle Lite

A small web app for one family to coordinate care tasks for a parent.

## Run the current milestone

With Docker running, run `docker compose up --build` from the repository root. Open http://localhost:5173 for the UI or http://localhost:8000/docs for the API. The SQL in `server/schema/init.sql` runs when PostgreSQL initializes a fresh volume and seeds one recipient and two family members.

The current milestone supports creating, listing, and completing tasks. The API requires timezone-aware due times. The UI converts the browser's local time to UTC before sending it. Repeating completion preserves the original family member and timestamp.

## Build checklist

- `server/app/`: FastAPI routes, SQLAlchemy models, validation schemas, and services. Task creation, listing, and completion are implemented. Task updates and the Today endpoint remain.
- `frontend/src/`: Build a mobile-first React Today screen with large text, visible task groups, an add-task form, and one-tap completion. Record the family member and completion time.
- `server/app/`: Add a streaming assistant using server-sent events. A template is sufficient. Persist the question, context, answer, and latency in PostgreSQL.
- `server/tests/`: Write at least three meaningful pytest tests. Cover grouping, the overdue boundary, and completion attribution.
- `compose.yaml`: Start PostgreSQL, the API, and the UI with `docker compose up`.

Keep the backend routes, data models, and task logic in separate modules. Keep the frontend to a small Today screen and components for the task form, task groups, and assistant. Document how your app defines a day and how it handles previously overdue tasks.

## Submission checklist

- Commit as you go. Publish the finished app in a public GitHub repository.
- Document setup, design choices, assumptions, what you would improve, and which AI tools you used and for what. Codex helped interpret the brief and scaffold the first task workflow, including the schema, API, React UI, and Compose setup.
- Record a walkthrough of up to five minutes showing the app, one part of the code you are proud of, and one thing you would change.
- Reply to Kedara with the repo link, video link, and approximate hours spent. Kedara confirmed the deadline is November 30, 2026 at 11:59 PM IST.
