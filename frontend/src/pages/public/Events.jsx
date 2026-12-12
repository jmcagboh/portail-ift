import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Users, Check, LogIn, Search, Clock } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/Toast';
import Reveal from '../../components/Reveal';
import { SkeletonGrid } from '../../components/Skeletons';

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

export default function Events() {
  const { user } = useAuth();
  const toast = useToast();
  const [events, setEvents] = useState([]);
  const [mine, setMine] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [community, setCommunity] = useState('all');
  const [busy, setBusy] = useState('');

  const load = async () => {
    const res = await api.get('/events');
    setEvents(res.data);
    if (user) {
      const reg = await api.get('/events/my-registrations');
      setMine(reg.data.map((r) => r.eventId));
    } else {
      setMine([]);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [user]);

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

  const toggle = async (ev, registered) => {
    setBusy(ev.id);
    try {
      if (registered) {
        await api.delete(`/events/${ev.id}/register`);
        toast.success('Inscription annulée');
      } else {
        await api.post(`/events/${ev.id}/register`);
        toast.success('Inscription confirmée : ' + ev.title);
      }
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action impossible');
    }
    setBusy('');
  };

  return (
    <main className='container page'>
      <h1 className='page-title'>Événements</h1>
      <p className='page-sub'>Les événements organisés par les communautés tech de Lomé.</p>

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
          const registered = mine.includes(ev.id);
          return (
            <Reveal key={ev.id} delay={(i % 3) * 80}>
              <article className={`card event-card tone-${tones[i % tones.length]}`}>
                <div className='card-bar' />
                <div className='card-body'>
                  <div className='badge-row'>
                    <span className='badge'>{ev.community?.name}</span>
                    <span className='countdown'><Clock size={14} /> {countdown(ev.startsAt)}</span>
                  </div>
                  <h3>{ev.title}</h3>
                  <p className='muted'>{ev.description}</p>
                  <div className='meta'><CalendarDays size={16} /> {formatDate(ev.startsAt)}</div>
                  <div className='meta'><MapPin size={16} /> {ev.location}</div>
                  <div className='meta'>
                    <Users size={16} /> {ev._count.registrations} inscrit(s)
                    {ev.capacity ? ` sur ${ev.capacity} places` : ''}
                  </div>
                  {user ? (
                    <button
                      className={`btn btn-icon ${registered ? 'btn-ghost' : 'btn-primary'}`}
                      disabled={busy === ev.id}
                      onClick={() => toggle(ev, registered)}
                    >
                      {registered ? <><Check size={16} /> Inscrit, se désinscrire</> : 'Je m inscris'}
                    </button>
                  ) : (
                    <Link to='/login' className='btn btn-ghost btn-icon'>
                      <LogIn size={16} /> Se connecter pour s inscrire
                    </Link>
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