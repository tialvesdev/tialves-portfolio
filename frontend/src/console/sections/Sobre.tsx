import { useEffect, useState } from 'react';
import type { SecProps } from '../SectionWindow';
import { icon } from '../three/stage';
import { play } from '../sound';

export function Sobre({ L }: SecProps) {
  const [foto, setFoto] = useState(true);
  const [ab, setAb] = useState(0);
  icon('s:sobre', 'controle');

  const [a0, a1, a2] = L.about;
  const blocos = [a1, a2];
  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (/input|textarea/i.test(t.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '1' || e.key === '2') setAb(Number(e.key) - 1);
    };
    addEventListener('keydown', kd);
    return () => removeEventListener('keydown', kd);
  }, []);
  return (
    <div className="sbody">
      <div className="stg">
        <div className="smain" id="sMain">
          <article className="bio">
            <div className="bh">
              <figure className={`foto${foto ? '' : ' px'}`}>
                <img src={foto ? '/console/foto.webp' : '/console/tiago.png'} alt={L.photo} onError={() => setFoto(false)} />
              </figure>
              <div>
                <h3>Tiago Alves</h3>
                <p className="lead">{a0}</p>
              </div>
            </div>
            <p key={ab} className="blk" id="sobreBloco" role="region" aria-live="polite">
              {blocos[ab]}
            </p>
          </article>
        </div>
      </div>
      <div className="sc" id="sC">
        <nav className="idx" aria-label={L.s.sobre[0]}>
          {L.aboutIdx.map((t, i) => (
            <button key={t} type="button" className={i === ab ? 'on' : ''} aria-pressed={i === ab} aria-controls="sobreBloco" onClick={() => { setAb(i); play('click'); }}>
              <i aria-hidden="true">{String(i + 1).padStart(2, '0')}</i>
              <span>{t}</span>
            </button>
          ))}
          <p className="avail">
            <span aria-hidden="true" />
            {L.avail}
          </p>
        </nav>
        <span className="vp ctl" data-vp="s:sobre" aria-hidden="true" />
      </div>
    </div>
  );
}
