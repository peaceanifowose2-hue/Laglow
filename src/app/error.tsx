"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="page-wrap empty-state">
      <h1>A little pause.</h1>
      <p>We couldn’t load this page. Please try again.</p>
      <button onClick={reset} className="button dark">
        Try again
      </button>
    </div>
  );
}
