import Link from 'next/link';

export function PolicyPageShell({
  title,
  subtitle,
  updatedAt = 'December 2026',
  sections,
}: {
  title: string;
  subtitle: string;
  updatedAt?: string;
  sections: { heading: string; body: string[] }[];
}) {
  return (
    <div className="min-h-screen pt-12 pb-24">
      <div className="container mx-auto px-4 sm:px-6 max-w-4xl space-y-8">
        <header className="space-y-3 border-b border-sky-100 pb-6">
          <Link href="/" className="text-xs font-bold text-sky-700 hover:text-amber-600">
            ← Back to Diabetes Store
          </Link>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600">{subtitle}</p>
          <p className="font-mono text-xs text-slate-400">Effective: {updatedAt}</p>
        </header>

        <div className="space-y-5">
          {sections.map((sec) => (
            <section
              key={sec.heading}
              className="bg-white border border-sky-100 rounded-3xl p-6 sm:p-7 shadow-xs space-y-2.5"
            >
              <h2 className="font-display font-bold text-lg text-slate-900">{sec.heading}</h2>
              {sec.body.map((p) => (
                <p key={p} className="text-sm text-slate-600 leading-relaxed">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
