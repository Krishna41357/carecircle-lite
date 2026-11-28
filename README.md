# CareCircle Lite

A small web app for one family to coordinate care tasks for a parent.

## Run the current milestone

With Docker running, run `docker compose up --build` from the repository root. Open http://localhost:5173 for the UI or http://localhost:8000/docs for the API. The SQL in `server/schema/init.sql` runs when PostgreSQL initializes a fresh volume and seeds one recipient and two family members.

The app supports creating, listing, editing, and completing tasks. The API requires timezone-aware due times. The UI converts the browser's local time to UTC before sending it. Repeating completion preserves the original family member and timestamp.

The Today screen uses the browser's time zone. A pending task becomes overdue once its due time has passed and stays visible until completed. The Completed today group uses the local date when the task was completed. The Today screen leaves future tasks off the list until their due date. The full list is available through `GET /tasks`.

## Build checklist

- `server/app/`: Task creation, listing, editing, completion, and the Today endpoint.
- `frontend/src/`: Mobile-first Today screen with large text, grouped tasks, an add/edit form, and one-tap completion with attribution.
- `server/app/`: The Care assistant answers questions about overdue, due-today, and completed tasks. `POST /assistant/stream` streams template responses as server-sent events. Try “What is overdue?” or “What did we complete today?”
- `server/tests/`: Tests cover grouping, the overdue boundary, and completion attribution. With the backend dependencies and pytest installed, run `python -m pytest` from `server`.
- `compose.yaml`: Start PostgreSQL, the API, and the UI with `docker compose up`.

Keep the backend routes, data models, and task logic in separate modules. Keep the frontend to a small Today screen and components for the task form, task groups, and assistant. Document how your app defines a day and how it handles previously overdue tasks.

The assistant saves the question, the grouped task snapshot, the answer, and response preparation time in milliseconds in PostgreSQL before sending the first event. The API creates the assistant log table on startup, including for existing database volumes. It uses local templates and requires no model API key.

## Submission checklist

- Commit as you go. Publish the finished app in a public GitHub repository.
- Document setup, design choices, assumptions, what you would improve, and which AI tools you used and for what. Codex helped interpret the brief and scaffold the first task workflow, including the schema, API, React UI, and Compose setup.
- Record a walkthrough of up to five minutes showing the app, one part of the code you are proud of, and one thing you would change.
- Reply to Kedara with the repo link, video link, and approximate hours spent. Kedara confirmed the deadline is November 30, 2026 at 11:59 PM IST.
