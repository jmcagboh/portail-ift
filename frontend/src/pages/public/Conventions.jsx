import { useEffect, useState } from 'react';
import { Handshake, CalendarDays, ExternalLink } from 'lucide-react';
import api from '../../api/client';
import Reveal from '../../components/Reveal';
import { SkeletonGrid } from '../../components/Skeletons';

const tones = ['violet', 'blue', 'yellow', 'red'];

const fmt = (value) =>
  new Date(value).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

const state = (c) => {
  if (!c.expiresAt) return { label: 'En cours', cls: 'badge-green' };
  const days = Math.ceil((new Date(c.expiresAt) - new Date()) / 86400000);
  if (days < 0) return { label: 'Expirée', cls: 'badge-gray' };
  if (days <= 30) return { label: 'Expire bientôt', cls: 'badge-orange' };
  return { label: 'Active', cls: 'badge-green' };
};

export default function Conventions() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/conventions')
      .then((res) => setList(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className='container page'>
      <h1 className='page-title'>Conventions</h1>
      <p className='page-sub'>Les partenariats signés avec les communautés tech de Lomé.</p>

      {loading && <SkeletonGrid />}
      {!loading && list.length === 0 && <p className='empty'>Aucune convention pour le moment.</p>}

      <div className='grid'>
        {list.map((c, i) => {
          const s = state(c);
          return (
            <Reveal key={c.id} delay={(i % 3) * 80}>
              <article className={`card community-card tone-${tones[i % tones.length]}`}>
                <div className='card-bar' />
                <div className='card-body'>
                  <div className='badge-row'>
                    <span className='badge'>{c.community?.name}</span>
                    <span className={`badge ${s.cls}`}>{s.label}</span>
                  </div>
                  <h3>{c.title}</h3>
                  <div className='meta'><Handshake size={16} /> {c.partner}</div>
                  {c.description && <p className='muted'>{c.description}</p>}
                  <div className='meta'><CalendarDays size={16} /> Signée le {fmt(c.signedAt)}</div>
                  {c.expiresAt && <div className='meta'><CalendarDays size={16} /> Jusqu’au {fmt(c.expiresAt)}</div>}
                  {c.documentUrl && (
                    <a className='link-btn' href={c.documentUrl} target='_blank' rel='noreferrer'>
                      Voir le document <ExternalLink size={16} />
                    </a>
                  )}
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </main>
  );
}