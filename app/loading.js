export default function Loading() {
  return (
    <section className="shell state-page" role="status">
      <div className="state-panel">
        <div className="loading-orbit" aria-hidden="true" />
        <p>Loading OpenSky…</p>
      </div>
    </section>
  );
}
