import { useEffect, useRef, useState } from 'react';
import { Bot, Send } from 'lucide-react';
import api from '../api/client';

const suggestions = [
  'Quelle communauté est la plus active ?',
  'Combien de jeunes avons-nous touchés ?',
  'Quel est le prochain événement ?',
  'Que me conseilles-tu ce mois-ci ?',
];

const sourceLabel = {
  claude: 'Généré par Claude à partir des données du portail',
  local: 'Analyse automatique des données du portail',
};

export default function AssistantPanel() {
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: 'Bonjour. Posez-moi une question sur l’activité du réseau : événements, participants, impact, conventions.',
    },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [messages, busy]);

  const ask = async (question) => {
    const q = question.trim();
    if (!q || busy) return;
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setInput('');
    setBusy(true);
    try {
      const res = await api.post('/assistant', { question: q });
      setMessages((m) => [...m, { role: 'ai', text: res.data.answer, source: res.data.source }]);
    } catch {
      setMessages((m) => [...m, { role: 'ai', text: 'Je n’ai pas pu répondre pour le moment. Réessayez dans un instant.' }]);
    }
    setBusy(false);
  };

  const submit = (e) => {
    e.preventDefault();
    ask(input);
  };

  return (
    <div className='ai'>
      <div className='ai-head'>
        <span className='kpi-icon' style={{ '--k': '#38bdf8' }}><Bot size={16} /></span>
        <strong>Assistant du réseau</strong>
        <span className='live'>En ligne</span>
      </div>

      <div className='ai-box' ref={box}>
        {messages.map((m, i) => (
          <div key={i} className={`ai-msg ${m.role}`}>
            {m.text}
            {m.source && <small className='ai-source'>{sourceLabel[m.source]}</small>}
          </div>
        ))}
        {busy && <div className='ai-msg ai'><span className='dots'><i /><i /><i /></span></div>}
      </div>

      <div className='ai-sugg'>
        {suggestions.map((s) => (
          <button key={s} type='button' onClick={() => ask(s)}>{s}</button>
        ))}
      </div>

      <form className='ai-form' onSubmit={submit}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder='Posez une question...' />
        <button type='submit' className='btn btn-primary btn-icon' disabled={busy}><Send size={16} /></button>
      </form>
    </div>
  );
}