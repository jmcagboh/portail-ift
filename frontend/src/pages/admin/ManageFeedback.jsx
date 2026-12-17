import { useEffect, useState } from 'react';
import { Trash2, Save, MessageSquareWarning, Lightbulb, Search } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/Toast';

const statusLabels = { NEW: 'Nouveau', IN_PROGRESS: 'En cours', RESOLVED: 'Traité' };

export default function ManageFeedback() {
  const { user } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [notes, setNotes] = useState({});
  const [type, setType] = useState('all');
  const [status, setStatus] = useState('all');
  const [query, setQuery] = useState('');

  const load = () =>
    api.get('/feedback').then((res) => {
      setItems(res.data);
      setNotes(Object.fromEntries(res.data.map((i) => [i.id, i.adminNote || ''])));
    });

  useEffect(() => { load(); }, []);

  const save = async (id, patch) => {
    try {
      await api.patch(`/feedback/${id}`, patch);
      toast.success('Enregistré');
      load();
    } catch {
      toast.error('Enregistrement impossible');
    }
  };

  const remove = async (id) => {
    await api.delete(`/feedback/${id}`);
    toast.success('Message supprimé');
    load();
  };

  const shown = items.filter(
    (i) =>
      (type === 'all' || i.type === type) &&
      (status === 'all' || i.status === status) &&
      (i.subject + ' ' + i.message + ' ' + (i.about || '')).toLowerCase().includes(query.toLowerCase())
  );
  const waiting = items.filter((i) => i.status === 'NEW').length;

  return (
    <main className='container page'>
      <h1 className='page-title'>Plaintes et suggestions</h1>
      <p className='page-sub'>{waiting} message(s) en attente de traitement sur {items.length}. Ces messages ne sont jamais visibles sur le site public.</p>

      <div className='toolbar'>
        <div className='search'>
          <Search size={18} />
          <input placeholder='Rechercher...' value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className='field'>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value='all'>Plaintes et suggestions</option>
            <option value='COMPLAINT'>Plaintes</option>
            <option value='SUGGESTION'>Suggestions</option>
          </select>
        </div>
        <div className='field'>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value='all'>Tous les statuts</option>
            <option value='NEW'>Nouveau</option>
            <option value='IN_PROGRESS'>En cours</option>
            <option value='RESOLVED'>Traité</option>
          </select>
        </div>
      </div>

      {shown.length === 0 && <p className='empty'>Aucun message.</p>}

      <div className='fb-list'>
        {shown.map((i) => (
          <article key={i.id} className='card card-pad fb-item'>
            <div className='fb-head'>
              <span className={'fb-type ' + (i.type === 'COMPLAINT' ? 'complaint' : 'suggestion')}>
                {i.type === 'COMPLAINT' ? <MessageSquareWarning size={14} /> : <Lightbulb size={14} />}
                {i.type === 'COMPLAINT' ? 'Plainte' : 'Suggestion'}
              </span>
              <span className='muted'>N° {i.id.slice(0, 8).toUpperCase()} · {new Date(i.createdAt).toLocaleString('fr-FR')}</span>
              <select className='fb-status' value={i.status} onChange={(e) => save(i.id, { status: e.target.value })}>
                {Object.entries(statusLabels).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>

            <h3>{i.subject}</h3>
            <p className='fb-message'>{i.message}</p>
            {i.about && <p className='muted'>Concerne : {i.about}</p>}
            <p className='muted'>
              {i.contactEmail || i.contactName
                ? `Contact : ${i.contactName || 'sans nom'}${i.contactEmail ? ' · ' + i.contactEmail : ''}`
                : 'Message anonyme'}
            </p>

            <div className='field'>
              <label>Note interne</label>
              <textarea rows={2} value={notes[i.id] ?? ''} onChange={(e) => setNotes({ ...notes, [i.id]: e.target.value })} />
            </div>
            <div className='actions-row'>
              <button className='btn btn-primary btn-icon' onClick={() => save(i.id, { adminNote: notes[i.id] })}>
                <Save size={16} /> Enregistrer la note
              </button>
              {user.role === 'ADMIN' && (
                <button className='btn btn-danger btn-icon' onClick={() => remove(i.id)}>
                  <Trash2 size={16} /> Supprimer
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}