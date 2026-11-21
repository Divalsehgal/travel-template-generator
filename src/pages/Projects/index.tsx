import { Link } from 'react-router-dom';
import Shell from '../../components/Shell';
import { useProjects } from '../../hooks/useFirestoreProjects';
import { useAgency } from '../../hooks/useAgency';
import { inr } from '../../types/quote';
import ui from '../../styles/ui.module.scss';

export default function Projects() {
  const { projects, loading, deleteProject, createDefaultProject } = useProjects();
  const { exists, loading: agencyLoading } = useAgency();

  const remove = (id: string, title: string) => {
    if (confirm(`Delete "${title}"? Quotes already sent are not affected.`)) deleteProject(id);
  };

  return (
    <Shell>
      <main className={ui.main}>
        {!agencyLoading && !exists && (
          <div className={ui.notice}>
            Add your agency name, contact and terms once, and every quote uses them. <Link to="/settings">Set up agency</Link>
          </div>
        )}
        <div className={ui.head}>
          <h1>Packages</h1>
          <Link to="/projects/new" className={ui.btnPrimary}>New package</Link>
        </div>

        {loading ? null : projects.length === 0 ? (
          <div className={`${ui.card} ${ui.empty}`}>
            <p>No packages yet. A package is a trip you quote often: days, inclusions and a price per person.</p>
            <div className={ui.row} style={{ justifyContent: 'center', gap: 8 }}>
              <Link to="/projects/new" className={ui.btnPrimary}>Add your first package</Link>
              <button className={ui.btn} onClick={() => createDefaultProject?.()}>Start from a sample</button>
            </div>
          </div>
        ) : (
          <ul className={ui.list}>
            {projects.map(p => (
              <li key={p.id}>
                {p.image ? <img className={ui.thumb} src={p.image} alt="" /> : <span className={ui.thumb} />}
                <div className={ui.grow}>
                  <strong>{p.title || 'Untitled package'}</strong>
                  <span>{[p.duration, p.price ? `${inr(p.price)} per person` : null].filter(Boolean).join('  ·  ')}</span>
                </div>
                <button className={ui.btnText} onClick={() => remove(p.id, p.title)}>Delete</button>
                <Link to={`/projects/${p.id}/edit`} className={ui.btn}>Edit</Link>
                <Link to={`/projects/${p.id}/quote`} className={ui.btnPrimary}>Make a quote</Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </Shell>
  );
}
