import React from 'react';

export function TaskGroup({ id, title, tasks, members, busy, onComplete, onEdit }) {
  return (
    <section id={id} className={`task-group task-group--${id}`} aria-labelledby={`${id}-heading`}>
      <h3 id={`${id}-heading`}><span className="group-dot" aria-hidden="true" />{title}</h3>
      {tasks.length === 0 && <p className="empty-group">No tasks.</p>}
      {tasks.length > 0 && <ul>
        {tasks.map(task => (
          <li key={task.id}>
            <strong>{task.title}</strong>
            <p>Due {new Date(task.due_at).toLocaleString()}</p>
            {task.status === 'done' ? (
              <p>Done by {members[task.completed_by] ?? `Member ${task.completed_by}`} at {new Date(task.completed_at).toLocaleString()}</p>
            ) : (
              <div className="task-actions">
                <button className="button-primary" disabled={busy} onClick={() => onComplete(task.id)}>Mark done</button>
                <button disabled={busy} onClick={() => onEdit(task)}>Edit</button>
              </div>
            )}
          </li>
        ))}
      </ul>}
    </section>
  );
}
