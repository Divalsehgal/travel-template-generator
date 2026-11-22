import { inr, type Project } from '@parao/quote';
import { Button, LogoMark } from '@parao/ui';
import Link from 'next/link';
import styles from './PackageCard.module.scss';

/** One trip as a card: cover photo, name, a line of facts, and the three things you do with it. */
export default function PackageCard({ project: p, onDelete }: { project: Project; onDelete: (p: Project) => void }) {
  const facts = [p.duration, p.price ? `${inr(p.price)} per person` : null].filter(Boolean).join('  ·  ');
  return (
    <article className={styles.card}>
      <div className={styles.cover}>
        {p.image ? (
          <img src={p.image} alt="" loading="lazy" />
        ) : (
          <span className={styles.placeholder}>
            <LogoMark size={32} />
          </span>
        )}
      </div>
      <div className={styles.body}>
        <h2>
          <Link href={`/packages/${p.id}/edit`}>{p.title || 'Untitled package'}</Link>
        </h2>
        <p>{facts || 'No duration or price yet'}</p>
      </div>
      <div className={styles.actions}>
        <Button variant="primary" href={`/packages/${p.id}/quote`}>
          Make a quote
        </Button>
        <Button href={`/packages/${p.id}/edit`}>Edit</Button>
        <Button variant="ghost" onClick={() => onDelete(p)} aria-label={`Delete ${p.title || 'untitled package'}`}>
          Delete
        </Button>
      </div>
    </article>
  );
}
