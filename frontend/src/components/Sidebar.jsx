function Sidebar({ activeNav, items, taskCount, isOpen, onNavigate, onLogout, icon, user }) {
  const userName = user?.name?.trim() || "TaskFlow user";
  const firstName = userName.split(/\s+/)[0];
  const userInitials = userName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <aside className={`sidebar${isOpen ? " sidebar-open" : ""}`}>
      <a className="brand" href="#" onClick={(event) => { event.preventDefault(); onNavigate("Dashboard"); }}>
        <span className="brand-mark">T</span><span>TaskFlow<span className="brand-period">.</span></span>
      </a>
      <div className="workspace-switcher">
        <div className="workspace-avatar">{userInitials.slice(0, 1)}</div>
        <div className="workspace-copy"><strong>{firstName}&apos;s space</strong><span>Personal workspace</span></div>
        <span className="workspace-chevron">v</span>
      </div>
      <p className="sidebar-label">WORKSPACE</p>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {items.map((item) => (
          <button key={item.label} className={`nav-link${activeNav === item.label ? " active" : ""}`} onClick={() => onNavigate(item.label)} aria-current={activeNav === item.label ? "page" : undefined}>
            {icon(item.icon, 18)}<span>{item.label}</span>
            {item.label === "My Tasks" && <span className="nav-count">{taskCount}</span>}
          </button>
        ))}
      </nav>
      <div className="sidebar-profile">
        <div className="profile-avatar">{userInitials}</div>
        <div className="profile-copy"><strong>{userName}</strong><span>{user?.email || "No email available"}</span></div>
        <button className="profile-logout" aria-label="Sign out" onClick={onLogout}>{icon("logout", 17)}</button>
      </div>
    </aside>
  );
}

export default Sidebar;
