"use client";
export default function ErrorPage({ reset }) {
  return (
    <section className="shell preview-page">
      <h1>This page couldn’t load</h1>
      <p className="lead">
        Try again to reload this page.
      </p>
      <button className="button primary" onClick={reset}>
        Try again
      </button>
    </section>
  );
}
