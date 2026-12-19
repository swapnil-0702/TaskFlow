import { useState } from "react";

const TODAY = new Date().toISOString().slice(0, 10);

function formatDueDate(dateValue) {
  if (!dateValue) return "No due date";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(`${dateValue}T12:00:00`));
}

function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isOverdue = Boolean(task.dueDate) && task.status !== "Done" && task.dueDate < TODAY;

  return (
    <article className="task-card">
      <div className="task-card-top">
        <span className={`priority-badge ${task.priority.toLowerCase()}`}><span />{task.priority}</span>
        <div className="task-menu-wrap">
          <button className="icon-button small-icon-button" aria-label={`Actions for ${task.title}`} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="19" cy="12" r="1.5" /></svg>
          </button>
          {menuOpen && <div className="task-menu">
            <button onClick={() => { onEdit(); setMenuOpen(false); }}>Edit task</button>
            <button className="delete-action" onClick={() => { onDelete(); setMenuOpen(false); }}>Delete task</button>
          </div>}
        </div>
      </div>
      <h4>{task.title}</h4>
      <p className="task-description">{task.description || "No description added."}</p>
      <div className="task-card-footer">
        <span className={`due-date${isOverdue ? " overdue" : ""}`}>
          <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>
          {formatDueDate(task.dueDate)}
        </span>
        <label className="task-status-select">
          <span className="sr-only">Change status for {task.title}</span>
          <select value={task.status} onChange={(event) => onStatusChange(event.target.value)} aria-label={`Status for ${task.title}`}>
            <option>Todo</option><option>In Progress</option><option>Done</option>
          </select>
        </label>
      </div>
    </article>
  );
}

export default TaskCard;
