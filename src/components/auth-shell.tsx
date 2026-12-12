export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto mt-4 max-w-md">
      <h1 className="page-title">{title}</h1>
      <p className="page-intro">{subtitle}</p>
      <div className="card mt-6 p-6">{children}</div>
    </div>
  );
}
