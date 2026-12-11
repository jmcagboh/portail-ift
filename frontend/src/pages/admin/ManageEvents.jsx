import { useEffect, useState } from 'react';
import { Plus, Trash2, CalendarDays, MapPin } from 'lucide-react';
import api from '../../api/client';

const empty = { title: '', description: '', location: '', startsAt: '', capacity: '', communityId: '' };

export default function ManageEvents() {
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
      setForm(empty);
      load();
    } catch {
      setError('Ajout impossible : vérifie les champs');
    }
  };

  const remove = async (id) => {
    await api.delete(`/events/${id}`);
    load();
  };

  return (
    <main className='container page'>
      <h1 className='page-title'>Gérer les événements</h1>
      <p className='page-sub'>Créez les événements des communautés et suivez les inscriptions.</p>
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
          {error && <p className='error'>{error}</p>}
          <button type='submit' className='btn btn-primary btn-icon'><Plus size={16} /> Créer lévénement</button>
        </form>

        <section className='card card-pad'>
          <h3>Événements ({events.length})</h3>
          {events.map((ev) => (
            <div key={ev.id} className='row'>
              <div className='row-main'>
                <strong>{ev.title}</strong>
                <span className='meta'><CalendarDays size={14} /> {new Date(ev.startsAt).toLocaleString('fr-FR')}</span>
                <span className='meta'><MapPin size={14} /> {ev.location} - {ev._count.registrations} inscrit(s)</span>
              </div>
              <button className='btn btn-danger btn-icon' onClick={() => remove(ev.id)}>
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}