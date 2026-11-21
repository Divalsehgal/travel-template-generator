import type { ComponentProps } from 'react';
import styles from './Card.module.scss';

export function Card({ className = '', ...p }: ComponentProps<'section'>) {
  return <section className={`${styles.card} ${className}`} {...p} />;
}
