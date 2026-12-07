export function PageState({ icon: Icon, title, description, children }) {
  return (
    <section className="shell state-page">
      <div className="state-panel">
        <span className="workspace-icon"><Icon size={27} aria-hidden="true" /></span>
        <h1>{title}</h1>
        <p>{description}</p>
        <div className="interior-actions">{children}</div>
      </div>
    </section>
  );
}
