import { LOGO_A_PATH, LOGO_BOX as B, LOGO_LVES, LOGO_TI } from './marca';

/** A logo parada, na cor do texto. Com `animada`, ganha os recortes que a abertura move. */
export function Logo({ animada }: { animada?: boolean }) {
  return (
    <svg className="logo" viewBox={`${B.x} ${B.y} ${B.w} ${B.h}`} role="img" aria-label="Tiago Alves" fill="currentColor">
      {animada && (
        <defs>
          <clipPath id="recTi">
            <polygon />
          </clipPath>
          <clipPath id="recLves">
            <polygon />
          </clipPath>
        </defs>
      )}
      <g clipPath={animada ? 'url(#recTi)' : undefined}>
        <path className="ti" d={LOGO_TI} />
      </g>
      <path className="a" d={LOGO_A_PATH} />
      <g clipPath={animada ? 'url(#recLves)' : undefined}>
        <path className="lves" d={LOGO_LVES} />
      </g>
    </svg>
  );
}
