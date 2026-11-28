import React from 'react';

function localDateTime(value) {
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

export function TaskForm({ onSave, busy, task, onCancel }) {
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const saved = await onSave({
      title: fields.get('title').trim(),
      due_at: new Date(fields.get('due')).toISOString(),
    });
    if (saved && !task) form.reset();
  }

  return (
    <form className="task-form" onSubmit={submit}>
      <label>Task <input name="title" defaultValue={task?.title} maxLength={200} required /></label>
      <label>Due <input name="due" type="datetime-local" defaultValue={task ? localDateTime(task.due_at) : ''} required /></label>
      <div className="task-actions">
        <button className="button-primary" disabled={busy}>{task ? 'Save changes' : 'Add task'}</button>
        {task && <button type="button" disabled={busy} onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
