export function SkeletonGrid({ count = 3 }) {
  return (
    <div className='grid'>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className='card skeleton-card'>
          <div className='skeleton sk-bar' />
          <div className='skeleton sk-title' />
          <div className='skeleton sk-line' />
          <div className='skeleton sk-line short' />
        </div>
      ))}
    </div>
  );
}