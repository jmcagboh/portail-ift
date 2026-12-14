import { useEffect, useState } from 'react';

export default function Splash({ children }) {
  const [phase, setPhase] = useState(() =>
    sessionStorage.getItem('splash') ? 'done' : 'show'
  );

  useEffect(() => {
    if (phase !== 'show') return;
    const leave = setTimeout(() => setPhase('leave'), 2800);
    const done = setTimeout(() => {
      sessionStorage.setItem('splash', '1');
      setPhase('done');
    }, 3400);
    return () => {
      clearTimeout(leave);
      clearTimeout(done);
    };
  }, []);

  return (
    <>
      {children}
      {phase !== 'done' && (
        <div className={`splash ${phase === 'leave' ? 'splash-leave' : ''}`}>
          <div className='splash-inner'>
            <div className='splash-blocks'>
              <span className='sb sb-white' />
              <span className='sb sb-blue' />
              <span className='sb sb-yellow' />
              <span className='sb sb-red' />
            </div>
            <img src='/favicon.svg' alt='' className='splash-mark' />
            <h1>Portail des communautés</h1>
            <p>Institut français du Togo · Lomé</p>
            <div className='splash-bar'><span /></div>
          </div>
        </div>
      )}
    </>
  );
}