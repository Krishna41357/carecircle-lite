import React, { useEffect, useState } from 'react';
import { createTask, listToday, completeTask, updateTask } from '../api/tasks';
import { TaskForm } from '../components/TaskForm';
import { TaskGroup } from '../components/TaskGroup';
import { CareAssistant } from '../components/CareAssistant';
import './tasks.css';

const members = { 1: 'Ravi', 2: 'Meera' };

export function TasksPage() {
  const [groups, setGroups] = useState(null);
  const [editing, setEditing] = useState(null);
  const [member, setMember] = useState(1);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    listToday().then(setGroups).catch(err => setError(err.message)).finally(() => setBusy(false));
  }, []);

  async function save(action) {
    setError('');
    setBusy(true);
    try {
      await action();
      setGroups(await listToday());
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
      <h1>CareCircle Lite · Today</h1>
      <TaskForm key={editing?.id ?? 'new'} task={editing} busy={busy} onCancel={() => setEditing(null)}
        onSave={async data => {
          if (!editing) return save(() => createTask({ ...data, recipient_id: 1 }));
          const saved = await save(() => updateTask(editing.id, data));
          if (saved) setEditing(null);
          return saved;
        }}
      />
      <p><label>Completing tasks as <select value={member} onChange={e => setMember(Number(e.target.value))}>
        {Object.entries(members).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select></label></p>
      {busy && <p role="status">Working…</p>}
      {error && <p role="alert">{error}</p>}
      {groups && Object.entries({ overdue: 'Overdue', today: 'Due today', completed: 'Completed today' }).map(([key, title]) => (
        <TaskGroup key={key} title={title} tasks={groups[key]} members={members} busy={busy}
          onEdit={setEditing} onComplete={id => save(() => completeTask(id, member))} />
      ))}
      <CareAssistant />
    </main>
  );
}
