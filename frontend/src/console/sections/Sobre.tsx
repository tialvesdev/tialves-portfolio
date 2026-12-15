import { useState } from 'react';
import type { SecProps } from '../SectionWindow';

/** Sobre: foto, sprite e o texto em partes com subtítulo, sem painel lateral. */
export function Sobre({ L }: SecProps) {
  const [foto, setFoto] = useState(true);
  return (
    <div className="sbody">
      <div className="stg">
        <div className="smain" id="sMain">
          <article className="bio">
            <div className="retr">
              <figure className={`foto${foto ? '' : ' px'}`}>
                <img src={foto ? '/console/foto.webp' : '/console/tiago.png'} alt={L.photo} onError={() => setFoto(false)} />
              </figure>
              {foto && <img className="eu" src="/console/tiago.png" alt="" aria-hidden="true" />}
            </div>
            <div className="txt">
              <h3>Tiago Alves</h3>
              <p className="lead">{L.about}</p>
              {L.aboutBlocks.map(([t, p]) => (
                <section key={t} className="parte">
                  <h4>{t}</h4>
                  <p>{p}</p>
                </section>
              ))}
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
