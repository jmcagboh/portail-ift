import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CalendarDays, Users, GraduationCap, FileText, Handshake, UserCog } from 'lucide-react';
import api from '../../api/client';

const tones = ['violet', 'blue', 'yellow', 'red'];

export default function Dashboard() {
  const [communities, setCommunities] = useState([]);
  const [events, setEvents] = useState([]);
  const [conventions, setConventions] = useState([]);
  const [pending, setPending] = useState(0);

  useEffect(() => {
    api.get('/communities').then((res) => setCommunities(res.data));
    api.get('/events').then((res) => setEvents(res.data));
    api.get('/conventions').then((res) => setConventions(res.data));
    api.get('/reports/pending').then((res) => setPending(res.data.length));
  }, []);

  const participants = events.reduce((sum, e) => sum + e._count.registrations, 0);
  const youth = events.reduce((sum, e) => sum + (e.youthReached || 0), 0);
  const activeConventions = conventions.filter(
    (c) => !c.expiresAt || new Date(c.expiresAt) > new Date()
  ).length;

  const perCommunity = communities.map((c) => {
    const evs = events.filter((e) => e.communityId === c.id);
    return {
      id: c.id,
      name: c.name,
      events: evs.length,
      registrations: evs.reduce((sum, e) => sum + e._count.registrations, 0),
      youth: evs.reduce((sum, e) => sum + (e.youthReached || 0), 0),
    };
  });
  const maxYouth = Math.max(1, ...perCommunity.map((c) => c.youth));

  return (
    <main className='container page'>
      <h1 className='page-title'>Tableau de bord d’impact</h1>
      <p className='page-sub'>Vue d’ensemble de l’activité des communautés.</p>

      <div className='stats'>
        <div className='stat tone-violet'>
          <div className='stat-head'><Building2 size={18} /><span>Communautés</span></div>
          <strong>{communities.length}</strong>
        </div>
        <div className='stat tone-blue'>
          <div className='stat-head'><CalendarDays size={18} /><span>Événements</span></div>
          <strong>{events.length}</strong>
        </div>
        <div className='stat tone-yellow'>
          <div className='stat-head'><Users size={18} /><span>Participants</span></div>
          <strong>{participants}</strong>
        </div>
        <div className='stat tone-red'>
          <div className='stat-head'><GraduationCap size={18} /><span>Jeunes touchés</span></div>
          <strong>{youth}</strong>
        </div>
        <div className='stat tone-violet'>
          <div className='stat-head'><Handshake size={18} /><span>Conventions actives</span></div>
          <strong>{activeConventions}</strong>
        </div>
      </div>

      <section className='card card-pad impact-card'>
        <h3>Impact par communauté</h3>
        {perCommunity.length === 0 && <p className='muted'>Aucune communauté pour le moment.</p>}
        {perCommunity.map((c, i) => (
          <div key={c.id} className={`bar-group tone-${tones[i % tones.length]}`}>
            <div className='bar-head'>
              <strong>{c.name}</strong>
              <span className='muted'>{c.events} événement(s) · {c.registrations} participant(s)</span>
            </div>
            <div className='bar-track'>
              <div className='bar-fill' style={{ '--w': `${(c.youth / maxYouth) * 100}%` }} />
            </div>
            <span className='bar-label'><GraduationCap size={14} /> {c.youth} jeunes touchés</span>
          </div>
        ))}
      </section>

      <div className='actions'>
        <Link to='/admin/communautes' className='btn btn-primary btn-icon'><Building2 size={16} /> Communautés</Link>
        <Link to='/admin/evenements' className='btn btn-ghost btn-icon'><CalendarDays size={16} /> Événements</Link>
        <Link to='/admin/participants' className='btn btn-ghost btn-icon'><Users size={16} /> Participants</Link>
        <Link to='/admin/comptes-rendus' className='btn btn-ghost btn-icon'>
          <FileText size={16} /> Comptes rendus{pending > 0 ? ` (${pending} à valider)` : ''}
        </Link>
        <Link to='/admin/conventions' className='btn btn-ghost btn-icon'><Handshake size={16} /> Conventions</Link>
        <Link to='/admin/utilisateurs' className='btn btn-ghost btn-icon'><UserCog size={16} /> Utilisateurs</Link>
      </div>
    </main>
  );
}