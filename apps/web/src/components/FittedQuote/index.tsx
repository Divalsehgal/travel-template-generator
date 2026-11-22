'use client';

import type { QuoteData } from '@parao/quote';
import type { Ref } from 'react';
import { useFitScale } from '../../hooks/useFitScale';
import QuoteDocument from '../QuoteDocument';
import styles from './styles.module.scss';

/** The A4 sheet is 210mm = 794px wide at 96dpi */
const SHEET_WIDTH = 794;

/** The quote on screen, scaled to fit its container. The printable element itself is never scaled. */
export default function FittedQuote({ data, printRef }: { data: QuoteData; printRef: Ref<HTMLDivElement> }) {
  const { ref, scale } = useFitScale(SHEET_WIDTH);
  return (
    <div className={styles.stage} ref={ref}>
      <div className={styles.sheet} style={{ zoom: scale }}>
        <QuoteDocument ref={printRef} data={data} />
      </div>
    </div>
  );
}
