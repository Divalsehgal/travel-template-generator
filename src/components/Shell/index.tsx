import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import ui from '../../styles/ui.module.scss';

export default function Shell({ children }: { children: React.ReactNode }) {
  const { signOut } = useAuth();
  return (
    <div className={ui.app}>
      <nav className={ui.nav}>
        <span className={ui['nav__brand']}>Quotes</span>
        <NavLink to="/projects">Packages</NavLink>
        <NavLink to="/quotes">Sent quotes</NavLink>
        <NavLink to="/settings">Agency</NavLink>
        <span className={ui['nav__spacer']} />
        <button onClick={() => signOut()}>Sign out</button>
      </nav>
      {children}
    </div>
  );
}
