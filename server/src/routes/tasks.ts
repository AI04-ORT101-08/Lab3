import { Router, Response } from "express";
import { prisma } from "../db.js";
import { taskSchema } from "../validation.js";

export const tasksRouter = Router();

function parseId(raw: string): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}
const bad = (res: Response, msg: string) => res.status(400).json({ error: msg });

tasksRouter.get("/", async (_req, res) => {
  res.json(await prisma.task.findMany({ orderBy: { createdAt: "asc" } }));
});

tasksRouter.get("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return bad(res, "Invalid id");
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task) return res.status(404).json({ error: "Task not found" });
  res.json(task);
});

tasksRouter.post("/", async (req, res) => {
  const parsed = taskSchema.safeParse(req.body);
  if (!parsed.success) return bad(res, parsed.error.issues[0].message);
  res.status(201).json(await prisma.task.create({ data: parsed.data }));
});

tasksRouter.put("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return bad(res, "Invalid id");
  const parsed = taskSchema.safeParse(req.body);
  if (!parsed.success) return bad(res, parsed.error.issues[0].message);
  const exists = await prisma.task.findUnique({ where: { id } });
  if (!exists) return res.status(404).json({ error: "Task not found" });
  res.json(await prisma.task.update({ where: { id }, data: parsed.data }));
});

tasksRouter.delete("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return bad(res, "Invalid id");
  const exists = await prisma.task.findUnique({ where: { id } });
  if (!exists) return res.status(404).json({ error: "Task not found" });
  await prisma.task.delete({ where: { id } });
  res.status(204).end();
});

