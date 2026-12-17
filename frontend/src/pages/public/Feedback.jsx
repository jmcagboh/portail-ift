import { useState } from 'react';
import { Send, MessageSquareWarning, Lightbulb, CheckCircle2 } from 'lucide-react';
import api from '../../api/client';

const empty = {
  type: 'SUGGESTION',
  subject: '',
  message: '',
  about: '',
  contactName: '',
  contactEmail: '',
  consent: false,
  website: '',
};

export default function Feedback() {
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [reference, setReference] = useState(null);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.post('/feedback', form);
      setReference(res.data.reference);
      setForm(empty);
    } catch (err) {
      const message = err.response?.data?.message;
      setError(Array.isArray(message) ? message.join(', ') : message || 'Envoi impossible, réessayez plus tard');
    }
    setBusy(false);
  };

  if (reference) {
    return (
      <main className='container page'>
        <div className='card card-pad done-card'>
          <CheckCircle2 size={46} />
          <h2>Merci, votre message est bien reçu</h2>
          <p>Numéro de suivi : <strong>{reference}</strong></p>
          <p className='muted'>L’équipe de l’Institut le lira prochainement. Gardez ce numéro si vous souhaitez y faire référence.</p>
          <button className='btn btn-primary' onClick={() => setReference(null)}>Envoyer un autre message</button>
        </div>
      </main>
    );
  }

  return (
    <main className='container page'>
      <h1 className='page-title'>Plaintes et suggestions</h1>
      <p className='page-sub'>Une idée pour améliorer le réseau ? Un problème à signaler ? Écrivez-nous. Votre message est lu par l’équipe de l’Institut et n’est jamais publié sur le site.</p>

      <form onSubmit={submit} className='card card-pad form form-narrow'>
        <div className='seg' role='group' aria-label='Type de message'>
          <button type='button' className={form.type === 'SUGGESTION' ? 'on' : ''} onClick={() => setForm({ ...form, type: 'SUGGESTION' })}>
            <Lightbulb size={16} /> Suggestion
          </button>
          <button type='button' className={form.type === 'COMPLAINT' ? 'on' : ''} onClick={() => setForm({ ...form, type: 'COMPLAINT' })}>
            <MessageSquareWarning size={16} /> Plainte
          </button>
        </div>

        <div className='field'>
          <label>Objet</label>
          <input value={form.subject} onChange={set('subject')} maxLength={140} required />
        </div>
        <div className='field'>
          <label>Votre message</label>
          <textarea rows={6} value={form.message} onChange={set('message')} maxLength={4000} required />
        </div>
        <div className='field'>
          <label>Communauté ou événement concerné (facultatif)</label>
          <input value={form.about} onChange={set('about')} maxLength={160} />
        </div>

        <p className='hint'>Vous pouvez rester anonyme. Laissez vos coordonnées seulement si vous souhaitez recevoir une réponse.</p>
        <div className='field'>
          <label>Votre nom (facultatif)</label>
          <input value={form.contactName} onChange={set('contactName')} maxLength={100} />
        </div>
        <div className='field'>
          <label>Votre email (facultatif)</label>
          <input type='email' value={form.contactEmail} onChange={set('contactEmail')} placeholder='nom@domaine.com' />
        </div>

        <input className='hp' tabIndex={-1} autoComplete='off' aria-hidden='true' value={form.website} onChange={set('website')} />

        {form.contactEmail && (
          <label className='check'>
            <input type='checkbox' checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} />
            J’accepte d’être recontacté à cette adresse au sujet de mon message.
          </label>
        )}

        {error && <p className='error'>{error}</p>}
        <button type='submit' className='btn btn-primary btn-icon' disabled={busy}>
          <Send size={16} /> {busy ? 'Envoi...' : 'Envoyer'}
        </button>
      </form>
    </main>
  );
}