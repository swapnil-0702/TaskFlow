import { useEffect, useState } from "react";

const emptyTask = { title: "", description: "", priority: "Medium", status: "Todo", dueDate: "" };

function TaskModal({ task, onSave, onDelete, onClose }) {
  const [form, setForm] = useState({ ...emptyTask, ...task });
  const isEditing = Boolean(task.id);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSave({ ...form, title: form.title.trim(), description: form.description.trim() });
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
        <div className="modal-heading">
          <div><p className="eyebrow">{isEditing ? "TASK DETAILS" : "NEW TASK"}</p><h2 id="task-modal-title">{isEditing ? "Edit task" : "Create a task"}</h2></div>
          <button className="icon-button" aria-label="Close dialog" onClick={onClose}><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="m18 6-12 12M6 6l12 12" /></svg></button>
        </div>
        <form onSubmit={handleSubmit}>
          <label className="form-field">Task title<input name="title" value={form.title} onChange={updateField} placeholder="e.g. Prepare project proposal" maxLength="100" required autoFocus /></label>
          <label className="form-field">Description <span className="optional-label">Optional</span><textarea name="description" value={form.description} onChange={updateField} placeholder="Add a few details about this task..." rows="4" maxLength="500" /></label>
          <div className="form-row">
            <label className="form-field">Priority<select name="priority" value={form.priority} onChange={updateField}><option>Low</option><option>Medium</option><option>High</option></select></label>
            <label className="form-field">Status<select name="status" value={form.status} onChange={updateField}><option>Todo</option><option>In Progress</option><option>Done</option></select></label>
          </div>
          <label className="form-field">Due date<input type="date" name="dueDate" value={form.dueDate} onChange={updateField} /></label>
          <div className="modal-footer">
            {isEditing && <button type="button" className="text-button delete-action" onClick={() => onDelete(task.id)}>Delete task</button>}
            <div className="modal-footer-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button">{isEditing ? "Save changes" : "Create task"}</button></div>
          </div>
        </form>
      </section>
    </div>
  );
}

export default TaskModal;
