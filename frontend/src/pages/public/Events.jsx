import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, MapPin, Users, Search, Clock, UserPlus } from 'lucide-react';
import api from '../../api/client';
import { imageUrl } from '../../api/images';
import Reveal from '../../components/Reveal';
import SignupModal from '../../components/SignupModal';
import DocPreview from '../../components/DocPreview';
import { SkeletonGrid } from '../../components/Skeletons';
import { useToast } from '../../components/Toast';

const tones = ['violet', 'blue', 'yellow', 'red'];

const formatDate = (value) =>
  new Date(value).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const countdown = (value) => {
  const days = Math.ceil((new Date(value) - new Date()) / 86400000);
  if (days < 0) return 'Terminé';
  if (days === 0) return 'Aujourd’hui';
  if (days === 1) return 'Demain';
  return `Dans ${days} jours`;
};

const closedReason = (ev) => {
  if (new Date(ev.startsAt) < new Date()) return 'Événement terminé';
  if (!ev.registrationOpen) return 'Inscriptions fermées';
  if (ev.capacity && ev._count.registrations >= ev.capacity) return 'Événement complet';
  return null;
};

export default function Events() {
  const toast = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [community, setCommunity] = useState('all');
  const [signing, setSigning] = useState(null);
  const [preview, setPreview] = useState(null);

  const load = () =>
    api.get('/events')
      .then((res) => setEvents(res.data))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const communities = useMemo(() => {
    const map = new Map();
    events.forEach((e) => {
      if (e.community) map.set(e.community.id, e.community.name);
    });
    return [...map.entries()];
  }, [events]);

  const filtered = events.filter(
    (e) =>
      (community === 'all' || e.communityId === community) &&
      (e.title + ' ' + e.description + ' ' + e.location).toLowerCase().includes(query.toLowerCase())
  );

  return (
    <main className='container page'>
      <h1 className='page-title'>Événements</h1>
      <p className='page-sub'>Les événements organisés par les communautés tech de Lomé. Inscrivez-vous en quelques secondes, sans créer de compte.</p>

      <div className='toolbar'>
        <div className='search'>
          <Search size={18} />
          <input placeholder='Rechercher un événement, un lieu...' value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className='filters'>
          <button className={`filter ${community === 'all' ? 'active' : ''}`} onClick={() => setCommunity('all')}>Toutes</button>
          {communities.map(([id, name]) => (
            <button key={id} className={`filter ${community === id ? 'active' : ''}`} onClick={() => setCommunity(id)}>{name}</button>
          ))}
        </div>
      </div>

      {loading && <SkeletonGrid />}
      {!loading && filtered.length === 0 && <p className='empty'>Aucun événement trouvé.</p>}

      <div className='grid'>
        {filtered.map((ev, i) => {
          const closed = closedReason(ev);
          return (
            <Reveal key={ev.id} delay={(i % 3) * 80}>
              <article className={`card event-card tone-${tones[i % tones.length]}`}>
                {ev.imageId ? (
                  <button
                    type='button'
                    className='cover cover-bg'
                    style={{ backgroundImage: `url(${imageUrl(ev.imageId)})` }}
                    onClick={() => setPreview(ev)}
                    aria-label={`Voir l’image de ${ev.title}`}
                  >
                    <span className='cover-top'>
                      <span className='badge'>{ev.community?.name}</span>
                      <span className='countdown'><Clock size={14} /> {countdown(ev.startsAt)}</span>
                    </span>
                  </button>
                ) : (
                  <div className='card-bar' />
                )}
                <div className='card-body'>
                  {!ev.imageId && (
                    <div className='badge-row'>
                      <span className='badge'>{ev.community?.name}</span>
                      <span className='countdown'><Clock size={14} /> {countdown(ev.startsAt)}</span>
                    </div>
                  )}
                  <h3>{ev.title}</h3>
                  <p className='muted'>{ev.description}</p>
                  <div className='meta'><CalendarDays size={16} /> {formatDate(ev.startsAt)}</div>
                  <div className='meta'><MapPin size={16} /> {ev.location}</div>
                  <div className='meta'>
                    <Users size={16} /> {ev._count.registrations} participant(s)
                    {ev.capacity ? ` sur ${ev.capacity} places` : ''}
                  </div>
                  {closed ? (
                    <p className='closed'>{closed}</p>
                  ) : (
                    <button className='btn btn-primary btn-icon' onClick={() => setSigning(ev)}>
                      <UserPlus size={16} /> Je m’inscris
                    </button>
                  )}
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>

      {signing && (
        <SignupModal
          event={signing}
          onClose={() => setSigning(null)}
          onDone={() => {
            setSigning(null);
            toast.success('Inscription enregistrée, à bientôt !');
            load();
          }}
        />
      )}

      {preview && (
        <DocPreview
          doc={{ title: preview.title, mimeType: 'image/webp' }}
          src={imageUrl(preview.imageId)}
          onClose={() => setPreview(null)}
        />
      )}
    </main>
  );
}