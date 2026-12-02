import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { createApp } from "./app.js";
import { prisma } from "./db.js";

let server: Server;
let base = "";
const json = (method: string, path: string, body?: unknown) =>
  fetch(base + path, { method, headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });

before(async () => {
  await prisma.task.deleteMany();
  server = createApp().listen(0);
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});
after(async () => { server.close(); await prisma.task.deleteMany(); await prisma.$disconnect(); });

test("US-02: editing a task to doing puts it in doing only", async () => {
  const created = await (await json("POST", "/api/tasks", { title: "Write PRD" })).json();
  assert.equal(created.status, "todo");
  const updated = await json("PUT", `/api/tasks/${created.id}`, { title: "Write PRD", status: "doing" });
  assert.equal(updated.status, 200);
  const list = await (await json("GET", "/api/tasks")).json();
  const mine = list.filter((t: { id: number }) => t.id === created.id);
  assert.equal(mine.length, 1);
  assert.equal(mine[0].status, "doing");
});

test("US-02: invalid status returns 400 with error message", async () => {
  const res = await json("POST", "/api/tasks", { title: "x", status: "nope" });
  assert.equal(res.status, 400);
  assert.deepEqual(await res.json(), { error: "Status must be todo, doing or done" });
});

test("US-03: assignee is saved and returned", async () => {
  const res = await json("POST", "/api/tasks", { title: "Assign me", assignee: "Lan" });
  assert.equal(res.status, 201);
  assert.equal((await res.json()).assignee, "Lan");
});

test("US-03: empty assignee is stored as null (card shows Unassigned)", async () => {
  const res = await json("POST", "/api/tasks", { title: "No owner", assignee: "  " });
  assert.equal(res.status, 201);
  assert.equal((await res.json()).assignee, null);
});

test("US-03: assignee longer than 50 chars returns 400", async () => {
  const res = await json("POST", "/api/tasks", { title: "x", assignee: "a".repeat(51) });
  assert.equal(res.status, 400);
  assert.deepEqual(await res.json(), { error: "Assignee must be at most 50 characters" });
});
