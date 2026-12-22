export function DashboardLayout({ header, children }) {
  return (
    <div className="dashboard-shell">
      {header}
      <main className="dashboard-main">
        <div className="dashboard-container">{children}</div>
      </main>
    </div>
  );
}

