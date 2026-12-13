import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CalendarDays, CalendarClock, FileText, Handshake, Users, ArrowRight } from 'lucide-react';
import api from '../../api/client';
import Reveal from '../../components/Reveal';
import CountUp from '../../components/CountUp';
import NextEvent from '../../components/NextEvent';

const features = [
  { icon: CalendarDays, label: 'Événements', text: 'Un calendrier partagé des rencontres tech de Lomé.', tone: 'blue' },
  { icon: FileText, label: 'Comptes rendus', text: 'Chaque événement garde sa trace et son bilan.', tone: 'yellow' },
  { icon: Users, label: 'Participants', text: 'Les inscriptions suivies en continu, événement par événement.', tone: 'red' },
  { icon: Handshake, label: 'Conventions', text: 'Les partenariats signés, centralisés au même endroit.', tone: 'violet' },
  { icon: Building2, label: 'Communautés', text: 'Un annuaire vivant des communautés partenaires.', tone: 'violet' },
  { icon: CalendarClock, label: 'Dates', text: 'Les échéances clés et les prochains rendez-vous.', tone: 'blue' },
];

export default function Home() {
  const [stats, setStats] = useState({ communities: 0, events: 0, registrations: 0 });

  useEffect(() => {
    Promise.all([api.get('/communities'), api.get('/events')])
      .then(([c, e]) => {
        setStats({
          communities: c.data.length,
          events: e.data.length,
          registrations: e.data.reduce((sum, ev) => sum + ev._count.registrations, 0),
        });
      })
      .catch(() => {});
  }, []);

  return (
    <main className='container page'>
      <section className='hero'>
        <span className='shape shape-1' />
        <span className='shape shape-2' />
        <span className='shape shape-3' />
        <span className='hero-tag'>Institut français du Togo</span>
        <h1>Le portail des communautés tech de Lomé</h1>
        <p>
          Centralisez les communautés, suivez les événements, archivez les
          comptes rendus et mesurez l'impact des actions menées auprès de la jeunesse.
        </p>
        <div className='hero-actions'>
          <Link to='/communautes' className='btn btn-light btn-icon'>
            Découvrir les communautés <ArrowRight size={16} />
          </Link>
          <Link to='/evenements' className='btn btn-outline-light'>Voir les événements</Link>
        </div>
      </section>

      <NextEvent />

      <div className='impact'>
        <Reveal>
          <div className='impact-item tone-violet'>
            <div className='impact-icon'><Building2 size={24} /></div>
            <div><strong><CountUp value={stats.communities} /></strong><span>Communautés</span></div>
          </div>
        </Reveal>
        <Reveal delay={90}>
          <div className='impact-item tone-blue'>
            <div className='impact-icon'><CalendarDays size={24} /></div>
            <div><strong><CountUp value={stats.events} /></strong><span>Événements</span></div>
          </div>
        </Reveal>
        <Reveal delay={180}>
          <div className='impact-item tone-yellow'>
            <div className='impact-icon'><Users size={24} /></div>
            <div><strong><CountUp value={stats.registrations} /></strong><span>Participants</span></div>
          </div>
        </Reveal>
      </div>

      <h2 className='section-title'>Un seul endroit pour tout suivre</h2>
      <div className='grid'>
        {features.map((f, i) => {
          const Icon = f.icon;
          return (
            <Reveal key={f.label} delay={(i % 3) * 90}>
              <div className={`card feature tone-${f.tone}`}>
                <div className='feature-icon'><Icon size={22} /></div>
                <h3>{f.label}</h3>
                <p>{f.text}</p>
              </div>
            </Reveal>
          );
        })}
      </div>

      <Reveal>
        <section className='cta'>
          <div>
            <h2>Prêt à participer ?</h2>
            <p className='muted'>Trouvez un événement près de chez vous et inscrivez-vous en un clic.</p>
          </div>
          <Link to='/evenements' className='btn btn-primary btn-icon'>
            Voir les événements <ArrowRight size={16} />
          </Link>
        </section>
      </Reveal>
    </main>
  );
}