import styles from './SkipLink.module.scss';

/** First focusable thing on the page: lets keyboard users jump past the navigation. */
export const SkipLink = ({ target = 'main' }: { target?: string }) => (
  <a className={styles.skip} href={`#${target}`}>
    Skip to content
  </a>
);
