import { useEffect, useState } from 'react';
import { UserPlus, Trash2, Check, X, Download } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../components/Toast';

const emptyForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  organization: '',
  profession: '',
  consent: true,
};

export default function ManageParticipants() {
  const toast = useToast();
  const [events, setEvents] = useState([]);
  const [all, setAll] = useState([]);
  const [eventId, setEventId] = useState('');
  const [enrolled, setEnrolled] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [existing, setExisting] = useState('');

  const loadAll = () => api.get('/participants').then((res) => setAll(res.data));
  const loadEnrolled = (id) =>
    id ? api.get(`/participants/event/${id}`).then((res) => setEnrolled(res.data)) : setEnrolled([]);

  useEffect(() => {
    api.get('/events').then((res) => setEvents(res.data));
    loadAll();
  }, []);

  useEffect(() => { loadEnrolled(eventId); }, [eventId]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const fail = (err, fallback) => {
    const message = err.response?.data?.message;
    toast.error(Array.isArray(message) ? message.join(', ') : message || fallback);
  };

  const add = async (e) => {
    e.preventDefault();
    try {
      await api.post('/participants', { ...form, eventId: eventId || undefined });
      toast.success('Participant enregistré');
      setForm(emptyForm);
      loadAll();
      loadEnrolled(eventId);
    } catch (err) {
      fail(err, 'Ajout impossible');
    }
  };

  const enroll = async () => {
    if (!existing || !eventId) return;
    try {
      await api.post(`/participants/event/${eventId}/${existing}`);
      toast.success('Participant inscrit à cet événement');
      setExisting('');
      loadAll();
      loadEnrolled(eventId);
    } catch (err) {
      fail(err, 'Inscription impossible');
    }
  };

  const toggleAttendance = async (row) => {
    await api.patch(`/participants/event/${eventId}/${row.participantId}/attendance`, { attended: !row.attended });
    loadEnrolled(eventId);
  };

  const unenroll = async (row) => {
    await api.delete(`/participants/event/${eventId}/${row.participantId}`);
    loadAll();
    loadEnrolled(eventId);
  };

  const removeParticipant = async (id) => {
    await api.delete(`/participants/${id}`);
    toast.success('Participant supprimé');
    loadAll();
    loadEnrolled(eventId);
  };

  const exportCsv = () => {
    const q = String.fromCharCode(34);
    const header = ['Nom', 'Prénom', 'Email', 'Téléphone', 'Organisation', 'Présent'];
    const lines = enrolled.map((r) => [
      r.participant.lastName,
      r.participant.firstName,
      r.participant.email || '',
      r.participant.phone || '',
      r.participant.organization || '',
      r.attended ? 'Oui' : 'Non',
    ]);
    const csv = [header, ...lines]
      .map((cols) => cols.map((v) => q + String(v).split(q).join(q + q) + q).join(';'))
      .join('\n');
    const blob = new Blob([String.fromCharCode(0xfeff) + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'liste-de-presence.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const available = all.filter((p) => !enrolled.some((r) => r.participantId === p.id));

  return (
    <main className='container page'>
      <h1 className='page-title'>Participants</h1>
      <p className='page-sub'>Enregistrez les participants, inscrivez-les aux événements et suivez leur présence. Ces données restent privées.</p>

      <div className='split'>
        <form onSubmit={add} className='card card-pad form'>
          <h3>Nouveau participant</h3>
          <div className='field'>
            <label>Nom</label>
            <input value={form.lastName} onChange={set('lastName')} required />
          </div>
          <div className='field'>
            <label>Prénom</label>
            <input value={form.firstName} onChange={set('firstName')} required />
          </div>
          <div className='field'>
            <label>Email (facultatif)</label>
            <input type='email' value={form.email} onChange={set('email')} />
          </div>
          <div className='field'>
            <label>Téléphone (facultatif)</label>
            <input value={form.phone} onChange={set('phone')} />
          </div>
          <div className='field'>
            <label>Organisation (facultatif)</label>
            <input value={form.organization} onChange={set('organization')} />
          </div>
          <div className='field'>
            <label>Profession ou statut (facultatif)</label>
            <input value={form.profession} onChange={set('profession')} />
          </div>
          <label className='check'>
            <input type='checkbox' checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} />
            Consentement au traitement des données recueilli
          </label>
          <p className='hint'>{eventId ? 'Le participant sera aussi inscrit à lévénement sélectionné.' : 'Sélectionnez un événement à droite pour l inscrire directement.'}</p>
          <button type='submit' className='btn btn-primary btn-icon'><UserPlus size={16} /> Enregistrer</button>
        </form>

        <section className='card card-pad'>
          <div className='field'>
            <label>Événement</label>
            <select value={eventId} onChange={(e) => setEventId(e.target.value)}>
              <option value=''>Tous les participants</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>{ev.title}</option>
              ))}
            </select>
          </div>

          {eventId ? (
            <>
              <div className='row-between'>
                <h3>Liste de présence ({enrolled.length})</h3>
                <button className='btn btn-ghost btn-icon' onClick={exportCsv} disabled={enrolled.length === 0}>
                  <Download size={16} /> Exporter (CSV)
                </button>
              </div>
              {enrolled.length === 0 && <p className='muted'>Aucun participant inscrit à cet événement.</p>}
              {enrolled.map((row) => (
                <div key={row.id} className='row'>
                  <div className='row-main'>
                    <strong>{row.participant.lastName} {row.participant.firstName}</strong>
                    <span className='muted'>{row.participant.organization || row.participant.email || ''}</span>
                  </div>
                  <div className='actions-row'>
                    <button className={`btn btn-icon ${row.attended ? 'btn-success' : 'btn-ghost'}`} onClick={() => toggleAttendance(row)}>
                      {row.attended ? <><Check size={16} /> Présent</> : <><X size={16} /> Absent</>}
                    </button>
                    <button className='btn btn-danger btn-icon' title='Retirer de lévénement' onClick={() => unenroll(row)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
              {available.length > 0 && (
                <div className='inline-form'>
                  <select value={existing} onChange={(e) => setExisting(e.target.value)}>
                    <option value=''>Ajouter un participant existant...</option>
                    {available.map((p) => (
                      <option key={p.id} value={p.id}>{p.lastName} {p.firstName}</option>
                    ))}
                  </select>
                  <button className='btn btn-primary' onClick={enroll}>Inscrire</button>
                </div>
              )}
            </>
          ) : (
            <>
              <h3 className='row-between'>Tous les participants ({all.length})</h3>
              {all.length === 0 && <p className='muted'>Aucun participant enregistré.</p>}
              {all.map((p) => (
                <div key={p.id} className='row'>
                  <div className='row-main'>
                    <strong>{p.lastName} {p.firstName}</strong>
                    <span className='muted'>{p.organization || p.email || ''} · {p._count.eventParticipants} événement(s)</span>
                  </div>
                  <button className='btn btn-danger btn-icon' onClick={() => removeParticipant(p.id)}><Trash2 size={16} /></button>
                </div>
              ))}
            </>
          )}
        </section>
      </div>
    </main>
  );
}