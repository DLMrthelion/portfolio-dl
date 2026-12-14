import { useEffect, useRef, useState } from 'react';
import { Button, ImageSlot, Services } from '../components/GlobalComponents.jsx';
import { resumeUrl } from '../data/site.js';
import { asset } from '../lib/asset.js';

/* ==========================================================================
   ABOUT PAGE  —  address: /about
   Sections: Intro + portrait → "What does he like?" → Iconic Lines → Services
   All About-only content is at the top of this file. Images go in public/images/about/.
   ========================================================================== */

// ✏️ EDIT: your portrait (4:5). Leave '' for the grey placeholder.
const PORTRAIT = { image: '', alt: 'Portrait of David Leon' };

// ✏️ EDIT: "What does he like?" rows (top to bottom). `cover` is optional, e.g. '/images/about/movie-1.jpg'.
//   Music (vinyl: true) shows each album as a record with a small play button on its sleeve.
//   To make it play, put the MP3 in public/audio/ and write e.g. audio: '/audio/getz-gilberto.mp3'.
//   Until an album has a file, its button is dimmed and says "preview coming soon".
const LIKES = [
  {
    k: 'Music',
    vinyl: true,
    items: [
      { title: 'Getz/Gilberto', cover: '/images/about/album1.webp', audio: '' },
      { title: '2Pac Greatest hits', cover: '/images/about/album2.webp', audio: '' },
      { title: 'Biggie Ready to die', cover: '/images/about/album3.webp', audio: '' },
      { title: 'La ley del todo', cover: '/images/about/album4.webp', audio: '' },
      { title: 'Pazciencia', cover: '/images/about/album5.webp', audio: '' },
    ],
  },
  {
    k: 'Movies',
    items: [
      { title: 'Cinema Paradiso', cover: '/images/about/Poster1.webp' },
      { title: 'Inglourious Basterds', cover: '/images/about/Poster2.webp' },
      { title: 'La vita è bella', cover: '/images/about/Poster3.webp' },
      { title: 'La La Land', cover: '/images/about/Poster4.webp' },
      { title: 'Cyberpunk', cover: '/images/about/Poster5.webp' },
    ],
  },
];

// ✏️ EDIT: "Iconic Lines!!"
//   reply → two-line back-and-forth under the quote · sq → square reply bubble · l → reply left-aligned in blue, no bubble
const LINES = [
  { q: '“Logan, let me give you the ABCs of me. I don’t take meetings. I set them. And my respect isn’t demanded. It’s earned.”', who: 'Harvey Specter', where: 'SUITS | Season 01, Episode 04', reply: ['That’s only two things. What is ‘C’?', '“‘C’ is for people who show me they know A and B”'] },
  { q: '“Au revoir! Shosanna, [laughs maniacally]”', who: 'SS Colonel Hans Landa', where: 'Inglourious Basterds, 2009' },
  { q: '“The Turks pay me a golden treasure, yet I am poor! Because I am a river to my people!”', who: 'Auda abu Tayi', where: 'Lawrence of Arabia, 1962' },
  { q: '“Play it Sam, play [As time goes by]”', who: 'Ilsa Lund & Sam', where: 'Casablanca, 1942', reply: ['Well, I can’t remember the song. I’m a little rusty on it.', '“I’ll hum it for you”'] },
  { q: '“In a month from now this Hollywood big shot is going to give you what you want.”', who: 'Don Vito Corleone', where: 'The Godfather, 1972', reply: ['Too late, they start shooting it this week.', '“I’m going to make him an offer he can’t refuse.”'] },
  { q: '“Falco, turn back!”', who: 'Lucy, Falco & David', where: 'Cyberpunk Edgrunners | Season 1, Episode 10', sq: true, reply:  ['“No can’t do. It was David’s last request. He also told me to tell you' , '“Sorry, we can’t go to the moon together.”'] },
  { q: '“Ah, I forgot to tell you.”', who: 'Guido', where: 'La Vita è Bella, 1997', reply: ['“Go ahead.”', '“You can’t imagine how much I love you, but I’ll never tell anyone, especially not you. They’d have to torture me to make me say it.”'] },
  { q: '“I knew it was a great mistake for a man like me to fall in love. A great mistake.”', who: 'Jay Gatsby', where: 'The Great Gatsby, 2013', l: true, reply: ['“I still be a great man if I could only forget that I once lost Daisy.”', '“But my life, old sport, my life has got to be like this...”'] },
];

/* ------------------------- "What does he like?" row ------------------------ */

const PlayIcon = ({ on }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">{on ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5.5v13l10.5-6.5z" />}</svg>
);

/** One row: title on the left, carousel on the right. Music (vinyl) adds record sleeves + MP3 play buttons. */
function MeetRow({ k, items, vinyl }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(-1); // index of the album playing, -1 = none
  const player = useRef(null);
  const m = items.length;
  const go = (d) => setI((x) => (x + d + m) % m);
  useEffect(() => () => player.current && player.current.pause(), []); // stop the music when leaving the page

  // Play / pause one album's MP3. Starting another album stops the first.
  const toggle = (j) => {
    if (!items[j].audio) return; // no MP3 yet
    let a = player.current;
    if (!a) {
      a = player.current = new Audio();
      a.addEventListener('ended', () => setPlaying(-1));
    }
    if (playing === j) { a.pause(); setPlaying(-1); return; }
    a.src = asset(items[j].audio);
    a.play().then(() => setPlaying(j)).catch(() => setPlaying(-1));
  };

  return (
    <div className={'meet-row' + (vinyl ? ' is-vinyl' : '')}>
      <div className="meet-head">
        <h3 className="meet-k">{k}</h3>
      </div>
      <div className="meet-inner">
        <div className="meet-track" style={{ '--i': i }}>
          {items.map((it, j) => {
            const cls = 'meet-item' + (j === i ? ' on' : '') + (j === playing ? ' is-playing' : '');
            if (!vinyl) {
              return (
                <button type="button" key={j} className={cls} onClick={() => setI(j)} aria-label={it.title}>
                  <span className="slot meet-cover">
                    {it.cover ? <img src={asset(it.cover)} alt="" loading="lazy" /> : <span className="pdl-mono pdl-t-index">Cover</span>}
                  </span>
                  <span className="meet-cap pdl-mono pdl-t-eyebrow">{it.title}</span>
                </button>
              );
            }
            return (
              <div key={j} className={cls}>
                <button type="button" className="meet-pick" onClick={() => setI(j)} aria-label={it.title}>
                  <span className="vinyl">
                    <span className="vinyl-disc"><span className="vinyl-spin">{it.cover && <img src={asset(it.cover)} alt="" loading="lazy" />}</span></span>
                    <span className="slot vinyl-sleeve">{it.cover && <img src={asset(it.cover)} alt="" loading="lazy" />}</span>
                  </span>
                  <span className="meet-cap pdl-mono pdl-t-eyebrow">{it.title}</span>
                </button>
                <button type="button" className={'vinyl-play' + (it.audio ? '' : ' is-empty')} onClick={() => toggle(j)}
                  aria-disabled={!it.audio || undefined} title={it.audio ? undefined : 'Preview coming soon'}
                  aria-label={it.audio ? (j === playing ? 'Pause ' : 'Play ') + it.title : it.title + ': preview coming soon'}>
                  <PlayIcon on={j === playing} />
                </button>
              </div>
            );
          })}
        </div>
        <div className="meet-ctrl">
          <button type="button" className="meet-arrow" onClick={() => go(-1)} aria-label={'Previous ' + k}>←</button>
          <div className="meet-dots">
            {items.map((_, j) => <button type="button" key={j} className={j === i ? 'on' : ''} onClick={() => setI(j)} aria-label={'Go to ' + (j + 1)}></button>)}
          </div>
          <button type="button" className="meet-arrow" onClick={() => go(1)} aria-label={'Next ' + k}>→</button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------- Iconic Lines carousel -------------------------- */

/** Likes are only remembered until the page reloads. */
function IconicLines() {
  const [i, setI] = useState(0);
  const [votes, setVotes] = useState({});
  const m = LINES.length;
  const go = (d) => setI((x) => (x + d + m) % m);
  const L = LINES[i];
  const v = votes[i];
  return (
    <section className="pdl-wrap abx">
      <div className="abx-copy">
        {/* ✏️ EDIT: heading + intro */}
        <p className="eyebrow pdl-mono pdl-t-eyebrow">[only the real ones know]</p>
        <h2 className="pdl-t-section abx-title">Iconic <span className="pdl-serif" style={{ color: 'var(--blue)' }}>Lines!!</span></h2>
        <p className="pdl-t-lead">A compilation of my favourite lines, from songs and movies. Have any other great lines? Let me know, <a href="/contact" className="abx-link">Contact me here</a>.</p>
      </div>
      <div className="abx-body" key={i}>
        <blockquote className={'cs-pull pdl-serif' + (L.reply ? ' has-reply' : '')}>
          {L.q}
          {L.reply && (
            <>
              <span className={'abx-ask' + (L.sq ? ' sq' : '') + (L.l ? ' l' : '')}>{L.reply[0]}</span>
              <span className="abx-ans">{L.reply[1]}</span>
            </>
          )}
        </blockquote>
        <dl className="abx-notes">
          <div><dt className="pdl-mono pdl-t-eyebrow">Who:</dt><dd>{L.who}</dd></div>
          <div><dt className="pdl-mono pdl-t-eyebrow">Where:</dt><dd>{L.where}</dd></div>
        </dl>
        <div className="abx-ctrl">
          <button type="button" className="meet-arrow" onClick={() => go(-1)} aria-label="Previous line">←</button>
          <div className="abx-votes">
            <button type="button" className={'abx-vote abx-heart' + (v ? ' on' : '')} aria-pressed={!!v} aria-label="Like this line" onClick={() => setVotes({ ...votes, [i]: !v })}>
              <span className="abx-heart-ic" aria-hidden="true">{v ? '♥' : '♡'}</span>
              {v && <span className="abx-heart-n">1</span>}
            </button>
          </div>
          <span className="pdl-mono pdl-t-eyebrow abx-count">{i + 1} / {m}</span>
          <button type="button" className="meet-arrow" onClick={() => go(1)} aria-label="Next line">→</button>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------- PAGE ----------------------------------- */

export default function About() {
  return (
    <>
      {/* ---------- Intro + portrait ---------- */}
      <section className="pdl-wrap about">
        <ImageSlot className="slot about-img" label="Portrait · 4:5" image={PORTRAIT.image} alt={PORTRAIT.alt} />
        <div className="about-copy">
          <p className="eyebrow pdl-mono pdl-t-eyebrow">[about me]</p>
          {/* ✏️ EDIT: heading + bio */}
          <h1 className="pdl-t-display">Meet your new designer,<br/> <span className="pdl-serif" style={{ color: 'var(--blue)', letterSpacing: '-0.70px' }}>David Leon</span></h1>
          <p className="pdl-t-lead">Based in Toronto, Made in Colombia. Designer by profession and storyteller by heart, I enjoy meeting new people, working out, and enjoying a great film. Fluent in Spanish, English, and Portuguese, dabbling in French.</p>
          <div className="about-cta" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Button href={asset(resumeUrl) || '#'} target="_blank" rel="noopener">Resume</Button>
            <a href="/work" className="pdl-t-meta link-meta" style={{ alignSelf: 'center' }}>See Projects</a>
          </div>
        </div>
      </section>

      {/* ---------- What does he like? ---------- */}
      <section className="pdl-wrap meet">
        <div className="meet-copy">
          {/* ✏️ EDIT: heading + intro */}
          <p className="eyebrow pdl-mono pdl-t-eyebrow">[get to know me]</p>
          <h2 className="pdl-t-section meet-title">What does<br /><span className="pdl-serif" style={{ color: 'var(--blue)', whiteSpace: 'nowrap' }}>he like?</span></h2>
          <p className="pdl-t-lead meet-lead">A look at what I like to do whenever I’m not at work or at the gym working out.</p>
        </div>
        <div className="meet-grid">{LIKES.map((d) => <MeetRow key={d.k} {...d} />)}</div>
      </section>

      <IconicLines />

      {/* ---------- Services (same block as Home: components/GlobalComponents.jsx) ---------- */}
      <Services />
    </>
  );
}
