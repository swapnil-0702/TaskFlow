import { useEffect, useMemo, useRef, useState } from "react";
import AuthPage from "./components/AuthPage";
import Sidebar from "./components/Sidebar";
import TaskCard from "./components/TaskCard";
import TaskModal from "./components/TaskModal";
import { apiUrl } from "./api";
import "./App.css";

const AUTH_STORAGE_KEY = "taskflow.auth";
const statuses = ["Todo", "In Progress", "Done"];
const TODAY = new Date().toISOString().slice(0, 10);
const TODAY_LABEL = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date());

function normalizeTask(task) {
  return {
    ...task,
    id: task._id || task.id,
    priority: task.priority || "Medium",
    status: task.status || (task.completed ? "Done" : "Todo"),
    dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : "",
  };
}

async function requestTaskApi(path, token, options = {}) {
  const { headers = {}, ...requestOptions } = options;
  const response = await fetch(apiUrl(path), {
    ...requestOptions,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
      ...(requestOptions.body ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
  });
  const payload = await response.json().catch(() => null);

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.message || `Task request failed (${response.status})`);
  }

  return payload;
}

function readAuth() {
  for (const [storageName, storage] of [["local", localStorage], ["session", sessionStorage]]) {
    try {
      const savedAuth = storage.getItem(AUTH_STORAGE_KEY);
      if (!savedAuth) continue;

      const auth = JSON.parse(savedAuth);
      if (typeof auth?.token === "string" && auth.token && auth.user) {
        return { ...auth, storageName };
      }
    } catch {
      // An invalid saved session should not prevent the login page from loading.
    }
  }

  return null;
}

function saveAuth(auth, rememberMe) {
  const storage = rememberMe ? localStorage : sessionStorage;
  const storageName = rememberMe ? "local" : "session";
  const session = { token: auth.token, user: auth.user };

  localStorage.removeItem(AUTH_STORAGE_KEY);
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
  storage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));

  return { ...session, storageName };
}

function clearAuth() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
}

function initials(name) {
  return name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "TF";
}

const navItems = [
  { label: "Dashboard", icon: "grid" },
  { label: "My Tasks", icon: "check" },
  { label: "Upcoming", icon: "calendar" },
  { label: "Completed", icon: "done" },
];

function Icon({ name, size = 18 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    done: <><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    filter: <><path d="M4 7h16M7 12h10M10 17h4" /></>,
    dots: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    edit: <><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" /></>,
    trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3m9-8h7a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-7" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.7-1.4-2.4 1.4-1.1a8 8 0 0 1 0-1.9l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 1.8Z" /></>,
  };

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function SummaryCard({ label, count, icon, tone, helper }) {
  return (
    <article className={`summary-card ${tone}`}>
      <div className={`summary-icon ${tone}`}><Icon name={icon} size={19} /></div>
      <p className="summary-label">{label}</p>
      <div className="summary-bottom">
        <strong>{count}</strong>
        <span>{helper}</span>
      </div>
    </article>
  );
}

function App() {
  const initialAuth = useMemo(() => readAuth(), []);
  const [tasks, setTasks] = useState([]);
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All priorities");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [modalTask, setModalTask] = useState(null);
  const [auth, setAuth] = useState(initialAuth);
  const [authView, setAuthView] = useState(initialAuth ? null : "login");
  const [authChecking, setAuthChecking] = useState(Boolean(initialAuth));
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (!notice) return undefined;
    const timeout = window.setTimeout(() => setNotice(""), 2800);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    const focusSearch = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  useEffect(() => {
    const authToken = auth?.token;
    const storageName = auth?.storageName;

    if (!authToken) return undefined;

    let cancelled = false;

    const verifySession = async () => {
      try {
        const response = await fetch(apiUrl("/api/auth/me"), {
          headers: { Authorization: `Bearer ${authToken}`, Accept: "application/json" },
        });
        const payload = await response.json().catch(() => null);

        if (!response.ok || !payload?.success || !payload.user) {
          throw new Error("Session is invalid");
        }

        if (!cancelled) {
          const verifiedAuth = { token: authToken, user: payload.user, storageName };
          const storage = storageName === "local" ? localStorage : sessionStorage;
          storage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ token: verifiedAuth.token, user: verifiedAuth.user }));
          setAuth(verifiedAuth);
          setAuthView(null);
        }
      } catch {
        if (!cancelled) {
          clearAuth();
          setAuth(null);
          setAuthView("login");
        }
      } finally {
        if (!cancelled) setAuthChecking(false);
      }
    };

    verifySession();
    return () => { cancelled = true; };
  }, [auth?.token, auth?.storageName]);

  useEffect(() => {
    if (!auth?.token || authChecking) return undefined;

    let cancelled = false;

    const loadTasks = async () => {
      try {
        const payload = await requestTaskApi("/api/tasks", auth.token);
        if (!cancelled) setTasks(payload.tasks.map(normalizeTask));
      } catch (error) {
        if (!cancelled) setNotice(error.message);
      }
    };

    loadTasks();
    return () => { cancelled = true; };
  }, [auth?.token, authChecking]);

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesSearch = !query || task.title.toLowerCase().includes(query);
      const matchesPriority = priorityFilter === "All priorities" || task.priority === priorityFilter;
      const matchesStatus = statusFilter === "All statuses" || task.status === statusFilter;
      const matchesPage = activeNav === "Completed"
        ? task.status === "Done"
        : activeNav === "Upcoming"
          ? task.status !== "Done" && task.dueDate >= TODAY
          : activeNav === "My Tasks"
            ? task.status !== "Done"
          : true;
      return matchesSearch && matchesPriority && matchesStatus && matchesPage;
    });
  }, [activeNav, priorityFilter, search, statusFilter, tasks]);

  const saveTask = async (taskData) => {
    const isEditing = Boolean(taskData.id);
    const taskFields = {
      title: taskData.title,
      description: taskData.description,
      priority: taskData.priority,
      status: taskData.status,
      dueDate: taskData.dueDate || null,
    };

    try {
      const payload = await requestTaskApi(
        isEditing ? `/api/tasks/${encodeURIComponent(taskData.id)}` : "/api/tasks",
        auth.token,
        {
          method: isEditing ? "PUT" : "POST",
          body: JSON.stringify(taskFields),
        },
      );
      const savedTask = normalizeTask(payload.task);

      if (isEditing) {
        setTasks((current) => current.map((task) => task.id === savedTask.id ? savedTask : task));
        setNotice("Task updated successfully");
      } else {
        setTasks((current) => [savedTask, ...current]);
        setNotice("Task created successfully");
      }
      setModalTask(null);
    } catch (error) {
      setNotice(error.message);
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await requestTaskApi(`/api/tasks/${encodeURIComponent(taskId)}`, auth.token, { method: "DELETE" });
      setTasks((current) => current.filter((task) => task.id !== taskId));
      setModalTask(null);
      setNotice("Task deleted");
    } catch (error) {
      setNotice(error.message);
    }
  };

  const taskCounts = {
    total: tasks.length,
    todo: tasks.filter((task) => task.status === "Todo").length,
    progress: tasks.filter((task) => task.status === "In Progress").length,
    done: tasks.filter((task) => task.status === "Done").length,
  };

  const handleAuthSuccess = (nextAuth) => {
    const savedAuth = saveAuth(nextAuth, nextAuth.rememberMe);
    setTasks([]);
    setAuth(savedAuth);
    setAuthChecking(false);
    setAuthView(null);
    setNotice("Welcome to TaskFlow");
  };

  const handleLogout = () => {
    clearAuth();
    setTasks([]);
    setAuth(null);
    setAuthView("login");
    setNotice("");
  };

  if (authChecking) {
    return <main className="auth-page"><div className="auth-stack"><p className="auth-notice">Checking your session...</p></div></main>;
  }

  if (authView || !auth) {
    return <AuthPage mode={authView || "login"} onModeChange={setAuthView} onSuccess={handleAuthSuccess} />;
  }

  const pageTitle = activeNav === "Dashboard" ? "My workspace" : activeNav;
  const userName = auth.user?.name || "there";
  const firstName = userName.trim().split(/\s+/)[0] || "there";

  return (
    <div className="app-shell">
      <Sidebar
        activeNav={activeNav}
        items={navItems}
        taskCount={tasks.filter((task) => task.status !== "Done").length}
        isOpen={mobileNavOpen}
        onNavigate={(label) => { setActiveNav(label); setMobileNavOpen(false); }}
        onLogout={handleLogout}
        icon={(name, size) => <Icon name={name} size={size} />}
        user={auth.user}
      />
      {mobileNavOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />}
      <main className="main-content">
        <header className="topbar">
          <button className="icon-button mobile-menu-button" aria-label="Open navigation" onClick={() => setMobileNavOpen(true)}><Icon name="menu" /></button>
          <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-divider">/</span><strong>{pageTitle}</strong></div>
          <div className="topbar-actions">
            <label className="top-search">
              <Icon name="search" size={17} />
              <input ref={searchInputRef} aria-label="Search tasks by title" placeholder="Search tasks..." value={search} onChange={(event) => setSearch(event.target.value)} />
              <kbd>Ctrl K</kbd>
            </label>
            <button className="icon-button notification-button" aria-label="Notifications"><Icon name="bell" /></button>
            <div className="user-avatar" aria-label={`Signed in as ${userName}`}>{initials(userName)}</div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <p className="eyebrow">{TODAY_LABEL}</p>
              <h1>{activeNav === "Dashboard" ? `Good morning, ${firstName}` : activeNav}</h1>
              <p className="welcome-copy">Here&apos;s what&apos;s happening with your tasks today.</p>
            </div>
            <button className="primary-button" onClick={() => setModalTask({})}><Icon name="plus" size={18} /> New task</button>
          </section>

          <section className="summary-grid" aria-label="Task summary">
            <SummaryCard label="Total tasks" count={taskCounts.total} icon="grid" tone="purple" helper="In your workspace" />
            <SummaryCard label="To do" count={taskCounts.todo} icon="calendar" tone="orange" helper="Ready to get started" />
            <SummaryCard label="In progress" count={taskCounts.progress} icon="check" tone="blue" helper="Currently underway" />
            <SummaryCard label="Completed" count={taskCounts.done} icon="done" tone="green" helper="Nice work!" />
          </section>

          <section className="board-section">
            <div className="board-toolbar">
              <div>
                <h2>{activeNav === "Dashboard" ? "Task board" : `${activeNav} tasks`}</h2>
                <p>Keep your work moving forward</p>
              </div>
              <div className="board-controls">
                <label className="filter-control"><Icon name="filter" size={17} /><span className="sr-only">Filter by priority</span>
                  <select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)} aria-label="Filter by priority">
                    <option>All priorities</option><option>High</option><option>Medium</option><option>Low</option>
                  </select>
                </label>
                <label className="filter-control status-filter"><span className="sr-only">Filter by status</span>
                  <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status">
                    <option>All statuses</option>{statuses.map((status) => <option key={status}>{status}</option>)}
                  </select>
                </label>
                <button className="secondary-button" onClick={() => setModalTask({})}><Icon name="plus" size={17} /> Add task</button>
              </div>
            </div>

            <div className="board-grid">
              {statuses.map((status) => {
                const columnTasks = visibleTasks.filter((task) => task.status === status);
                return (
                  <section className={`task-column ${status.toLowerCase().replace(" ", "-")}`} key={status} aria-label={`${status} tasks`}>
                    <div className="column-heading">
                      <div className="column-title"><span className={`status-dot ${status.toLowerCase().replace(" ", "-")}`} /><h3>{status === "Done" ? "Completed" : status}</h3><span className="task-count">{columnTasks.length}</span></div>
                      <button className="icon-button small-icon-button" aria-label={`Add task to ${status}`} onClick={() => setModalTask({ status })}><Icon name="plus" size={17} /></button>
                    </div>
                    <div className="task-list">
                      {columnTasks.map((task) => <TaskCard key={task.id} task={task} onEdit={() => setModalTask(task)} onDelete={() => deleteTask(task.id)} onStatusChange={(nextStatus) => saveTask({ ...task, status: nextStatus })} />)}
                      {columnTasks.length === 0 && <div className="empty-column">{search || priorityFilter !== "All priorities" || statusFilter !== "All statuses" ? "No matching tasks" : "No tasks here yet"}</div>}
                    </div>
                    <button className="add-task-link" onClick={() => setModalTask({ status })}><Icon name="plus" size={16} /> Add a task</button>
                  </section>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      {modalTask && <TaskModal task={modalTask} onSave={saveTask} onDelete={deleteTask} onClose={() => setModalTask(null)} />}
      {notice && <div className="toast" role="status">{notice}</div>}
    </div>
  );
}

export default App;
