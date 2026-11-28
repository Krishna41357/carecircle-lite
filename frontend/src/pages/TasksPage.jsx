import React, { useEffect, useState } from 'react';
import { createTask, listTasks, completeTask } from '../api/tasks';
import { TaskForm } from '../components/TaskForm';

const members = { 1: 'Ravi', 2: 'Meera' };

export function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [member, setMember] = useState(1);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    listTasks().then(setTasks).catch(err => setError(err.message)).finally(() => setBusy(false));
  }, []);

  async function save(action) {
    setError('');
    setBusy(true);
    try {
      await action();
      setTasks(await listTasks());
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <h1>CareCircle Lite</h1>
      <TaskForm onCreate={data => save(() => createTask(data))} busy={busy} />
      <p><label>Completing tasks as <select value={member} onChange={e => setMember(Number(e.target.value))}>
        {Object.entries(members).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select></label></p>
      {busy && <p role="status">Working…</p>}
      {error && <p role="alert">{error}</p>}
      <h2>All tasks</h2>
      {!busy && !error && tasks.length === 0 && <p>No tasks yet.</p>}
      <ul>
        {tasks.map(task => (
          <li key={task.id}>
            {task.title} · Due {new Date(task.due_at).toLocaleString()}
            {task.status === 'done'
              ? <p>Done by {members[task.completed_by]} at {new Date(task.completed_at).toLocaleString()}</p>
              : <button disabled={busy} onClick={() => save(() => completeTask(task.id, member))}>Mark done</button>}
          </li>
        ))}
      </ul>
    </main>
  );
}
