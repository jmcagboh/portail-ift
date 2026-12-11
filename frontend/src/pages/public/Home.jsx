import { Link } from 'react-router-dom';

const blocks = [
  { label: 'Événements', color: 'blue' },
  { label: 'Comptes rendus', color: 'yellow' },
  { label: 'Participants', color: 'red' },
  { label: 'Conventions', color: 'violet' },
  { label: 'Communautés', color: 'violet' },
  { label: 'Dates', color: 'blue' },
];

export default function Home() {
  return (
    <main className='container page'>
      <section className='hero'>
        <span className='hero-tag'>Institut français du Togo</span>
        <h1>Le portail des communautés tech de Lomé</h1>
        <p>
          Centralisez les communautés, suivez les événements, archivez les
          comptes rendus et mesurez l'impact des actions menées auprès de la jeunesse.
        </p>
        <div className='hero-actions'>
          <Link to='/communautes' className='btn btn-light'>Découvrir les communautés</Link>
          <Link to='/evenements' className='btn btn-outline-light'>Voir les événements</Link>
        </div>
      </section>

      <h2 className='section-title'>Un seul endroit pour tout suivre</h2>
      <div className='chips'>
        {blocks.map((b) => (
          <span key={b.label} className={`chip chip-${b.color}`}>{b.label}</span>
        ))}
      </div>
    </main>
  );
}