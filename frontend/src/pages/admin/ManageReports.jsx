import { useEffect, useState } from 'react';
import { Send, Check, X, Users, GraduationCap } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/Toast';

const empty = { eventId: '', content: '', participantsCount: '', youthReached: '' };

export default function ManageReports() {
  const { user } = useAuth();
  const toast = useToast();
  const isAdmin = user?.role === 'ADMIN';
  const [events, setEvents] = useState([]);
  const [pending, setPending] = useState([]);
  const [form, setForm] = useState(empty);

  const loadPending = () => {
    if (isAdmin) api.get('/reports/pending').then((res) => setPending(res.data));
  };

  useEffect(() => {
    api.get('/events').then((res) => setEvents(res.data));
    loadPending();
  }, []);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reports', form);
      toast.success('Compte rendu envoyé pour validation');
      setForm(empty);
      loadPending();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Envoi impossible');
    }
  };

  const review = async (id, action) => {
    try {
      await api.patch(`/reports/${id}/${action}`);
      toast.success(action === 'validate' ? 'Compte rendu validé' : 'Compte rendu rejeté');
      loadPending();
    } catch {
      toast.error('Action impossible');
    }
  };

  return (
    <main className='container page'>
      <h1 className='page-title'>{isAdmin ? 'Gérer les comptes rendus' : 'Mon espace'}</h1>
      <p className='page-sub'>Rédigez le bilan d’un événement, il sera publié après validation.</p>

      <div className='split'>
        <form onSubmit={submit} className='card card-pad form'>
          <h3>Nouveau compte rendu</h3>
          <div className='field'>
            <label>Événement</label>
            <select value={form.eventId} onChange={set('eventId')} required>
              <option value=''>Choisir...</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>{ev.title} ({ev.community?.name})</option>
              ))}
            </select>
          </div>
          <div className='field'>
            <label>Compte rendu</label>
            <textarea rows={6} value={form.content} onChange={set('content')} placeholder='Temps forts, résultats, enseignements...' required />
          </div>
          <div className='field'>
            <label>Nombre de participants</label>
            <input type='number' min='0' value={form.participantsCount} onChange={set('participantsCount')} required />
          </div>
          <div className='field'>
            <label>Dont jeunes touchés</label>
            <input type='number' min='0' value={form.youthReached} onChange={set('youthReached')} required />
          </div>
          <button type='submit' className='btn btn-primary btn-icon'><Send size={16} /> Envoyer pour validation</button>
        </form>

        {isAdmin && (
          <section className='card card-pad'>
            <h3>À valider ({pending.length})</h3>
            {pending.length === 0 && <p className='muted'>Aucun compte rendu en attente.</p>}
            {pending.map((r) => (
              <div key={r.id} className='pending-item'>
                <div className='row-main'>
                  <strong>{r.event.title}</strong>
                  <span className='muted'>{r.event.community?.name}</span>
                </div>
                <p className='report-text'>{r.content}</p>
                <div className='chip-row'>
                  <span className='meta'><Users size={16} /> {r.participantsCount} participants</span>
                  <span className='meta'><GraduationCap size={16} /> {r.event.youthReached} jeunes</span>
                </div>
                <div className='actions-row'>
                  <button className='btn btn-success btn-icon' onClick={() => review(r.id, 'validate')}><Check size={16} /> Valider</button>
                  <button className='btn btn-danger btn-icon' onClick={() => review(r.id, 'reject')}><X size={16} /> Rejeter</button>
                </div>
              </div>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}