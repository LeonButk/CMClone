import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card mx-auto mt-10 max-w-md p-10 text-center">
      <p className="text-5xl font-black text-straw">404</p>
      <p className="mt-2 font-semibold">Hier ist kein Schatz vergraben.</p>
      <Link href="/" className="btn-primary mt-6">Zum Marktplatz</Link>
    </div>
  );
}
