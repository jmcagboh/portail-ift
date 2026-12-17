import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CalendarDays,
  Users,
  GraduationCap,
  FileText,
  Handshake,
  UserPlus,
  MapPin,
  AlertCircle,
} from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Sparkline from '../../components/Sparkline';
import NetworkGraph from '../../components/NetworkGraph';
import AssistantPanel from '../../components/AssistantPanel';
import CountUp from '../../components/CountUp';

const tones = ['violet', 'blue', 'yellow', 'red'];
const activityIcons = { participant: UserPlus, report: FileText, event: CalendarDays, convention: Handshake };
const R = 60;
const C = 2 * Math.PI * R;

const timeAgo = (value) => {
  const minutes = Math.round((Date.now() - new Date(value).getTime()) / 60000);
  if (minutes < 1) return 'à l’instant';
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;
  return `il y a ${Math.round(hours / 24)} j`;
};

const shortDate = (value) =>
  new Date(value).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });

const verdict = (rate, hasData) => {
  if (!hasData) return 'Pas encore de données';
  if (rate >= 75) return 'Excellent';
  if (rate >= 50) return 'Correct';
  return 'À renforcer';
};

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [pending, setPending] = useState(0);
  const [newFeedback, setNewFeedback] = useState(0);

  useEffect(() => {
    api.get('/stats').then((res) => setStats(res.data));
    api.get('/stats/activity').then((res) => setActivity(res.data));
    api.get('/reports/pending').then((res) => setPending(res.data.length));
    api.get('/feedback/summary').then((res) => setNewFeedback(res.data.newCount));
  }, []);

  if (!stats) {
    return (
      <main className='page'>
        <p className='muted'>Chargement du tableau de bord...</p>
      </main>
    );
  }

  const { totals, series, communities, upcoming } = stats;
  const hasData = totals.registrations > 0;
  const maxYouth = Math.max(1, ...communities.map((c) => c.youth));

  const kpis = [
    { label: 'Communautés', value: totals.communities, values: series.communities, icon: Building2, color: '#a78bfa', delta: series.communities[5] - series.communities[4] },
    { label: 'Événements', value: totals.events, values: series.events, icon: CalendarDays, color: '#38bdf8', delta: series.events[5] },
    { label: 'Participants', value: totals.participants, values: series.participants, icon: Users, color: '#fbbf24', delta: series.participants[5] },
    { label: 'Jeunes touchés', value: totals.youth, values: series.youth, icon: GraduationCap, color: '#f87171', delta: series.youth[5] },
  ];

  return (
    <main className='page'>
      <div className='dx-head'>
        <h1>Bonjour, {user.fullName.split(' ')[0]}</h1>
        <p>Voici l’activité du réseau des communautés tech de Lomé.</p>
      </div>

      {pending > 0 && (
        <Link to='/admin/comptes-rendus' className='dx-alert'>
          <AlertCircle size={18} /> {pending} compte(s) rendu(s) en attente de validation
        </Link>
      )}

      {newFeedback > 0 && (
        <Link to='/admin/suggestions' className='dx-alert'>
          <AlertCircle size={18} /> {newFeedback} plainte(s) ou suggestion(s) à traiter
        </Link>
      )}
      <div className='dx-grid'>
        <div className='dx-left'>
          <div className='dx-kpis'>
            {kpis.map((k) => {
              const Icon = k.icon;
              return (
                <div key={k.label} className='kpi' style={{ '--k': k.color }}>
                  <div className='kpi-top'>
                    <span className='kpi-icon'><Icon size={16} /></span>
                    {k.label}
                  </div>
                  <div className='kpi-value'><CountUp value={k.value} /></div>
                  <div className='kpi-delta'>{k.delta >= 0 ? '+' : ''}{k.delta} ce mois</div>
                  <Sparkline values={k.values} color={k.color} />
                </div>
              );
            })}
          </div>

          <section className='dx-card'>
            <div className='dx-card-head'>
              <h3>Réseau des communautés</h3>
              <Link to='/admin/communautes'>Gérer</Link>
            </div>
            {communities.length === 0 ? (
              <p className='muted'>Ajoutez une communauté pour la voir apparaître dans le réseau.</p>
            ) : (
              <NetworkGraph communities={communities} />
            )}
          </section>

          <div className='dx-bottom'>
            <section className='dx-card'>
              <div className='dx-card-head'>
                <h3>Événements à venir</h3>
                <Link to='/admin/evenements'>Voir tout</Link>
              </div>
              <div className='dx-list'>
                {upcoming.length === 0 && <p className='muted'>Aucun événement programmé.</p>}
                {upcoming.map((e) => (
                  <div key={e.id} className='dx-item'>
                    <span className='dx-item-icon'><CalendarDays size={18} /></span>
                    <div>
                      <strong>{e.title}</strong>
                      <span>{shortDate(e.startsAt)} · {e.location}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className='dx-card'>
              <div className='dx-card-head'>
                <h3>Activité récente</h3>
              </div>
              <div className='dx-list'>
                {activity.length === 0 && <p className='muted'>Aucune activité pour le moment.</p>}
                {activity.slice(0, 5).map((a, i) => {
                  const Icon = activityIcons[a.type] || FileText;
                  return (
                    <div key={i} className='dx-item'>
                      <span className='dx-item-icon'><Icon size={18} /></span>
                      <div>
                        <strong>{a.text}</strong>
                        <span>{timeAgo(a.at)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className='dx-card'>
              <div className='dx-card-head'>
                <h3>Impact par communauté</h3>
              </div>
              <div className='dx-list'>
                {communities.length === 0 && <p className='muted'>Aucune communauté.</p>}
                {communities.map((c, i) => (
                  <div key={c.id} className={`bar-group tone-${tones[i % tones.length]}`}>
                    <div className='bar-head'>
                      <strong>{c.name}</strong>
                      <span className='muted'>{c.events} évén.</span>
                    </div>
                    <div className='bar-track'>
                      <div className='bar-fill' style={{ '--w': `${(c.youth / maxYouth) * 100}%` }} />
                    </div>
                    <span className='bar-label'><GraduationCap size={14} /> {c.youth} jeunes touchés</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        <aside className='dx-right'>
          <section className='dx-card'>
            <div className='dx-card-head'>
              <h3>Taux de présence</h3>
              <Link to='/admin/participants'>Détails</Link>
            </div>
            <div className='ring'>
              <svg viewBox='0 0 150 150'>
                <circle className='ring-bg' cx='75' cy='75' r={R} />
                <circle
                  className='ring-fg'
                  cx='75'
                  cy='75'
                  r={R}
                  style={{ strokeDasharray: C, strokeDashoffset: C * (1 - (hasData ? totals.attendanceRate : 0) / 100) }}
                />
              </svg>
              <div className='ring-center'>
                <strong>{hasData ? totals.attendanceRate + ' %' : '--'}</strong>
                <span>{verdict(totals.attendanceRate, hasData)}</span>
              </div>
            </div>
            <p className='ring-foot'>{totals.attended} présent(s) sur {totals.registrations} inscription(s)</p>
          </section>

          <section className='dx-card'>
            <AssistantPanel />
          </section>
        </aside>
      </div>
    </main>
  );
}