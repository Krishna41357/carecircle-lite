import React from 'react';

export function TaskForm({ onCreate, busy }) {
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const saved = await onCreate({
      recipient_id: 1,
      title: fields.get('title').trim(),
      due_at: new Date(fields.get('due')).toISOString(),
    });
    if (saved) form.reset();
  }

  return (
    <form onSubmit={submit}>
      <label>Task <input name="title" maxLength={200} required /></label>
      <label>Due <input name="due" type="datetime-local" required /></label>
      <button disabled={busy}>Add task</button>
    </form>
  );
}
