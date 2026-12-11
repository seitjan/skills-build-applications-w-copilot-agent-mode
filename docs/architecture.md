# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Keep React routes responsible for fetching and rendering their own capability. Use the shared `getJson` client for `/api` requests and the existing card component only for presentation structure. Every view must explicitly handle loading, empty, and API-error states.
- Logic tier decision: Keep Express routes as HTTP adapters and put validation and cross-model behavior in `octofitService.ts`. Return deliberate 4xx responses for invalid IDs or missing resources; use the app error middleware for consistent JSON error responses instead of allowing cast errors to become 500 responses.
- Data tier decision: Define required Mongoose fields and default team members in the model schemas, then preserve existing application data in the seed script. Seed stable demo users, teams, activities, and workouts idempotently with upserts and update team membership without clearing unrelated records.
- Activity tracking approach: Validate `userId`, `teamId`, `type`, and `minutes` before writing. Verify both IDs are well formed and refer to existing records, compute `points` from the submitted activity, set `occurredAt` when created, and return the stored activity as the API response.
- Team management approach: Validate `name` and `mascot`, default `members` to an empty array, and retain submitted member IDs. List teams from Mongoose and return 400 for missing or invalid team input.
- Leaderboard approach: Aggregate activity `points` by `team`, join each result to the team name, sort descending by `totalPoints`, and assign 1-based ranks after sorting. Return an empty list when no activity or teams exist.
- Workout suggestions approach: Resolve the user by decoded email, return a deliberate 404 when absent, and choose workouts whose `focus` matches the user's fitness goal or recent activity pattern. Add a short `reason` that explains the activity or goal match.

##  Test plan

Commands are run in dependency order: data contracts first, then API contracts, then presentation contracts and builds.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Meaning: Failures indicate missing required Mongoose fields/defaults or incomplete, non-idempotent seed behavior.
  - Current result: 4 schema-validation failures and 1 passing seed/idempotency test.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Meaning: Failures indicate missing route/service implementation, incorrect status codes or response shapes, or broken leaderboard/workout behavior.
  - Current result: All 4 API contract tests fail; activity and team writes return placeholder 501 responses, leaderboard returns no rows, and workout suggestions omit reasons.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Meaning: Failures indicate missing API rendering or absent loading, empty, or accessible error states.
  - Current result: All 15 presentation contract tests fail because capability cards remain placeholders and do not fetch or render contract data.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Meaning: Failure means the backend is not type-safe or runnable even if contract tests pass.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Meaning: Failure means the React application is not type-safe or production-buildable even if UI tests pass.
