import Link from "next/link";
export default function NotFound() {
  return (
    <div className="page-wrap empty-state">
      <span className="tiny-label">404 · A LITTLE DETOUR</span>
      <h1>Let’s find your way back.</h1>
      <p>
        This page or product isn’t available. There’s still a little care to
        explore.
      </p>
      <Link href="/" className="button dark">
        Back to Laglow →
      </Link>
    </div>
  );
}
