import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto mt-4 max-w-md">
      <h1 className="page-title">Seite nicht gefunden</h1>
      <p className="page-intro">Die Karte oder Seite gibt es nicht (mehr). Vielleicht wurde sie gelöscht.</p>
      <Link href="/" className="btn-secondary mt-6">Zu „Ausstellen“</Link>
    </div>
  );
}
