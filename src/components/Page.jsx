export default function Page({ title, children, actions }) {
  return (
    <div className="page">
      <header className="page-header">
        <div className="page-title">
          <h1>{title}</h1>
        </div>
        {actions && <div className="page-actions">{actions}</div>}
      </header>
      <div className="page-content">
        {children}
      </div>
    </div>
  );
}