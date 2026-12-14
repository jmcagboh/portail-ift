import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Send } from 'lucide-react';
import api from '../api/client';

export default function SignupModal({ event, onClose, onDone }) {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    organization: '',
    consent: false,
    website: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api.post(`/events/${event.id}/signup`, form);
      onDone();
    } catch (err) {
      const message = err.response?.data?.message;
      setError(Array.isArray(message) ? message.join(', ') : message || 'Inscription impossible');
    }
    setBusy(false);
  };

  return createPortal(
    <div className='modal-back' onClick={onClose}>
      <form className='modal card form' onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <div className='modal-head'>
          <h3>Je m’inscris</h3>
          <button type='button' className='icon-btn' onClick={onClose} aria-label='Fermer'><X size={18} /></button>
        </div>
        <p className='muted'>{event.title}</p>

        <div className='field'>
          <label>Nom</label>
          <input value={form.lastName} onChange={set('lastName')} required />
        </div>
        <div className='field'>
          <label>Prénom</label>
          <input value={form.firstName} onChange={set('firstName')} required />
        </div>
        <div className='field'>
          <label>Email</label>
          <input
            type='email'
            value={form.email}
            onChange={set('email')}
            pattern='[^@\s]+@[^@\s]+\.[^@\s]+'
            title='Exemple : nom@domaine.com'
            placeholder='nom@domaine.com'
            required
          />
        </div>
        <div className='field'>
          <label>Téléphone (facultatif)</label>
          <input value={form.phone} onChange={set('phone')} />
        </div>
        <div className='field'>
          <label>Organisation (facultatif)</label>
          <input value={form.organization} onChange={set('organization')} />
        </div>

        <input className='hp' tabIndex={-1} autoComplete='off' aria-hidden='true' value={form.website} onChange={set('website')} />

        <label className='check'>
          <input type='checkbox' checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} />
          J’accepte que mes données soient utilisées pour organiser cet événement.
        </label>

        {error && <p className='error'>{error}</p>}

        <div className='modal-actions'>
          <button type='button' className='btn btn-ghost' onClick={onClose}>Annuler</button>
          <button type='submit' className='btn btn-primary btn-icon' disabled={busy || !form.consent}>
            <Send size={16} /> Valider mon inscription
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}