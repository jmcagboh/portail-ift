import { useEffect, useState } from 'react';
import { Users, GraduationCap, ChevronDown } from 'lucide-react';
import api from '../../api/client';
import Reveal from '../../components/Reveal';
import { SkeletonGrid } from '../../components/Skeletons';

const tones = ['violet', 'blue', 'yellow', 'red'];

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState({});

  useEffect(() => {
    api.get('/reports')
      .then((res) => setReports(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className='container page'>
      <h1 className='page-title'>Comptes rendus</h1>
      <p className='page-sub'>Le bilan des événements organisés par les communautés tech de Lomé.</p>

      {loading && <SkeletonGrid />}
      {!loading && reports.length === 0 && <p className='empty'>Aucun compte rendu publié pour le moment.</p>}

      <div className='grid'>
        {reports.map((r, i) => (
          <Reveal key={r.id} delay={(i % 3) * 80}>
            <article className={`card report-card tone-${tones[i % tones.length]}`}>
              <div className='card-bar' />
              <div className='card-body'>
                <div className='badge-row'>
                  <span className='badge'>{r.event.community?.name}</span>
                  <span className='countdown'>{new Date(r.event.startsAt).toLocaleDateString('fr-FR')}</span>
                </div>
                <h3>{r.event.title}</h3>
                <p className={`report-text ${open[r.id] ? '' : 'clamp'}`}>{r.content}</p>
                <button className='link-btn' onClick={() => setOpen({ ...open, [r.id]: !open[r.id] })}>
                  {open[r.id] ? 'Réduire' : 'Lire la suite'} <ChevronDown size={16} />
                </button>
                <div className='chip-row'>
                  <span className='meta'><Users size={16} /> {r.participantsCount} participants</span>
                  <span className='meta'><GraduationCap size={16} /> {r.event.youthReached} jeunes touchés</span>
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </main>
  );
}