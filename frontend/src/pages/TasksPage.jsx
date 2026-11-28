import React, { useEffect, useState } from 'react';
import { createTask, listToday, completeTask, updateTask } from '../api/tasks';
import { TaskForm } from '../components/TaskForm';
import { TaskGroup } from '../components/TaskGroup';
import { CareAssistant } from '../components/CareAssistant';
import './tasks.css';

const members = { 1: 'Ravi', 2: 'Meera' };
const taskGroups = { overdue: 'Overdue', today: 'Due today', completed: 'Completed today' };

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
    <>
      <header className="site-header">
        <div className="site-header-inner">
          <div className="wordmark"><span aria-hidden="true">✦</span> CareCircle Lite</div>
          <a href="#assistant-heading" className="header-link">Ask the assistant <span aria-hidden="true">↗</span></a>
        </div>
      </header>
      <main className="workspace">
        <div className="today-banner">
          <div>
            <p className="today-date">{new Intl.DateTimeFormat(undefined, { dateStyle: 'full' }).format(new Date())}</p>
            <h1>Today’s care</h1>
            <p>Keep track of what’s due and who’s helping.</p>
          </div>
          {groups && <nav className="today-summary" aria-label="Today’s task groups">
            {Object.entries(taskGroups).map(([key, title]) => (
              <a key={key} href={`#${key}`}><strong>{groups[key].length}</strong><span>{title}</span></a>
            ))}
          </nav>}
        </div>
        <div className="workspace-grid">
          <div className="task-workspace">
            <div className="tasks-heading">
              <h2>Care tasks</h2>
              <label>Completing as <select value={member} onChange={e => setMember(Number(e.target.value))}>
                {Object.entries(members).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
              </select></label>
            </div>
            <div className="task-editor" id="task-editor">
              <h3>{editing ? 'Edit task' : 'Add a task'}</h3>
              <TaskForm key={editing?.id ?? 'new'} task={editing} busy={busy} onCancel={() => setEditing(null)}
                onSave={async data => {
                  if (!editing) return save(() => createTask({ ...data, recipient_id: 1 }));
                  const saved = await save(() => updateTask(editing.id, data));
                  if (saved) setEditing(null);
                  return saved;
                }}
              />
            </div>
            {busy && <p role="status">Updating tasks…</p>}
            {error && <p role="alert" className="error-message">{error}</p>}
            {groups && Object.entries(taskGroups).map(([key, title]) => (
              <TaskGroup key={key} id={key} title={title} tasks={groups[key]} members={members} busy={busy}
                onEdit={task => {
                  setEditing(task);
                  document.getElementById('task-editor').scrollIntoView({ block: 'nearest' });
                }} onComplete={id => save(() => completeTask(id, member))} />
            ))}
          </div>
          <CareAssistant />
        </div>
      </main>
    </>
  );
}
