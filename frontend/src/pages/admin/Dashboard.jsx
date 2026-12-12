import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CalendarDays, Users, GraduationCap, FileText, Handshake } from 'lucide-react';
import api from '../../api/client';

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
          <div className='stat-head'><Users size={18} /><span>Inscriptions</span></div>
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

      <div className='actions'>
        <Link to='/admin/communautes' className='btn btn-primary btn-icon'><Building2 size={16} /> Gérer les communautés</Link>
        <Link to='/admin/evenements' className='btn btn-ghost btn-icon'><CalendarDays size={16} /> Gérer les événements</Link>
        <Link to='/admin/comptes-rendus' className='btn btn-ghost btn-icon'>
          <FileText size={16} /> Comptes rendus{pending > 0 ? ` (${pending} à valider)` : ''}
        </Link>
        <Link to='/admin/conventions' className='btn btn-ghost btn-icon'><Handshake size={16} /> Gérer les conventions</Link>
      </div>
    </main>
  );
}