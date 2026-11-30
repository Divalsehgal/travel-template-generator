import { JsonLd, breadcrumbJsonLd, graph, webPageJsonLd, type PageMeta } from '@/seo';
import styles from './Legal.module.scss';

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
    <main id="main" className={styles.page}>
      <JsonLd data={jsonLd} />
      <h1>{title}</h1>
      <p className={styles.updated}>Last updated {updated}</p>
      {sections.map((s) => (
        <section key={s.heading}>
          <h2>{s.heading}</h2>
          {s.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </section>
      ))}
    </main>
  );
}
