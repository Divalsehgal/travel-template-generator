import type { ComponentProps, ReactNode } from 'react';
import styles from './List.module.scss';

export const List = ({ className = '', ...p }: ComponentProps<'ul'>) => <ul className={`${styles.list} ${className}`} {...p} />;

/** A row: optional thumbnail, a growing title block, then actions. */
export function ListItem({ thumb, title, meta, children }: { thumb?: ReactNode; title: ReactNode; meta?: ReactNode; children?: ReactNode }) {
  return (
    <li className={styles.item}>
      {thumb}
      <div className={styles.grow}>
        <strong>{title}</strong>
        {meta && <span>{meta}</span>}
      </div>
      {children}
    </li>
  );
}

export const Thumb = ({ src }: { src?: string }) =>
  // eslint-disable-next-line @next/next/no-img-element
  src ? <img className={styles.thumb} src={src} alt="" /> : <span className={styles.thumb} />;
