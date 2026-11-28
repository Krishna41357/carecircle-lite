import React from 'react';

export function TaskGroup({ title, tasks, members, busy, onComplete, onEdit }) {
  return (
    <section>
      <h2>{title}</h2>
      {tasks.length === 0 && <p>No tasks.</p>}
      <ul>
        {tasks.map(task => (
          <li key={task.id}>
            <strong>{task.title}</strong>
            <p>Due {new Date(task.due_at).toLocaleString()}</p>
            {task.status === 'done' ? (
              <p>Done by {members[task.completed_by] ?? `Member ${task.completed_by}`} at {new Date(task.completed_at).toLocaleString()}</p>
            ) : (
              <div className="task-actions">
                <button disabled={busy} onClick={() => onComplete(task.id)}>Mark done</button>
                <button disabled={busy} onClick={() => onEdit(task)}>Edit</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
