import { JsonLd, breadcrumbJsonLd, graph, webPageJsonLd, type PageMeta } from '@/seo';

export interface LegalSection {
  heading: string;
  body: string[];
}

export function Legal({ meta, title, updated, sections }: { meta: PageMeta; title: string; updated: string; sections: LegalSection[] }) {
  const jsonLd = graph(
    webPageJsonLd(meta),
    breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: title, path: meta.path },
    ]),
  );
  return (
    <main id="main" className="mx-auto max-w-180 px-6 pt-16">
      <JsonLd data={jsonLd} />
      <h1 className="text-2xl tracking-tight">{title}</h1>
      <p className="mt-2 text-sm text-fg-subtle">Last updated {updated}</p>
      {sections.map((s) => (
        <section key={s.heading}>
          <h2 className="mt-10 text-lg">{s.heading}</h2>
          {s.body.map((p) => (
            <p key={p} className="mt-3 text-fg-muted">
              {p}
            </p>
          ))}
        </section>
      ))}
    </main>
  );
}
