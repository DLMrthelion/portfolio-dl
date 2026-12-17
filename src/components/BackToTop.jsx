import { useEffect, useState } from 'react';

/** On phones the button would cover the Iconic Lines arrows (About), so it hides while they are on screen. */
function coversLineArrows() {
  if (!window.matchMedia('(max-width: 640px)').matches) return false;
  const arrows = document.querySelector('.abx-ctrl');
  if (!arrows) return false;
  const { top, bottom } = arrows.getBoundingClientRect();
  return bottom > 0 && top < window.innerHeight;
}

/** Round "↑" button that appears after scrolling 600px down. */
export default function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600 && !coversLineArrows());
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <button type="button" className={'to-top' + (show ? ' on' : '')} aria-label="Back to top" tabIndex={show ? 0 : -1} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
      <span className="tt-ar" aria-hidden="true">↑</span>
      <span className="tt-lb">Back to top</span>
    </button>
  );
}
