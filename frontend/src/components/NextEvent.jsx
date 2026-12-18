import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, CalendarDays, ArrowRight } from 'lucide-react';
import api from '../api/client';
import { imageUrl } from '../api/images';

const parts = (ms) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
};

export default function NextEvent() {
  const [event, setEvent] = useState(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    api.get('/events')
      .then((res) => {
        const upcoming = res.data
          .filter((e) => new Date(e.startsAt).getTime() > Date.now())
          .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
        setEvent(upcoming[0] || null);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!event) return null;

  const t = parts(new Date(event.startsAt).getTime() - now);
  const boxes = [
    { label: 'Jours', value: t.days, tone: 'violet' },
    { label: 'Heures', value: t.hours, tone: 'blue' },
    { label: 'Minutes', value: t.minutes, tone: 'yellow' },
    { label: 'Secondes', value: t.seconds, tone: 'red' },
  ];

  const background = event.imageId
    ? {
        backgroundImage: `linear-gradient(90deg, rgba(11, 27, 58, .96) 30%, rgba(11, 27, 58, .5)), url(${imageUrl(event.imageId)})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }
    : undefined;

  return (
    <section className='next-event' style={background}>
      <div>
        <span className='hero-tag'>Prochain événement</span>
        <h2>{event.title}</h2>
        <div className='meta-light'><CalendarDays size={16} /> {event.community?.name}</div>
        <div className='meta-light'><MapPin size={16} /> {event.location}</div>
        <Link to='/evenements' className='btn btn-light btn-icon next-link'>
          Je m’inscris <ArrowRight size={16} />
        </Link>
      </div>
      <div className='countdown-boxes'>
        {boxes.map((b) => (
          <div key={b.label} className={`cd-box tone-${b.tone}`}>
            <strong>{String(b.value).padStart(2, '0')}</strong>
            <span>{b.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}