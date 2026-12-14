import { useEffect, useState } from 'react';
import { Plus, Trash2, CalendarDays, MapPin, Lock, Unlock } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../components/Toast';

const empty = {
  title: '',
  description: '',
  location: '',
  startsAt: '',
  capacity: '',
  communityId: '',
  registrationOpen: true,
};

export default function ManageEvents() {
  const toast = useToast();
  const [events, setEvents] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');

  const load = () => api.get('/events').then((res) => setEvents(res.data));

  useEffect(() => {
    load();
    api.get('/communities').then((res) => setCommunities(res.data));
  }, []);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const add = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/events', form);
      toast.success('Événement créé');
      setForm(empty);
      load();
    } catch {
      setError('Ajout impossible : vérifie les champs');
    }
  };

  const toggleRegistration = async (ev) => {
    await api.patch(`/events/${ev.id}/registration`, { open: !ev.registrationOpen });
    toast.success(ev.registrationOpen ? 'Inscriptions fermées' : 'Inscriptions ouvertes');
    load();
  };

  const remove = async (id) => {
    await api.delete(`/events/${id}`);
    load();
  };

  return (
    <main className='container page'>
      <h1 className='page-title'>Gérer les événements</h1>
      <p className='page-sub'>Créez les événements et décidez si les participants peuvent s’inscrire eux-mêmes.</p>
      <div className='split'>
        <form onSubmit={add} className='card card-pad form'>
          <h3>Nouvel événement</h3>
          <div className='field'>
            <label>Communauté</label>
            <select value={form.communityId} onChange={set('communityId')} required>
              <option value=''>Choisir...</option>
              {communities.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className='field'>
            <label>Titre</label>
            <input value={form.title} onChange={set('title')} required />
          </div>
          <div className='field'>
            <label>Description</label>
            <textarea rows={3} value={form.description} onChange={set('description')} required />
          </div>
          <div className='field'>
            <label>Lieu</label>
            <input value={form.location} onChange={set('location')} required />
          </div>
          <div className='field'>
            <label>Date et heure</label>
            <input type='datetime-local' value={form.startsAt} onChange={set('startsAt')} required />
          </div>
          <div className='field'>
            <label>Nombre de places (facultatif)</label>
            <input type='number' min='1' value={form.capacity} onChange={set('capacity')} />
          </div>
          <label className='check'>
            <input
              type='checkbox'
              checked={form.registrationOpen}
              onChange={(e) => setForm({ ...form, registrationOpen: e.target.checked })}
            />
            Inscription en ligne ouverte aux participants
          </label>
          {error && <p className='error'>{error}</p>}
          <button type='submit' className='btn btn-primary btn-icon'><Plus size={16} /> Créer l’événement</button>
        </form>

        <section className='card card-pad'>
          <h3>Événements ({events.length})</h3>
          {events.map((ev) => (
            <div key={ev.id} className='row'>
              <div className='row-main'>
                <strong>{ev.title}</strong>
                <span className='meta'><CalendarDays size={14} /> {new Date(ev.startsAt).toLocaleString('fr-FR')}</span>
                <span className='meta'><MapPin size={14} /> {ev.location} - {ev._count.registrations} participant(s)</span>
                <span className='badge'>{ev.registrationOpen ? 'Inscriptions ouvertes' : 'Inscriptions fermées'}</span>
              </div>
              <div className='actions-row'>
                <button
                  className='btn btn-ghost btn-icon'
                  title={ev.registrationOpen ? 'Fermer les inscriptions' : 'Ouvrir les inscriptions'}
                  onClick={() => toggleRegistration(ev)}
                >
                  {ev.registrationOpen ? <Lock size={16} /> : <Unlock size={16} />}
                </button>
                <button className='btn btn-danger btn-icon' onClick={() => remove(ev.id)}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}