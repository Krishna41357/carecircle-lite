# CareCircle Lite

A small web app for one family to coordinate care tasks for a parent.

![CareCircle Lite dashboard with grouped tasks and a live assistant answer using demo data](docs/carecircle-today.jpg)

The dashboard takes its teal and mint palette and serif headings from [Kedara’s public website](https://kedara.care/). The Today screen keeps task groups and the assistant side by side on desktop and stacks them on phones. The assistant offers suggested questions and streams answers with controls to stop or retry.

### Mobile views

<img src="docs/carecircle-mobile-today.jpg" alt="Mobile Today screen with the task summary and add-task form" width="300">
<img src="docs/carecircle-mobile-assistant.jpg" alt="Mobile assistant with a live answer and suggested questions" width="300">

## Run locally

To enable the assistant, set `GROQ_API_KEY` in the root `.env` file. Git ignores this file. Set `GROQ_MODEL` to override the default `openai/gpt-oss-20b`.

With Docker running, run `docker compose up --build` from the repository root. Open [CareCircle](http://localhost:5173) or [the API docs](http://localhost:8000/docs). PostgreSQL runs `server/schema/init.sql` when it initializes a fresh volume and seeds one recipient and two family members.

## Design choices and assumptions

- **One family, one recipient.** The demo seeds Mum, Ravi, and Meera. The family member selector records who completed a task. A PostgreSQL row lock preserves the original member and timestamp if two people complete the same task at once.
- **Today follows the browser’s time zone.** The API accepts timezone-aware due times. A pending task becomes overdue once its due time passes and carries over until completed. Completed tasks are grouped by their local completion date. Pending future tasks are available through `GET /tasks` and appear on Today when their due date arrives.
- **The assistant uses the same task groups as Today.** Each question gets a fresh database snapshot, including completion names and local times. FastAPI sends the snapshot and question to Groq and streams the reply over SSE. Each successful reply is logged with the question, exact snapshot, full answer, and elapsed time in milliseconds. Use fictional care data for the demo.

## Tests and verification

With the backend dependencies and pytest installed, run `python -m pytest` from `server`. The four tests cover Today grouping, the overdue boundary, repeat completion, and assistant streaming and logging with a simulated Groq response. The Docker Compose run also verified simultaneous completion requests and a live Groq stream whose saved PostgreSQL answer matched the text sent to the UI.

## What I’d improve

- Add family sign-in so completion attribution comes from the signed-in account and each family sees only its own tasks.
- Add an upcoming-task view so caregivers can review and edit tasks before their due date.
- Add versioned database migrations and run the PostgreSQL integration checks in CI.

## AI use

Codex helped me implement my decisions, ideas and technical design after I gave it the exact system design. This included building the FastAPI and PostgreSQL task workflow, developing and styling the React dashboard, integrating Groq streaming, writing and running tests, and preparing the README and screenshot. In the running app, Groq generates the assistant's replies from the supplied care-task snapshot.
