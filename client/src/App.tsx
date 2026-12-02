import { FormEvent, useEffect, useState } from "react";
import { api, Status, Task } from "./api";

const STATUSES: { key: Status; label: string }[] = [
  { key: "todo", label: "To do" }, { key: "doing", label: "Doing" }, { key: "done", label: "Done" },
];

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState("");
  const [status, setStatus] = useState<Status>("todo");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const refresh = () => api.list().then(setTasks).catch(e => setError(e.message));
  useEffect(() => { refresh(); }, []);

  function reset() { setTitle(""); setAssignee(""); setStatus("todo"); setEditingId(null); }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return setError("Title is required");
    const input = { title, assignee: assignee.trim() || null, status };
    try {
      if (editingId === null) await api.create(input); else await api.update(editingId, input);
      reset(); setError(""); await refresh();
    } catch (err) { setError((err as Error).message); }
  }

  const next = (s: Status) => STATUSES[STATUSES.findIndex(c => c.key === s) + 1];
  async function move(t: Task) {
    const target = next(t.status);
    if (!target) return;
    try { await api.update(t.id, { title: t.title, assignee: t.assignee, status: target.key }); setError(""); await refresh(); }
    catch (err) { setError((err as Error).message); }
  }

  function edit(t: Task) { setEditingId(t.id); setTitle(t.title); setAssignee(t.assignee ?? ""); setStatus(t.status); }

  async function remove(t: Task) {
    if (!confirm(`Delete "${t.title}"?`)) return;
    try { await api.remove(t.id); if (editingId === t.id) reset(); await refresh(); }
    catch (err) { setError((err as Error).message); }
  }

  return (
    <main>
      <h1>Team Board</h1>
      <form onSubmit={submit}>
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Task title" aria-label="Title" />
        <input value={assignee} onChange={e => setAssignee(e.target.value)} placeholder="Assignee (optional)" aria-label="Assignee" />
        <select value={status} onChange={e => setStatus(e.target.value as Status)} aria-label="Status">
          {STATUSES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
        </select>
        <button type="submit">{editingId === null ? "Add" : "Save"}</button>
        {editingId !== null && <button type="button" onClick={reset}>Cancel</button>}
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="board">
        {STATUSES.map(col => (
          <section key={col.key}>
            <h2>{col.label}</h2>
            {tasks.filter(t => t.status === col.key).map(t => (
              <article key={t.id}>
                <strong>{t.title}</strong>
                <small>{t.assignee ?? "Unassigned"} · {new Date(t.createdAt).toLocaleDateString()}</small>
                <div>{next(t.status) && <button onClick={() => move(t)}>Move to {next(t.status)!.label}</button>}<button onClick={() => edit(t)}>Edit</button><button onClick={() => remove(t)}>Delete</button></div>
              </article>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}


