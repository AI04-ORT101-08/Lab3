# AI Engineering Log – Khoa Anh

## Entry 1 – US-02 Task status (Lab 3)
**Plan the agent produced:** see `docs/notes/us-02.md`: split app/index for testability, add API tests for the two US-02 criteria, add a Move button in the client, no new endpoints.
**What I changed in the plan:** kept scope to the status story only (no drag and drop); reused the existing PUT instead of a new PATCH endpoint.
**What the agent got wrong / what I had to fix:**
- First test script used a single `.env`, which would have run tests against the dev database; moved to `.env.test`.
- (Add anything else you observe when you run it.)
**What I would do differently:** write the failing test first, then the code.
