export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto mt-6 max-w-md">
      <div className="card overflow-hidden">
        <div className="bg-gradient-to-br from-navy-950 to-navy-800 px-6 py-6 text-white">
          <h1 className="text-xl font-bold">{title}</h1>
          <p className="mt-1 text-sm text-gray-300">{subtitle}</p>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
