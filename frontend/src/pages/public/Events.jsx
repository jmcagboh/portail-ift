import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Users, Check, LogIn } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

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

export default function Events() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [mine, setMine] = useState([]);
  const [error, setError] = useState('');

  const load = async () => {
    const res = await api.get('/events');
    setEvents(res.data);
    if (user) {
      const reg = await api.get('/events/my-registrations');
      setMine(reg.data.map((r) => r.eventId));
    } else {
      setMine([]);
    }
  };

  useEffect(() => { load(); }, [user]);

  const toggle = async (id, registered) => {
    setError('');
    try {
      if (registered) await api.delete(`/events/${id}/register`);
      else await api.post(`/events/${id}/register`);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Action impossible');
    }
  };

  return (
    <main className='container page'>
      <h1 className='page-title'>Événements</h1>
      <p className='page-sub'>Les événements organisés par les communautés tech de Lomé.</p>
      {error && <p className='error'>{error}</p>}
      {events.length === 0 && <p className='empty'>Aucun événement pour le moment.</p>}
      <div className='grid'>
        {events.map((ev, i) => {
          const registered = mine.includes(ev.id);
          return (
            <article key={ev.id} className={`card event-card tone-${tones[i % tones.length]}`}>
              <div className='card-bar' />
              <div className='card-body'>
                <span className='badge'>{ev.community?.name}</span>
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
                    onClick={() => toggle(ev.id, registered)}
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
          );
        })}
      </div>
    </main>
  );
}