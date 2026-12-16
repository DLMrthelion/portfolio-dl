import { useEffect, useRef, useState } from 'react';
import { asset } from '../lib/asset.js';

/* ==========================================================================
   PROJECT COVERS — layered, animated cover art (Figma › "Finals" section)
   Used on the Projects page cards (.pcard) and, locked in colour, at the top
   of each case study. Styles: design-system.css › "Project covers".

   Each cover is a 1920×1080 Figma frame rebuilt as layers. Every position and
   size below is in Figma pixels; CSS turns them into a share of the cover's
   width (--px = 1/1920 of it), so the whole cover scales with its box.
     x, y, w, h → left, top, width, height   (polaroids: x, y = their centre)
   Default = black & white. Hover / keyboard focus on the card (or scrolling
   into view on touch screens) = colour + motion.
   Images: public/images/<project>/cover/
   ========================================================================== */

const dir = (slug) => `/images/${slug}/cover/`;

/* FamiGo polaroids, back to front (same order as Figma).
   r = rotation, flip = mirrored in Figma, dx/dy = hover drift away from the centre (px),
   dr = extra hover rotation (deg). img = photo crop inside the frame (% of the photo box),
   or 'cover' to fill it. box = fixed photo size (otherwise 309:300 across the full width). */
const POLAROIDS = [
  { x: 101.74, y: 806.5, w: 595.596, h: 600.408, r: 13.78, shadow: true, dx: -5.7, dy: 1.8, dr: -1, img: [-9.02, -14.69, 110.85, 158.03] },
  { x: 581, y: 963.5, w: 478, h: 501, r: 0, shadow: true, dx: -7.3, dy: 8.2, dr: -2, img: 'cover' },
  { x: 186.57, y: 230.72, w: 508.267, h: 541.916, r: 30, dx: -6.5, dy: -2.6, dr: -1, img: [-9.88, 6.9, 146.34, 152.99] },
  { x: 1852.07, y: 322.09, w: 691.007, h: 729.133, r: -23.17, shadow: true, dx: 11.7, dy: -2.8, dr: 2, img: [-30.2, -15.4, 113.14, 163.85], box: [643.889, 564.279] },
  { x: 1057.48, y: 1003.88, w: 471.38, h: 483.388, r: 166.22, flip: true, shadow: true, dx: 1.6, dy: 7.8, dr: 1, inner: true },
  { x: 1782.05, y: 838.89, w: 519.279, h: 540.917, r: 4.96, dx: 12.2, dy: 4.4, dr: 2, img: [-10.19, -15.55, 100.82, 155.45], box: [503.114, 488.46] },
  { x: 1474.53, y: 987.19, w: 381.885, h: 458.262, r: -16.63, shadow: true, dx: 6.8, dy: 5.9, dr: 1, img: 'cover' },
  { x: 1039.15, y: 138.68, w: 359.936, h: 382.343, r: -163.37, flip: true, shadow: true, dx: 2.7, dy: -13.7, dr: 2, img: 'cover' },
  { x: 1392.86, y: 137.72, w: 367.528, h: 396.874, r: -6.57, shadow: true, dx: 7.3, dy: -6.8, dr: 1, img: [-6, 2.73, 123.12, 100.41] },
  { x: 608.71, y: 113.14, w: 452.794, h: 471.672, r: -174.3, flip: true, shadow: true, dx: -3.8, dy: -4.6, dr: -2, img: [-26.32, 22.4, 122.9, 87.58], tilt: 1.82 },
  'logo', // the FamiGo logo paints above every polaroid, so none can ever cover it
];

/* FamiGo logo pieces. tone: o = orange, b = blue. */
const FAMIGO_LOGO = [
  { f: 'famigo-logo-i.svg', x: 1007.76, y: 395, w: 134.216, h: 213.939, tone: 'o' },
  { f: 'famigo-logo-m.svg', x: 723.81, y: 469.29, w: 302.185, h: 139.647, tone: 'o' },
  { f: 'famigo-logo-f.svg', x: 503.97, y: 403.81, w: 106, h: 203, tone: 'o' },
  { f: 'famigo-logo-go.svg', x: 1086.75, y: 380.29, w: 411.905, h: 256.002, tone: 'b' },
  { f: 'famigo-logo-ami.svg', x: 599.69, y: 469.29, w: 144.876, h: 139.647, tone: 'o' },
  { f: 'famigo-logo-smile.svg', x: 826.65, y: 640.65, w: 177.252, h: 64.765, tone: 'b', smile: true },
];

export const COVERS = {
  instructo: {
    label: 'Instructo cover: two instructors leading a class, with the Instructo logo',
  },
  famigo: {
    label: 'FamiGo cover: polaroid photos of a family celebrating together around the FamiGo logo',
  },
  flowstate: {
    label: 'Flow State cover: the Flow State banner projected in a gallery, with the Flow State logo',
  },
};

const box = (x, y, w, h) => ({ '--x': x, '--y': y, '--w': w, '--h': h });
const mask = (src) => { const u = `url("${asset(src)}")`; return { WebkitMaskImage: u, maskImage: u }; };
const Img = ({ src, className, style }) => <img className={className} style={style} src={asset(src)} alt="" loading="lazy" decoding="async" />;
/* A logo as a CSS mask, so its colour can fade. `mono` = a differently drawn B&W version
   (e.g. an outlined icon) that cross-fades into the colour one; `monoStyle` places it
   when its artwork has a different size. */
const Mark = ({ src, mono, monoStyle, className, style }) => (
  <>
    {mono && <span className={'pc-mark pc-mark-mono ' + className} style={{ ...(monoStyle || style), ...mask(mono) }} />}
    <span className={'pc-mark ' + (mono ? 'has-mono ' : '') + className} style={{ ...style, ...mask(src) }} />
  </>
);

function Instructo() {
  const d = dir('instructo');
  return (
    <>
      <span className="pc-clip pc-in-left" style={box(0, 0, 869, 1080)}><Img className="pc-photo" src={d + 'instructo-photo-left.webp'} /></span>
      <span className="pc-clip pc-in-right" style={box(856, 0, 1064, 1080)}><Img className="pc-photo" src={d + 'instructo-photo-right.webp'} /></span>
      <span className="pc-in-shade" />
      <Mark className="pc-in-word" style={box(297, 442.96, 1326, 227.037)} src={d + 'instructo-wordmark.svg'} />
      <Mark className="pc-in-icon" style={box(837, 223.29, 246.469, 183.71)} src={d + 'instructo-icon.svg'} mono={d + 'instructo-icon-mono.svg'} />
    </>
  );
}

function Polaroid({ p, i, src }) {
  const style = {
    ...box(p.x, p.y, p.w, p.h),
    '--r': p.r + 'deg', '--f': p.flip ? -1 : 1, '--dx': p.dx, '--dy': p.dy, '--dr': p.dr, '--i': i,
  };
  const photoBox = p.box ? { '--bw': p.box[0], '--bh': p.box[1] } : p.tilt ? { '--tilt': p.tilt + 'deg' } : undefined;
  const crop = Array.isArray(p.img) ? { left: p.img[0] + '%', top: p.img[1] + '%', width: p.img[2] + '%', height: p.img[3] + '%' } : undefined;
  return (
    <span className={'pc-pol' + (p.shadow ? ' has-shadow' : '')} style={style}>
      <span className={'pc-pol-photo' + (p.box ? ' is-sized' : '') + (p.tilt ? ' is-tilted' : '')} style={photoBox}>
        {p.inner ? (
          /* polaroid 5: a rotated, cropped photo inside the frame */
          <span className="pc-pol-inner"><Img className="pc-photo pc-crop" style={{ left: '8.87%', top: '-3.51%', width: '130.04%', height: '61.96%' }} src={src.replace('.webp', '-inner.webp')} /></span>
        ) : (
          <Img className={'pc-photo' + (crop ? ' pc-crop' : ' pc-fill')} style={crop} src={src} />
        )}
      </span>
    </span>
  );
}

function FamiGo() {
  const d = dir('famigo');
  let n = 0;
  return (
    <>
      {POLAROIDS.map((p, k) => {
        if (p === 'logo') {
          return (
            <span key="logo" className="pc-fg-logo">
              {FAMIGO_LOGO.map((l) => (
                <Mark key={l.f} className={'pc-fg-' + l.tone + (l.smile ? ' pc-fg-smile' : '')} style={box(l.x, l.y, l.w, l.h)} src={d + l.f} />
              ))}
            </span>
          );
        }
        n += 1;
        return <Polaroid key={k} p={p} i={n - 1} src={d + `famigo-polaroid-${String(n).padStart(2, '0')}.webp`} />;
      })}
    </>
  );
}

function FlowState() {
  const d = dir('flow-state');
  return (
    <>
      <span className="pc-clip" style={box(0, 0, 1920, 1080)}><Img className="pc-photo" src={d + 'flowstate-photo.webp'} /></span>
      {/* bold (colour) and thin (B&W) wordmarks: the bold SVG's letters are spaced so each sits right over its
          thin one, so hovering thickens the logo in place. Keep that spacing if either file changes. */}
      <Mark className="pc-fs-word" style={box(239.25, 436.85, 1454.06, 178.2)} src={d + 'flowstate-wordmark-bolded.svg'}
        mono={d + 'flowstate-wordmark-mono.svg'} monoStyle={box(249.28, 433.93, 1433.99, 184.06)} />
    </>
  );
}

const ART = { instructo: Instructo, famigo: FamiGo, flowstate: FlowState };

/**
 * <ProjectCover slug="famigo" className="pcard-cover" />          → B&W, colour + motion on card hover/focus
 * <ProjectCover slug="famigo" className="cs-cover" isStatic />   → always colour, no motion (case study top)
 * Returns null for a project without cover art, so callers can fall back to <ImageSlot>.
 */
export default function ProjectCover({ slug, className = '', isStatic = false }) {
  const ref = useRef(null);
  const [active, setActive] = useState(false);
  const Art = ART[slug];

  // Touch screens have no hover: show the colour state while the card is at least half on screen.
  useEffect(() => {
    const el = ref.current;
    if (!el || isStatic || !window.matchMedia('(hover: none)').matches || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [isStatic]);

  if (!Art) return null;
  const cls = ['pcover', 'pcover-' + slug, className, isStatic && 'is-static', active && 'is-active'].filter(Boolean).join(' ');
  return (
    <div ref={ref} className={cls} role="img" aria-label={COVERS[slug].label}>
      <Art />
    </div>
  );
}
