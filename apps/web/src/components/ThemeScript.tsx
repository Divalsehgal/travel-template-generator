import { THEME_KEY } from '@/lib/theme';

// Runs before the first paint, so a chosen dark theme never flashes light. No choice stored means follow the system.
const script = `try{var t=localStorage.getItem('${THEME_KEY}');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch{}`;

export function ThemeScript() {
  // The string above is a constant of ours, never user input
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
