import React, { useMemo } from 'react';
import type { ProblemDrawingParams, ProblemDrawingSceneId } from '../../data/math';
import { shuffleOptionsWithIndex } from '../../utils/mathOptionShuffler';
import { formatNumberLocale, useTranslation, type SupportedLocale } from '../../i18n';

export interface DrawingOptionItem {
  id: string;
  tituloCorto: string;
  motivoError?: string;
  renderSvg: () => React.ReactNode;
}

interface SceneDefinition {
  pregunta: string;
  correctaIndex: number;
  opciones: DrawingOptionItem[];
}

type L4 = Record<SupportedLocale, string>;
function l(map: L4, locale: SupportedLocale): string {
  return map[locale] || map.es;
}

function renderMarbles(
  blueCount: number,
  redCount: number,
  crossedBlue = 0,
  showBackpack = false,
  backpackCount = 6
) {
  const safeBlue = Math.max(0, Math.min(15, blueCount));
  const safeRed = Math.max(0, Math.min(12, redCount));
  const bCols = safeBlue <= 6 ? 3 : safeBlue <= 12 ? 4 : 5;
  const bRows = Math.max(1, Math.ceil(safeBlue / bCols));
  const bR = safeBlue <= 6 ? 11 : safeBlue <= 12 ? 8.5 : 7;
  const bStepX = bCols === 3 ? 34 : bCols === 4 ? 25 : 20;
  const bStepY = bRows <= 2 ? 34 : 24;
  const bStartX = 16 + (112 - (bCols - 1) * bStepX) / 2;
  const bStartY = 18 + (84 - (bRows - 1) * bStepY) / 2;

  const rCols = safeRed <= 4 ? 2 : safeRed <= 9 ? 3 : 4;
  const rRows = Math.max(1, Math.ceil(safeRed / rCols));
  const rR = safeRed <= 4 ? 11 : safeRed <= 9 ? 8.5 : 7;
  const rStepX = rCols === 2 ? 42 : rCols === 3 ? 30 : 23;
  const rStepY = rRows <= 2 ? 34 : 24;
  const rStartX = 136 + (108 - (rCols - 1) * rStepX) / 2;
  const rStartY = 18 + (84 - (rRows - 1) * rStepY) / 2;

  const safeBackpacks = Math.max(1, Math.min(10, backpackCount));
  const bpCols = safeBackpacks <= 6 ? safeBackpacks : Math.ceil(safeBackpacks / 2);
  const bpRows = safeBackpacks <= 6 ? 1 : 2;
  const bpScale = bpRows === 1 ? 1 : 0.78;
  const bpStepX = bpRows === 1 ? Math.min(36, Math.floor(216 / bpCols)) : 38;
  const bpStartX = 130 - ((bpCols - 1) * bpStepX + 24 * bpScale) / 2;

  return (
    <svg viewBox="0 0 260 120" className="w-full h-32 rounded-xl bg-sky-950/60 border border-slate-700/80">
      <rect x={8} y={8} width={244} height={104} rx={12} fill="#0f172a" />
      {showBackpack ? (
        <g>
          {Array.from({ length: safeBackpacks }).map((_, i) => {
            const col = i % bpCols;
            const row = Math.floor(i / bpCols);
            const x = bpStartX + col * bpStepX;
            const y = bpRows === 1 ? 38 : 22 + row * 40;
            return (
              <g key={i} transform={`translate(${x}, ${y}) scale(${bpScale})`}>
                <rect x={0} y={8} width={24} height={28} rx={6} fill="#10b981" stroke="#6ee7b7" strokeWidth={1.5} />
                <path d="M 6 8 C 6 0, 18 0, 18 8" fill="none" stroke="#34d399" strokeWidth={2} />
                <rect x={4} y={20} width={16} height={10} rx={3} fill="#047857" />
              </g>
            );
          })}
        </g>
      ) : (
        <g>
          <rect x={16} y={18} width={112} height={84} rx={12} fill="#1e293b" stroke="#38bdf8" strokeOpacity={0.4} strokeWidth={1.5} />
          {Array.from({ length: safeBlue }).map((_, i) => {
            const cx = bStartX + (i % bCols) * bStepX;
            const cy = bStartY + Math.floor(i / bCols) * bStepY;
            const isCrossed = i >= safeBlue - crossedBlue;
            return (
              <g key={`b-${i}`}>
                <circle cx={cx} cy={cy} r={bR} fill="#0284c7" stroke="#bae6fd" strokeWidth={1.5} />
                <circle cx={cx - bR * 0.32} cy={cy - bR * 0.32} r={Math.max(2, bR * 0.25)} fill="#e0f2fe" opacity={0.7} />
                {isCrossed && (
                  <path
                    d={`M ${cx - bR * 0.8} ${cy - bR * 0.8} L ${cx + bR * 0.8} ${cy + bR * 0.8} M ${cx + bR * 0.8} ${cy - bR * 0.8} L ${cx - bR * 0.8} ${cy + bR * 0.8}`}
                    stroke="#fb7185"
                    strokeWidth={2.8}
                    strokeLinecap="round"
                  />
                )}
              </g>
            );
          })}
          {safeRed > 0 && (
            <g>
              <rect x={136} y={18} width={108} height={84} rx={12} fill="#1e293b" stroke="#fb7185" strokeOpacity={0.4} strokeWidth={1.5} />
              {Array.from({ length: safeRed }).map((_, i) => {
                const cx = rStartX + (i % rCols) * rStepX;
                const cy = rStartY + Math.floor(i / rCols) * rStepY;
                return (
                  <g key={`r-${i}`}>
                    <circle cx={cx} cy={cy} r={rR} fill="#e11d48" stroke="#fecdd3" strokeWidth={1.5} />
                    <circle cx={cx - rR * 0.32} cy={cy - rR * 0.32} r={Math.max(2, rR * 0.25)} fill="#ffe4e6" opacity={0.7} />
                  </g>
                );
              })}
            </g>
          )}
        </g>
      )}
    </svg>
  );
}

function renderShell(x: number, y: number, color = '#fde68a') {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path d="M 0 8 C -8 8, -10 -4, 0 -8 C 10 -4, 8 8, 0 8 Z" fill={color} stroke="#f59e0b" strokeWidth={1.2} />
      <line x1={0} y1={-7} x2={0} y2={7} stroke="#d97706" strokeWidth={1} />
    </g>
  );
}

function renderShellsComparison(
  nombre1: string,
  nombre2: string,
  n1Num: number,
  diffNum: number,
  mode: 'unknown_bigger' | 'smaller' | 'equal'
) {
  const n2Label =
    mode === 'unknown_bigger' ? '?' : mode === 'smaller' ? String(Math.max(1, n1Num - diffNum)) : String(n1Num);
  const polygonPoints =
    mode === 'unknown_bigger'
      ? '160,46 230,46 220,98 170,98'
      : mode === 'equal'
      ? '166,56 224,56 216,98 174,98'
      : '174,68 216,68 210,98 180,98';
  const shellsN2Count = mode === 'unknown_bigger' ? 8 : mode === 'equal' ? 6 : 4;

  return (
    <svg viewBox="0 0 260 120" className="w-full h-32 rounded-xl bg-slate-950 border border-slate-700/80">
      <rect x={0} y={88} width={260} height={32} fill="#78350f" opacity={0.35} />
      <g>
        <text x={65} y={18} textAnchor="middle" fill="#cbd5e1" fontSize={10} fontWeight="bold">
          {nombre1} ({n1Num})
        </text>
        <polygon points="36,56 94,56 86,98 44,98" fill="#0284c7" stroke="#7dd3fc" strokeWidth={1.5} />
        {Array.from({ length: 6 }).map((_, i) =>
          renderShell(44 + (i % 3) * 20, 48 - Math.floor(i / 3) * 14, '#fde68a')
        )}
        {mode === 'unknown_bigger' && (
          <g>
            <rect x={98} y={32} width={32} height={24} rx={6} fill="none" stroke="#34d399" strokeDasharray="3 2" strokeWidth={1.5} />
            <text x={114} y={48} textAnchor="middle" fill="#6ee7b7" fontSize={10} fontWeight="bold">
              +{diffNum}
            </text>
          </g>
        )}
      </g>
      <g>
        <text x={195} y={18} textAnchor="middle" fill="#fcd34d" fontSize={10} fontWeight="bold">
          {nombre2} ({n2Label})
        </text>
        <polygon points={polygonPoints} fill="#d97706" stroke="#fde68a" strokeWidth={1.5} />
        {Array.from({ length: shellsN2Count }).map((_, i) =>
          renderShell(175 + (i % 3) * 20, 40 - Math.floor(i / 3) * 12, '#fef08a')
        )}
      </g>
    </svg>
  );
}

function renderBusScene(
  mode: 'unknown_exit' | 'climbing_in' | 'five_crossed',
  locale: SupportedLocale,
  inicial: number
) {
  return (
    <svg viewBox="0 0 260 120" className="w-full h-32 rounded-xl bg-slate-950 border border-slate-700/80">
      <line x1={10} y1={102} x2={250} y2={102} stroke="#475569" strokeWidth={3} />
      <rect x={18} y={24} width={154} height={64} rx={12} fill="#eab308" stroke="#fef08a" strokeWidth={2} />
      <rect x={138} y={32} width={28} height={26} rx={4} fill="#bae6fd" />
      {[28, 56, 84, 110].map((wx, i) => (
        <g key={i}>
          <rect x={wx} y={32} width={22} height={20} rx={4} fill="#e0f2fe" />
          <circle cx={wx + 11} cy={43} r={6} fill="#fdba74" />
          <circle cx={wx + 9} cy={42} r={1} fill="#0f172a" />
          <circle cx={wx + 13} cy={42} r={1} fill="#0f172a" />
        </g>
      ))}
      <circle cx={52} cy={90} r={12} fill="#1e293b" stroke="#94a3b8" strokeWidth={3} />
      <circle cx={140} cy={90} r={12} fill="#1e293b" stroke="#94a3b8" strokeWidth={3} />
      <text x={78} y={76} textAnchor="middle" fill="#422006" fontSize={10.5} fontWeight="bold">
        {l(
          {
            es: `${inicial} niños dentro`,
            eu: `${inicial} haur barruan`,
            ca: `${inicial} nens dins`,
            gl: `${inicial} nenos dentro`,
          },
          locale
        )}
      </text>

      {mode === 'unknown_exit' && (
        <g>
          <path d="M 178 60 L 222 60" stroke="#fb7185" strokeWidth={3} strokeLinecap="round" />
          <polygon points="228,60 218,54 218,66" fill="#fb7185" />
          <circle cx={210} cy={36} r={14} fill="#881337" stroke="#fda4af" strokeWidth={2} />
          <text x={210} y={41} textAnchor="middle" fill="#ffffff" fontSize={14} fontWeight="bold">
            ?
          </text>
          <text x={212} y={82} textAnchor="middle" fill="#fda4af" fontSize={9.5} fontWeight="bold">
            {l({ es: 'Bajan algunos', eu: 'Batzuk jaisten dira', ca: 'Baixen alguns', gl: 'Baixan algúns' }, locale)}
          </text>
        </g>
      )}
      {mode === 'climbing_in' && (
        <g>
          <path d="M 228 60 L 184 60" stroke="#34d399" strokeWidth={3} strokeLinecap="round" />
          <polygon points="178,60 188,54 188,66" fill="#34d399" />
          <circle cx={206} cy={38} r={8} fill="#fdba74" />
          <circle cx={226} cy={38} r={8} fill="#fdba74" />
          <text x={214} y={82} textAnchor="middle" fill="#6ee7b7" fontSize={9.5} fontWeight="bold">
            {l({ es: 'Suben 2 más', eu: '2 gehiago igotzen', ca: 'Pugen 2 més', gl: 'Suben 2 máis' }, locale)}
          </text>
        </g>
      )}
      {mode === 'five_crossed' && (
        <g>
          <path d="M 178 60 L 222 60" stroke="#fbbf24" strokeWidth={3} strokeLinecap="round" />
          <polygon points="228,60 218,54 218,66" fill="#fbbf24" />
          {[188, 202, 216, 230, 244].map((cx, i) => (
            <circle key={i} cx={cx} cy={38} r={5.5} fill="#fdba74" />
          ))}
          <text x={214} y={82} textAnchor="middle" fill="#fde68a" fontSize={9.5} fontWeight="bold">
            {l({ es: 'Bajan 5 exactos', eu: '5 zehatz jaisten', ca: 'Baixen 5 exactes', gl: 'Baixan 5 exactos' }, locale)}
          </text>
        </g>
      )}
    </svg>
  );
}

function renderApplesBasket(
  mode: 'total_green_rest_red' | 'total_green_plus_red' | 'green_and_red',
  locale: SupportedLocale,
  total: number,
  green: number,
  d2Red: number
) {
  const greenVisual = Math.max(2, Math.min(10, green));
  const d2GreenVisual = Math.max(2, Math.min(8, green));
  const d2RedVisual = Math.max(2, Math.min(8, d2Red));

  return (
    <svg viewBox="0 0 260 120" className="w-full h-32 rounded-xl bg-slate-950 border border-slate-700/80">
      <path d="M 38 64 L 222 64 L 204 106 L 56 106 Z" fill="#92400e" stroke="#f59e0b" strokeWidth={2} />
      <line x1={48} y1={85} x2={212} y2={85} stroke="#b45309" strokeWidth={2} />
      {mode === 'total_green_rest_red' && (
        <g>
          {Array.from({ length: greenVisual }).map((_, i) => (
            <circle
              key={`g-${i}`}
              cx={54 + (i % 5) * 16}
              cy={54 - Math.floor(i / 5) * 15}
              r={6.8}
              fill="#22c55e"
              stroke="#bbf7d0"
              strokeWidth={1.2}
            />
          ))}
          {Array.from({ length: 6 }).map((_, i) => (
            <circle
              key={`r-${i}`}
              cx={148 + (i % 3) * 18}
              cy={54 - Math.floor(i / 3) * 15}
              r={6.8}
              fill="#ef4444"
              stroke="#fecaca"
              strokeWidth={1.2}
            />
          ))}
          <rect x={144} y={12} width={58} height={20} rx={6} fill="#7f1d1d" stroke="#fca5a5" strokeWidth={1.2} />
          <text x={173} y={26} textAnchor="middle" fill="#ffffff" fontSize={10} fontWeight="bold">
            {l({ es: '? rojas', eu: '? gorri', ca: '? vermelles', gl: '? vermellas' }, locale)}
          </text>
          <text x={130} y={100} textAnchor="middle" fill="#fef3c7" fontSize={10} fontWeight="bold">
            {l(
              {
                es: `Total: ${total}`,
                eu: `Guztira: ${total}`,
                ca: `Total: ${total}`,
                gl: `Total: ${total}`,
              },
              locale
            )}
          </text>
        </g>
      )}
      {mode === 'total_green_plus_red' && (
        <g>
          {Array.from({ length: 10 }).map((_, i) => (
            <circle key={`g-${i}`} cx={58 + (i % 5) * 18} cy={54 - Math.floor(i / 5) * 16} r={7} fill="#22c55e" />
          ))}
          <text x={96} y={22} textAnchor="middle" fill="#86efac" fontSize={9.5} fontWeight="bold">
            {l(
              {
                es: `${total} verdes dentro`,
                eu: `${total} berde barruan`,
                ca: `${total} verdes dins`,
                gl: `${total} verdes dentro`,
              },
              locale
            )}
          </text>
          {Array.from({ length: Math.min(6, green) }).map((_, i) => (
            <circle key={`r-${i}`} cx={166 + (i % 3) * 18} cy={54 - Math.floor(i / 3) * 16} r={7} fill="#ef4444" />
          ))}
          <text x={194} y={22} textAnchor="middle" fill="#fca5a5" fontSize={9.5} fontWeight="bold">
            {l(
              {
                es: `+ ${green} rojas fuera`,
                eu: `+ ${green} gorri kanpoan`,
                ca: `+ ${green} vermelles fora`,
                gl: `+ ${green} vermellas fóra`,
              },
              locale
            )}
          </text>
        </g>
      )}
      {mode === 'green_and_red' && (
        <g>
          {Array.from({ length: d2GreenVisual }).map((_, i) => (
            <circle key={`g-${i}`} cx={56 + (i % 4) * 17} cy={54 - Math.floor(i / 4) * 15} r={6.5} fill="#22c55e" />
          ))}
          {Array.from({ length: d2RedVisual }).map((_, i) => (
            <circle key={`r-${i}`} cx={142 + (i % 4) * 17} cy={54 - Math.floor(i / 4) * 15} r={6.5} fill="#ef4444" />
          ))}
          <text x={130} y={100} textAnchor="middle" fill="#fef3c7" fontSize={9.5} fontWeight="bold">
            {l(
              {
                es: `${green} verdes y ${d2Red} rojas`,
                eu: `${green} berde eta ${d2Red} gorri`,
                ca: `${green} verdes i ${d2Red} vermelles`,
                gl: `${green} verdes e ${d2Red} vermellas`,
              },
              locale
            )}
          </text>
        </g>
      )}
    </svg>
  );
}

function renderBookshelf(
  mode: 'take' | 'add' | 'glasses',
  locale: SupportedLocale,
  inicial: number,
  prestados: number
) {
  return (
    <svg viewBox="0 0 260 120" className="w-full h-32 rounded-xl bg-slate-950 border border-slate-700/80">
      {mode === 'glasses' ? (
        <g transform="translate(50, 35)">
          {[0, 65, 130].map((dx) => (
            <g key={dx} transform={`translate(${dx}, 0)`}>
              <circle cx={14} cy={22} r={12} fill="none" stroke="#38bdf8" strokeWidth={3} />
              <circle cx={44} cy={22} r={12} fill="none" stroke="#38bdf8" strokeWidth={3} />
              <line x1={26} y1={22} x2={32} y2={22} stroke="#38bdf8" strokeWidth={3} />
            </g>
          ))}
          <text x={80} y={64} textAnchor="middle" fill="#7dd3fc" fontSize={10} fontWeight="bold">
            {l({ es: 'Gafas azules', eu: 'Betaurreko urdinak', ca: 'Ulleres blaves', gl: 'Lentes azuis' }, locale)}
          </text>
        </g>
      ) : (
        <g>
          <rect x={18} y={20} width={118} height={82} rx={6} fill="#78350f" stroke="#d97706" strokeWidth={2} />
          <line x1={22} y1={60} x2={132} y2={60} stroke="#b45309" strokeWidth={3} />
          {[28, 40, 52, 64, 76, 88, 100, 112].map((bx, i) => (
            <rect
              key={i}
              x={bx}
              y={30}
              width={9}
              height={28}
              rx={2}
              fill={['#38bdf8', '#fb7185', '#34d399', '#fbbf24'][i % 4]}
            />
          ))}
          {[28, 40, 52, 64, 76, 88].map((bx, i) => (
            <rect
              key={`b2-${i}`}
              x={bx}
              y={68}
              width={9}
              height={28}
              rx={2}
              fill={['#a78bfa', '#34d399', '#38bdf8', '#f472b6'][i % 4]}
            />
          ))}
          <text x={77} y={113} textAnchor="middle" fill="#fde68a" fontSize={9.5} fontWeight="bold">
            {inicial}
          </text>

          {mode === 'take' ? (
            <g>
              <path d="M 144 58 L 188 58" stroke="#fb7185" strokeWidth={3} strokeLinecap="round" />
              <polygon points="194,58 184,52 184,64" fill="#fb7185" />
              <rect x={198} y={32} width={48} height={52} rx={8} fill="#881337" stroke="#fda4af" strokeWidth={1.5} />
              <text x={222} y={54} textAnchor="middle" fill="#ffffff" fontSize={10} fontWeight="bold">
                {prestados}
              </text>
              <text x={222} y={70} textAnchor="middle" fill="#fecdd3" fontSize={8.5}>
                {l({ es: 'prestados', eu: 'mailegatuak', ca: 'prestats', gl: 'prestados' }, locale)}
              </text>
            </g>
          ) : (
            <g>
              <path d="M 192 58 L 146 58" stroke="#34d399" strokeWidth={3} strokeLinecap="round" />
              <polygon points="140,58 150,52 150,64" fill="#34d399" />
              <rect x={198} y={32} width={48} height={52} rx={8} fill="#065f46" stroke="#6ee7b7" strokeWidth={1.5} />
              <text x={222} y={54} textAnchor="middle" fill="#ffffff" fontSize={10} fontWeight="bold">
                +{prestados}
              </text>
              <text x={222} y={70} textAnchor="middle" fill="#a7f3d0" fontSize={8.5}>
                {l({ es: 'añadidos', eu: 'gehituak', ca: 'afegits', gl: 'engadidos' }, locale)}
              </text>
            </g>
          )}
        </g>
      )}
    </svg>
  );
}

function renderCookieBoxes(boxes: number, cookiesPerBox: number, modeTwoSingleBoxes = false) {
  if (modeTwoSingleBoxes) {
    const leftCount = Math.max(1, Math.min(12, boxes));
    const rightCount = Math.max(1, Math.min(12, cookiesPerBox));
    const drawTrayCookies = (startX: number, count: number) => {
      const cCols = count <= 4 ? 2 : count <= 9 ? 3 : 4;
      const cRows = Math.ceil(count / cCols);
      const stepX = cCols === 2 ? 28 : cCols === 3 ? 22 : 18;
      const stepY = cRows <= 2 ? 24 : 18;
      const r = cCols <= 3 && cRows <= 2 ? 7 : 5.5;
      const gx0 = startX + (92 - (cCols - 1) * stepX) / 2;
      const gy0 = 24 + (72 - (cRows - 1) * stepY) / 2;
      return Array.from({ length: count }).map((_, i) => (
        <circle
          key={i}
          cx={gx0 + (i % cCols) * stepX}
          cy={gy0 + Math.floor(i / cCols) * stepY}
          r={r}
          fill="#d97706"
          stroke="#fde68a"
        />
      ));
    };

    return (
      <svg viewBox="0 0 260 120" className="w-full h-32 rounded-xl bg-slate-950 border border-slate-700/80">
        <g>
          <rect x={28} y={24} width={92} height={72} rx={10} fill="#78350f" stroke="#fbbf24" strokeWidth={2} />
          {drawTrayCookies(28, leftCount)}
          <text x={74} y={110} textAnchor="middle" fill="#fde68a" fontSize={9.5} fontWeight="bold">
            1 × {boxes}
          </text>
          <rect x={140} y={24} width={92} height={72} rx={10} fill="#78350f" stroke="#38bdf8" strokeWidth={2} />
          {drawTrayCookies(140, rightCount)}
          <text x={186} y={110} textAnchor="middle" fill="#7dd3fc" fontSize={9.5} fontWeight="bold">
            1 × {cookiesPerBox}
          </text>
        </g>
      </svg>
    );
  }

  const safeBoxes = Math.max(2, Math.min(12, boxes));
  const safeCookies = Math.max(1, Math.min(12, cookiesPerBox));
  const bCols = safeBoxes <= 4 ? 2 : safeBoxes <= 6 ? 3 : safeBoxes <= 8 ? 4 : safeBoxes === 9 ? 3 : 4;
  const bRows = Math.ceil(safeBoxes / bCols);
  const gapX = bCols <= 3 ? 8 : 6;
  const gapY = bRows <= 2 ? 8 : 5;
  const boxW = Math.floor((236 - (bCols - 1) * gapX) / bCols);
  const boxH = Math.floor((100 - (bRows - 1) * gapY) / bRows);
  const startY = Math.round((120 - (bRows * boxH + (bRows - 1) * gapY)) / 2);

  const cCols =
    safeCookies <= 2 ? safeCookies : safeCookies <= 4 ? 2 : safeCookies <= 6 ? 3 : safeCookies <= 8 ? 4 : 5;
  const cRows = Math.ceil(safeCookies / cCols);
  const maxRByW = (boxW - 10) / (cCols * 2.4);
  const maxRByH = (boxH - 8) / (cRows * 2.4);
  const cR = Math.max(2.6, Math.min(5.5, maxRByW, maxRByH));
  const cStepX = (boxW - 10) / Math.max(1, cCols);
  const cStepY = (boxH - 8) / Math.max(1, cRows);

  return (
    <svg viewBox="0 0 260 120" className="w-full h-32 rounded-xl bg-slate-950 border border-slate-700/80">
      <g>
        {Array.from({ length: safeBoxes }).map((_, bIdx) => {
          const row = Math.floor(bIdx / bCols);
          const col = bIdx % bCols;
          const itemsInRow = row === bRows - 1 ? safeBoxes - row * bCols : bCols;
          const rowW = itemsInRow * boxW + (itemsInRow - 1) * gapX;
          const rowX0 = (260 - rowW) / 2;
          const bx = rowX0 + col * (boxW + gapX);
          const by = startY + row * (boxH + gapY);

          return (
            <g key={bIdx}>
              <rect x={bx} y={by} width={boxW} height={boxH} rx={7} fill="#78350f" stroke="#f59e0b" strokeWidth={1.5} />
              {Array.from({ length: safeCookies }).map((__, cIdx) => {
                const cRow = Math.floor(cIdx / cCols);
                const cCol = cIdx % cCols;
                const cItemsInRow = cRow === cRows - 1 ? safeCookies - cRow * cCols : cCols;
                const cx0 = bx + (boxW - (cItemsInRow - 1) * cStepX) / 2;
                const cy0 = by + (boxH - (cRows - 1) * cStepY) / 2;
                return (
                  <circle
                    key={cIdx}
                    cx={cx0 + cCol * cStepX}
                    cy={cy0 + cRow * cStepY}
                    r={cR}
                    fill="#fbbf24"
                    stroke="#451a03"
                    strokeWidth={0.9}
                  />
                );
              })}
            </g>
          );
        })}
      </g>
    </svg>
  );
}

function renderStampsComparison(
  mode: 'more' | 'less' | 'equal',
  nombre1: string,
  nombre2: string,
  a: number,
  diff: number
) {
  return (
    <svg viewBox="0 0 260 120" className="w-full h-32 rounded-xl bg-slate-950 border border-slate-700/80">
      <rect x={22} y={32} width={88} height={68} rx={8} fill="#1e293b" stroke="#38bdf8" strokeWidth={2} />
      <text x={66} y={24} textAnchor="middle" fill="#7dd3fc" fontSize={10} fontWeight="bold">
        {nombre1}: {a}
      </text>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect
          key={i}
          x={32 + (i % 3) * 24}
          y={42 + Math.floor(i / 3) * 24}
          width={18}
          height={18}
          rx={2}
          fill="#0284c7"
          stroke="#bae6fd"
          strokeDasharray="2 1"
        />
      ))}

      {mode === 'more' && (
        <g>
          <rect x={136} y={18} width={104} height={82} rx={8} fill="#312e81" stroke="#fbbf24" strokeWidth={2} />
          <text x={188} y={13} textAnchor="middle" fill="#fde68a" fontSize={10} fontWeight="bold">
            {nombre2}: {a} + {diff}
          </text>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <rect
              key={i}
              x={146 + (i % 4) * 21}
              y={28 + Math.floor(i / 4) * 22}
              width={16}
              height={16}
              rx={2}
              fill="#eab308"
              stroke="#fef08a"
              strokeDasharray="2 1"
            />
          ))}
        </g>
      )}
      {mode === 'less' && (
        <g>
          <rect x={150} y={50} width={78} height={50} rx={8} fill="#881337" stroke="#fda4af" strokeWidth={2} />
          <text x={189} y={42} textAnchor="middle" fill="#fda4af" fontSize={10} fontWeight="bold">
            {nombre2}: {a} - {diff}
          </text>
          {[0, 1, 2].map((i) => (
            <rect key={i} x={160 + i * 22} y={64} width={16} height={16} rx={2} fill="#e11d48" />
          ))}
        </g>
      )}
      {mode === 'equal' && (
        <g>
          <rect x={146} y={32} width={88} height={68} rx={8} fill="#1e293b" stroke="#94a3b8" strokeWidth={2} />
          <text x={190} y={24} textAnchor="middle" fill="#cbd5e1" fontSize={10} fontWeight="bold">
            {nombre2}: {a}
          </text>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect
              key={i}
              x={156 + (i % 3) * 24}
              y={42 + Math.floor(i / 3) * 24}
              width={18}
              height={18}
              rx={2}
              fill="#64748b"
            />
          ))}
        </g>
      )}
    </svg>
  );
}

function renderEnvelopesShare(
  mode: 'share' | 'multiply' | 'one_gets_all',
  total: number,
  grupos: number
) {
  const safeG = Math.max(2, Math.min(10, grupos));
  const gap = safeG <= 6 ? 8 : 5;
  const envW = Math.min(34, Math.floor((232 - (safeG - 1) * gap) / safeG));
  const rowW = safeG * envW + (safeG - 1) * gap;
  const startX = (260 - rowW) / 2;

  const emptyCount = Math.max(1, Math.min(6, safeG - 1));
  const emptyStep = Math.min(28, Math.floor(146 / emptyCount));
  const emptyW = Math.min(22, emptyStep - 5);

  return (
    <svg viewBox="0 0 260 120" className="w-full h-32 rounded-xl bg-slate-950 border border-slate-700/80">
      {mode === 'share' && (
        <g>
          <rect x={85} y={10} width={90} height={24} rx={8} fill="#312e81" stroke="#818cf8" />
          <text x={130} y={26} textAnchor="middle" fill="#e0e7ff" fontSize={10} fontWeight="bold">
            {total}
          </text>
          {Array.from({ length: safeG }).map((_, i) => {
            const x = startX + i * (envW + gap);
            return (
              <g key={i}>
                <line x1={130} y1={34} x2={x + envW / 2} y2={58} stroke="#38bdf8" strokeWidth={1.2} />
                <rect x={x} y={58} width={envW} height={42} rx={5} fill="#065f46" stroke="#34d399" strokeWidth={1.5} />
                <text x={x + envW / 2} y={84} textAnchor="middle" fill="#ffffff" fontSize={envW >= 24 ? 12 : 10} fontWeight="bold">
                  ?
                </text>
              </g>
            );
          })}
        </g>
      )}
      {mode === 'multiply' && (
        <g>
          {Array.from({ length: safeG }).map((_, i) => {
            const x = startX + i * (envW + gap);
            return (
              <g key={i}>
                <rect x={x} y={16} width={envW} height={36} rx={5} fill="#78350f" stroke="#fbbf24" />
                <text x={x + envW / 2} y={38} textAnchor="middle" fill="#fef08a" fontSize={envW >= 26 ? 9.5 : 8} fontWeight="bold">
                  {total}
                </text>
                <line x1={x + envW / 2} y1={52} x2={130} y2={76} stroke="#fbbf24" strokeWidth={1.2} />
              </g>
            );
          })}
          <rect x={55} y={76} width={150} height={30} rx={8} fill="#7c2d12" stroke="#fdba74" />
          <text x={130} y={95} textAnchor="middle" fill="#ffffff" fontSize={10} fontWeight="bold">
            {grupos} × {total}
          </text>
        </g>
      )}
      {mode === 'one_gets_all' && (
        <g>
          <rect x={22} y={24} width={64} height={70} rx={8} fill="#0284c7" stroke="#bae6fd" />
          <text x={54} y={62} textAnchor="middle" fill="#ffffff" fontSize={13} fontWeight="bold">
            {total}
          </text>
          {Array.from({ length: emptyCount }).map((_, i) => (
            <rect key={i} x={102 + i * emptyStep} y={50} width={emptyW} height={36} rx={4} fill="#1e293b" stroke="#475569" />
          ))}
          <text x={170} y={38} textAnchor="middle" fill="#94a3b8" fontSize={9.5} fontWeight="bold">
            1 → {total}
          </text>
        </g>
      )}
    </svg>
  );
}

function renderMountainTrail(
  mode: 'missing_refuge' | 'already_arrived' | 'opposite',
  locale: SupportedLocale,
  dist: number
) {
  const distFmt = formatNumberLocale(dist, locale);
  return (
    <svg viewBox="0 0 260 120" className="w-full h-32 rounded-xl bg-slate-950 border border-slate-700/80">
      <polygon points="150,95 205,22 255,95" fill="#1e293b" stroke="#475569" />
      <path d="M 16 95 Q 90 85 150 95 L 224 55" fill="none" stroke="#d97706" strokeWidth={4} strokeDasharray="6 3" />
      <rect x={210} y={34} width={28} height={22} fill="#92400e" stroke="#fde68a" />
      <polygon points="206,34 224,20 242,34" fill="#ef4444" />
      {mode === 'missing_refuge' && (
        <g>
          <circle cx={108} cy={80} r={8} fill="#38bdf8" />
          <text x={66} y={70} textAnchor="middle" fill="#7dd3fc" fontSize={9.5} fontWeight="bold">
            {distFmt} m
          </text>
          <text x={182} y={76} textAnchor="middle" fill="#fda4af" fontSize={10} fontWeight="bold">
            ? m
          </text>
        </g>
      )}
      {mode === 'already_arrived' && (
        <g>
          <circle cx={202} cy={46} r={8} fill="#34d399" />
          <text x={125} y={66} textAnchor="middle" fill="#6ee7b7" fontSize={9.5} fontWeight="bold">
            {distFmt} m ✓
          </text>
        </g>
      )}
      {mode === 'opposite' && (
        <g>
          <circle cx={60} cy={82} r={8} fill="#fbbf24" />
          <circle cx={150} cy={82} r={8} fill="#fb7185" />
          <text x={105} y={62} textAnchor="middle" fill="#fde68a" fontSize={9.5} fontWeight="bold">
            ← / →
          </text>
        </g>
      )}
    </svg>
  );
}

function renderCargoShips(
  mode: 'norte_bigger' | 'sur_bigger' | 'same',
  locale: SupportedLocale,
  norteVal: number,
  diff: number
) {
  const norte = l({ es: 'Norte', eu: 'Iparra', ca: 'Nord', gl: 'Norte' }, locale);
  const sur = l({ es: 'Sur', eu: 'Hegoa', ca: 'Sud', gl: 'Sur' }, locale);
  return (
    <svg viewBox="0 0 260 120" className="w-full h-32 rounded-xl bg-slate-950 border border-slate-700/80">
      <rect x={0} y={90} width={260} height={30} fill="#0c4a6e" />
      <polygon points="18,76 112,76 100,98 30,98" fill="#0284c7" stroke="#bae6fd" strokeWidth={1.5} />
      <text x={65} y={112} textAnchor="middle" fill="#7dd3fc" fontSize={9.5} fontWeight="bold">
        {norte}: {norteVal}
      </text>
      <rect x={38} y={28} width={54} height={46} rx={4} fill="#d97706" stroke="#fde68a" strokeWidth={1.5} />

      <polygon points="148,76 242,76 230,98 160,98" fill="#0f766e" stroke="#99f6e4" strokeWidth={1.5} />
      {mode === 'norte_bigger' && (
        <g>
          <rect x={168} y={48} width={54} height={26} rx={4} fill="#059669" stroke="#a7f3d0" strokeWidth={1.5} />
          <text x={195} y={112} textAnchor="middle" fill="#6ee7b7" fontSize={9.5} fontWeight="bold">
            {sur}: ? (-{diff})
          </text>
        </g>
      )}
      {mode === 'sur_bigger' && (
        <g>
          <rect x={168} y={14} width={54} height={60} rx={4} fill="#e11d48" stroke="#fecdd3" strokeWidth={1.5} />
          <text x={195} y={112} textAnchor="middle" fill="#fda4af" fontSize={9.5} fontWeight="bold">
            {sur}: {norteVal} + {diff}
          </text>
        </g>
      )}
      {mode === 'same' && (
        <g>
          <rect x={168} y={28} width={54} height={46} rx={4} fill="#64748b" stroke="#cbd5e1" strokeWidth={1.5} />
          <text x={195} y={112} textAnchor="middle" fill="#cbd5e1" fontSize={9.5} fontWeight="bold">
            {sur}: {norteVal}
          </text>
        </g>
      )}
    </svg>
  );
}

function getScenesCatalog(
  locale: SupportedLocale,
  params?: ProblemDrawingParams
): Record<ProblemDrawingSceneId, SceneDefinition> {
  // g1_canicas
  const canicasA = params?.a ?? 6;
  const canicasB = params?.b ?? 4;
  const canicasCross = Math.min(Math.max(1, canicasA - 1), Math.max(2, Math.floor(canicasB / 2)));

  // g1_conchas
  const conchasA = params?.a ?? 12;
  const conchasDiff = params?.diff ?? 4;
  const conchasN1 = params?.nombre1 ?? 'Marta';
  const conchasN2 = params?.nombre2 ?? 'Hugo';

  // g1_autobus
  const busInicial = params?.inicial ?? 15;

  // g1_manzanas
  const manzTotal = params?.total ?? 18;
  const manzVerdes = params?.a ?? 7;
  const manzD2Red = manzVerdes * 2 === manzTotal ? Math.max(2, manzVerdes - 2) : manzVerdes;
  const manzD2Sum = manzVerdes + manzD2Red;

  // g2_libros
  const librosIni = params?.inicial ?? 45;
  const librosPrest = params?.a ?? 18;

  // g2_galletas
  const galCajas = params?.cajas ?? 6;
  const galPorCaja = params?.porCaja ?? 5;
  const galD2Cajas = galCajas > 4 ? galCajas - 1 : galCajas + 1;
  const galD2PorCaja = galPorCaja > 3 ? galPorCaja - 1 : galPorCaja + 1;

  // g2_sellos
  const sellosA = params?.a ?? 34;
  const sellosDiff = params?.diff ?? 12;
  const sellosN1 = params?.nombre1 ?? 'Pablo';
  const sellosN2 = params?.nombre2 ?? 'Clara';

  // g3_cromos
  const cromosTotal = params?.total ?? 48;
  const cromosGrupos = params?.grupos ?? 6;

  // g3_sendero
  const senderoDist = params?.a ?? 1450;
  const senderoDistFmt = formatNumberLocale(senderoDist, locale);

  // g3_barcos
  const barcosNorte = params?.a ?? 325;
  const barcosDiff = params?.diff ?? 85;

  return {
    g1_canicas: {
      pregunta: l(
        {
          es: 'Señala el dibujo que muestra correctamente la situación del problema:',
          eu: 'Aukeratu problemaren egoera ondoen erakusten duen marrazkia:',
          ca: 'Assenyala el dibuix que mostra correctament la situació del problema:',
          gl: 'Sinala o debuxo que mostra correctamente a situación do problema:',
        },
        locale
      ),
      correctaIndex: 0,
      opciones: [
        {
          id: 'ok',
          tituloCorto: l(
            {
              es: `${canicasA} canicas azules y ${canicasB} rojas juntas`,
              eu: `${canicasA} kanika urdin eta ${canicasB} gorri elkarrekin`,
              ca: `${canicasA} bales blaves i ${canicasB} vermelles juntes`,
              gl: `${canicasA} canicas azuis e ${canicasB} vermellas xuntas`,
            },
            locale
          ),
          renderSvg: () => renderMarbles(canicasA, canicasB),
        },
        {
          id: 'd1',
          tituloCorto: l(
            {
              es: `${canicasA} canicas azules quitando ${canicasCross}`,
              eu: `${canicasA} kanika urdin, ${canicasCross} kenduta`,
              ca: `${canicasA} bales blaves traient-ne ${canicasCross}`,
              gl: `${canicasA} canicas azuis quitando ${canicasCross}`,
            },
            locale
          ),
          motivoError: l(
            {
              es: 'El problema junta canicas azules y rojas, no quita ni tacha canicas.',
              eu: 'Problemak kanika urdinak eta gorriak elkartzen ditu, ez du batere kentzen.',
              ca: 'El problema ajunta bales blaves i vermelles, no en treu ni en ratlla cap.',
              gl: 'O problema xunta canicas azuis e vermellas, non quita nin risca ningunha.',
            },
            locale
          ),
          renderSvg: () => renderMarbles(canicasA, 0, canicasCross),
        },
        {
          id: 'd2',
          tituloCorto: l(
            {
              es: `${canicasA} mochilas verdes`,
              eu: `${canicasA} motxila berde`,
              ca: `${canicasA} motxilles verdes`,
              gl: `${canicasA} mochilas verdes`,
            },
            locale
          ),
          motivoError: l(
            {
              es: 'El color de la mochila es un dato intruso; contamos canicas, no mochilas.',
              eu: 'Motxilaren kolorea datu intrusoa da; kanikak zenbatzen ditugu, ez motxilak.',
              ca: 'El color de la motxilla és una dada intrusa; comptem bales, no motxilles.',
              gl: 'A cor da mochila é un dato intruso; contamos canicas, non mochilas.',
            },
            locale
          ),
          renderSvg: () => renderMarbles(0, 0, 0, true, canicasA),
        },
      ],
    },
    g1_conchas: {
      pregunta: l(
        {
          es: 'Señala el dibujo que representa bien cuántas conchas tiene cada uno:',
          eu: 'Aukeratu bakoitzak zenbat maskor dituen ondoen adierazten duen marrazkia:',
          ca: 'Assenyala el dibuix que representa bé quantes petxines té cadascú:',
          gl: 'Sinala o debuxo que representa ben cantas cunchas ten cada un:',
        },
        locale
      ),
      correctaIndex: 0,
      opciones: [
        {
          id: 'ok',
          tituloCorto: l(
            {
              es: `${conchasN1} (${conchasA}) y +${conchasDiff} para igualar a ${conchasN2} (más grande)`,
              eu: `${conchasN1} (${conchasA}) eta +${conchasDiff} ${conchasN2} berdintzeko (handiagoa)`,
              ca: `${conchasN1} (${conchasA}) i +${conchasDiff} per igualar ${conchasN2} (més gran)`,
              gl: `${conchasN1} (${conchasA}) e +${conchasDiff} para igualar a ${conchasN2} (máis grande)`,
            },
            locale
          ),
          renderSvg: () =>
            renderShellsComparison(conchasN1, conchasN2, conchasA, conchasDiff, 'unknown_bigger'),
        },
        {
          id: 'd1',
          tituloCorto: l(
            {
              es: `${conchasN1} (${conchasA}) y ${conchasN2} con un cubo más pequeño`,
              eu: `${conchasN1} (${conchasA}) eta ${conchasN2} ontzi txikiago batekin`,
              ca: `${conchasN1} (${conchasA}) i ${conchasN2} amb un cubell més petit`,
              gl: `${conchasN1} (${conchasA}) e ${conchasN2} cun caldeiro máis pequeno`,
            },
            locale
          ),
          motivoError: l(
            {
              es: `Si ${conchasN1} necesita ${conchasDiff} más para igualar a ${conchasN2}, entonces ${conchasN2} tiene MÁS conchas, no menos.`,
              eu: `${conchasN1}-(e)k ${conchasDiff} gehiago behar baditu ${conchasN2} berdintzeko, ${conchasN2}-(e)k GEHIAGO ditu, ez gutxiago.`,
              ca: `Si ${conchasN1} en necessita ${conchasDiff} més per igualar ${conchasN2}, vol dir que ${conchasN2} en té MÉS, no menys.`,
              gl: `Se ${conchasN1} precisa ${conchasDiff} máis para igualar a ${conchasN2}, entón ${conchasN2} ten MÁIS cunchas, non menos.`,
            },
            locale
          ),
          renderSvg: () =>
            renderShellsComparison(conchasN1, conchasN2, conchasA, conchasDiff, 'smaller'),
        },
        {
          id: 'd2',
          tituloCorto: l(
            {
              es: `${conchasN1} y ${conchasN2} con la misma cantidad`,
              eu: `${conchasN1} eta ${conchasN2} kopuru berdinarekin`,
              ca: `${conchasN1} i ${conchasN2} amb la mateixa quantitat`,
              gl: `${conchasN1} e ${conchasN2} coa mesma cantidade`,
            },
            locale
          ),
          motivoError: l(
            {
              es: `Tienen cantidades distintas: les separan ${conchasDiff} conchas de diferencia.`,
              eu: `Kopuru desberdinak dituzte: ${conchasDiff} maskorreko aldea dute.`,
              ca: `Tenen quantitats diferents: els separen ${conchasDiff} petxines de diferència.`,
              gl: `Teñen cantidades distintas: sepáranos ${conchasDiff} cunchas de diferenza.`,
            },
            locale
          ),
          renderSvg: () =>
            renderShellsComparison(conchasN1, conchasN2, conchasA, conchasDiff, 'equal'),
        },
      ],
    },
    g1_autobus: {
      pregunta: l(
        {
          es: 'Señala la imagen que ilustra lo que pasa en el autobús:',
          eu: 'Aukeratu autobusean gertatzen dena adierazten duen irudia:',
          ca: 'Assenyala la imatge que il·lustra el que passa a l’autobús:',
          gl: 'Sinala a imaxe que ilustra o que pasa no autobús:',
        },
        locale
      ),
      correctaIndex: 0,
      opciones: [
        {
          id: 'ok',
          tituloCorto: l(
            {
              es: `${busInicial} niños dentro y bajan ? niños (dato desconocido)`,
              eu: `${busInicial} haur barruan eta ? haur jaisten dira (datu ezezaguna)`,
              ca: `${busInicial} nens dins i en baixen ? (dada desconeguda)`,
              gl: `${busInicial} nenos dentro e baixan ? nenos (dato descoñecido)`,
            },
            locale
          ),
          renderSvg: () => renderBusScene('unknown_exit', locale, busInicial),
        },
        {
          id: 'd1',
          tituloCorto: l(
            {
              es: `${busInicial} niños dentro y suben 2 niños más`,
              eu: `${busInicial} haur barruan eta beste 2 igotzen dira`,
              ca: `${busInicial} nens dins i pugen 2 nens més`,
              gl: `${busInicial} nenos dentro e suben 2 nenos máis`,
            },
            locale
          ),
          motivoError: l(
            {
              es: 'El enunciado dice que bajaron algunos niños, no que subieron 2.',
              eu: 'Enuntziatuak haur batzuk jaitsi zirela dio, ez 2 igo zirela.',
              ca: 'L’enunciat diu que van baixar alguns nens, no que en pugessin 2.',
              gl: 'O enunciado di que baixaron algúns nenos, non que subisen 2.',
            },
            locale
          ),
          renderSvg: () => renderBusScene('climbing_in', locale, busInicial),
        },
        {
          id: 'd2',
          tituloCorto: l(
            {
              es: `${busInicial} niños y bajan exactamente 5 niños`,
              eu: `${busInicial} haur eta zehazki 5 jaisten dira`,
              ca: `${busInicial} nens i en baixen exactament 5`,
              gl: `${busInicial} nenos e baixan exactamente 5 nenos`,
            },
            locale
          ),
          motivoError: l(
            {
              es: 'El problema no dice que bajaran 5 niños; ¡ese dato no está escrito!',
              eu: 'Problemak ez du esaten 5 haur jaitsi zirenik; datu hori ez dago idatzita!',
              ca: 'El problema no diu que baixessin 5 nens; aquesta dada no hi és!',
              gl: 'O problema non di que baixasen 5 nenos; ese dato non está escrito!',
            },
            locale
          ),
          renderSvg: () => renderBusScene('five_crossed', locale, busInicial),
        },
      ],
    },
    g1_manzanas: {
      pregunta: l(
        {
          es: 'Señala el dibujo que representa las manzanas de la cesta:',
          eu: 'Aukeratu saskiko sagarrak adierazten dituen marrazkia:',
          ca: 'Assenyala el dibuix que representa les pomes del cistell:',
          gl: 'Sinala o debuxo que representa as mazás da cesta:',
        },
        locale
      ),
      correctaIndex: 0,
      opciones: [
        {
          id: 'ok',
          tituloCorto: l(
            {
              es: `Cesta con ${manzTotal} manzanas: ${manzVerdes} verdes y el resto rojas (?)`,
              eu: `Saskian ${manzTotal} sagar: ${manzVerdes} berde eta gainerakoak gorriak (?)`,
              ca: `Cistell amb ${manzTotal} pomes: ${manzVerdes} verdes i la resta vermelles (?)`,
              gl: `Cesta con ${manzTotal} mazás: ${manzVerdes} verdes e o resto vermellas (?)`,
            },
            locale
          ),
          renderSvg: () =>
            renderApplesBasket('total_green_rest_red', locale, manzTotal, manzVerdes, manzD2Red),
        },
        {
          id: 'd1',
          tituloCorto: l(
            {
              es: `${manzTotal} verdes dentro más ${manzVerdes} rojas fuera`,
              eu: `${manzTotal} berde barruan gehi ${manzVerdes} gorri kanpoan`,
              ca: `${manzTotal} verdes dins més ${manzVerdes} vermelles fora`,
              gl: `${manzTotal} verdes dentro máis ${manzVerdes} vermellas fóra`,
            },
            locale
          ),
          motivoError: l(
            {
              es: `El ${manzTotal} es el total de la cesta entera, no solo las verdes.`,
              eu: `${manzTotal} saski osoko kopurua da, ez berdeena bakarrik.`,
              ca: `El ${manzTotal} és el total de tot el cistell, no només les verdes.`,
              gl: `O ${manzTotal} é o total da cesta enteira, non só as verdes.`,
            },
            locale
          ),
          renderSvg: () =>
            renderApplesBasket('total_green_plus_red', locale, manzTotal, manzVerdes, manzD2Red),
        },
        {
          id: 'd2',
          tituloCorto: l(
            {
              es: `${manzVerdes} verdes y ${manzD2Red} rojas (${manzD2Sum} en total)`,
              eu: `${manzVerdes} berde eta ${manzD2Red} gorri (${manzD2Sum} guztira)`,
              ca: `${manzVerdes} verdes i ${manzD2Red} vermelles (${manzD2Sum} en total)`,
              gl: `${manzVerdes} verdes e ${manzD2Red} vermellas (${manzD2Sum} en total)`,
            },
            locale
          ),
          motivoError: l(
            {
              es: `En la cesta hay ${manzTotal} manzanas en total, no ${manzD2Sum}.`,
              eu: `Saskian ${manzTotal} sagar daude guztira, ez ${manzD2Sum}.`,
              ca: `Al cistell hi ha ${manzTotal} pomes en total, no ${manzD2Sum}.`,
              gl: `Na cesta hai ${manzTotal} mazás en total, non ${manzD2Sum}.`,
            },
            locale
          ),
          renderSvg: () =>
            renderApplesBasket('green_and_red', locale, manzTotal, manzVerdes, manzD2Red),
        },
      ],
    },
    g2_libros: {
      pregunta: l(
        {
          es: 'Señala la imagen que muestra lo ocurrido en la biblioteca:',
          eu: 'Aukeratu liburutegian gertatutakoa erakusten duen irudia:',
          ca: 'Assenyala la imatge que mostra el que ha passat a la biblioteca:',
          gl: 'Sinala a imaxe que mostra o ocorrido na biblioteca:',
        },
        locale
      ),
      correctaIndex: 0,
      opciones: [
        {
          id: 'ok',
          tituloCorto: l(
            {
              es: `Estantería con ${librosIni} libros de la que salen ${librosPrest} prestados`,
              eu: `${librosIni} liburuko apalategia, eta bertatik ${librosPrest} maileguan ateratzen dira`,
              ca: `Prestatgeria amb ${librosIni} llibres de la qual en surten ${librosPrest} prestats`,
              gl: `Andel con ${librosIni} libros do que saen ${librosPrest} prestados`,
            },
            locale
          ),
          renderSvg: () => renderBookshelf('take', locale, librosIni, librosPrest),
        },
        {
          id: 'd1',
          tituloCorto: l(
            {
              es: `Estantería con ${librosIni} libros a la que añaden ${librosPrest} libros nuevos`,
              eu: `${librosIni} liburuko apalategia, eta beste ${librosPrest} berri gehitzen zaizkio`,
              ca: `Prestatgeria amb ${librosIni} llibres on s’afegeixen ${librosPrest} llibres nous`,
              gl: `Andel con ${librosIni} libros ao que engaden ${librosPrest} libros novos`,
            },
            locale
          ),
          motivoError: l(
            {
              es: 'Prestar libros significa sacarlos de la estantería, no añadir más.',
              eu: 'Liburuak mailegatzeak apalategitik ateratzea esan nahi du, ez gehitzea.',
              ca: 'Prestar llibres vol dir treure’ls de la prestatgeria, no afegir-ne més.',
              gl: 'Prestar libros significa sacalos do andel, non engadir máis.',
            },
            locale
          ),
          renderSvg: () => renderBookshelf('add', locale, librosIni, librosPrest),
        },
        {
          id: 'd2',
          tituloCorto: l(
            {
              es: 'Gafas azules de la bibliotecaria',
              eu: 'Liburuzainaren betaurreko urdinak',
              ca: 'Ulleres blaves de la bibliotecària',
              gl: 'Lentes azuis da bibliotecaria',
            },
            locale
          ),
          motivoError: l(
            {
              es: 'El color de las gafas es un dato intruso.',
              eu: 'Betaurrekoen kolorea datu intrusoa da.',
              ca: 'El color de les ulleres és una dada intrusa.',
              gl: 'A cor das lentes é un dato intruso.',
            },
            locale
          ),
          renderSvg: () => renderBookshelf('glasses', locale, librosIni, librosPrest),
        },
      ],
    },
    g2_galletas: {
      pregunta: l(
        {
          es: `Señala el dibujo que ilustra bien «${galCajas} cajas con ${galPorCaja} galletas en cada caja»:`,
          eu: `Aukeratu «${galCajas} kaxa, bakoitzean ${galPorCaja} gailetarekin» ondoen ilustratzen duen marrazkia:`,
          ca: `Assenyala el dibuix que il·lustra bé «${galCajas} caixes amb ${galPorCaja} galetes a cada caixa»:`,
          gl: `Sinala o debuxo que ilustra ben «${galCajas} caixas con ${galPorCaja} galletas en cada caixa»:`,
        },
        locale
      ),
      correctaIndex: 0,
      opciones: [
        {
          id: 'ok',
          tituloCorto: l(
            {
              es: `${galCajas} cajas y ${galPorCaja} galletas dentro de cada caja`,
              eu: `${galCajas} kaxa eta ${galPorCaja} gaileta kaxa bakoitzaren barruan`,
              ca: `${galCajas} caixes i ${galPorCaja} galetes dins de cada caixa`,
              gl: `${galCajas} caixas e ${galPorCaja} galletas dentro de cada caixa`,
            },
            locale
          ),
          renderSvg: () => renderCookieBoxes(galCajas, galPorCaja),
        },
        {
          id: 'd1',
          tituloCorto: l(
            {
              es: `Una caja de ${galCajas} galletas y otra caja de ${galPorCaja} galletas`,
              eu: `${galCajas} gailetako kaxa bat eta ${galPorCaja} gailetako beste bat`,
              ca: `Una caixa de ${galCajas} galetes i una altra caixa de ${galPorCaja} galetes`,
              gl: `Unha caixa de ${galCajas} galletas e outra caixa de ${galPorCaja} galletas`,
            },
            locale
          ),
          motivoError: l(
            {
              es: `Eso sería sumar ${galCajas} + ${galPorCaja}, pero el texto dice ${galCajas} cajas de ${galPorCaja} galletas cada una.`,
              eu: `Hori ${galCajas} + ${galPorCaja} batzea litzateke, baina testuak dio ${galCajas} kaxa direla, ${galPorCaja} gailetakoak bakoitza.`,
              ca: `Això seria sumar ${galCajas} + ${galPorCaja}, però el text diu ${galCajas} caixes de ${galPorCaja} galetes cadascuna.`,
              gl: `Iso sería sumar ${galCajas} + ${galPorCaja}, pero o texto di ${galCajas} caixas de ${galPorCaja} galletas cada unha.`,
            },
            locale
          ),
          renderSvg: () => renderCookieBoxes(galCajas, galPorCaja, true),
        },
        {
          id: 'd2',
          tituloCorto: l(
            {
              es: `${galD2Cajas} cajas con ${galD2PorCaja} galletas cada una`,
              eu: `${galD2Cajas} kaxa, bakoitzean ${galD2PorCaja} gailetarekin`,
              ca: `${galD2Cajas} caixes amb ${galD2PorCaja} galetes cadascuna`,
              gl: `${galD2Cajas} caixas con ${galD2PorCaja} galletas cada unha`,
            },
            locale
          ),
          motivoError: l(
            {
              es: `Fíjate en las cantidades: son ${galCajas} cajas y ${galPorCaja} galletas por caja.`,
              eu: `Begiratu kopuruei: ${galCajas} kaxa dira eta ${galPorCaja} gaileta kaxa bakoitzeko.`,
              ca: `Fixa’t en les quantitats: són ${galCajas} caixes i ${galPorCaja} galetes per caixa.`,
              gl: `Fíxate nas cantidades: son ${galCajas} caixas e ${galPorCaja} galletas por caixa.`,
            },
            locale
          ),
          renderSvg: () => renderCookieBoxes(galD2Cajas, galD2PorCaja),
        },
      ],
    },
    g2_sellos: {
      pregunta: l(
        {
          es: `Señala el dibujo que representa bien los sellos de ${sellosN1} y ${sellosN2}:`,
          eu: `Aukeratu ${sellosN1} eta ${sellosN2} lagunen zigiluak ondoen irudikatzen dituen marrazkia:`,
          ca: `Assenyala el dibuix que representa bé els segells de ${sellosN1} i ${sellosN2}:`,
          gl: `Sinala o debuxo que representa ben os selos de ${sellosN1} e ${sellosN2}:`,
        },
        locale
      ),
      correctaIndex: 0,
      opciones: [
        {
          id: 'ok',
          tituloCorto: l(
            {
              es: `${sellosN2} tiene el álbum MÁS grande (${sellosA} + ${sellosDiff})`,
              eu: `${sellosN2}-(e)k album HANDIAGOA du (${sellosA} + ${sellosDiff})`,
              ca: `${sellosN2} té l’àlbum MÉS gran (${sellosA} + ${sellosDiff})`,
              gl: `${sellosN2} ten o álbum MÁIS grande (${sellosA} + ${sellosDiff})`,
            },
            locale
          ),
          renderSvg: () => renderStampsComparison('more', sellosN1, sellosN2, sellosA, sellosDiff),
        },
        {
          id: 'd1',
          tituloCorto: l(
            {
              es: `${sellosN2} tiene el álbum MÁS pequeño (${sellosA} - ${sellosDiff})`,
              eu: `${sellosN2}-(e)k album TXIKIAGOA du (${sellosA} - ${sellosDiff})`,
              ca: `${sellosN2} té l’àlbum MÉS petit (${sellosA} - ${sellosDiff})`,
              gl: `${sellosN2} ten o álbum MÁIS pequeno (${sellosA} - ${sellosDiff})`,
            },
            locale
          ),
          motivoError: l(
            {
              es: `¡Cuidado! ${sellosN1} tiene menos que ${sellosN2}, así que el álbum de ${sellosN2} es el más grande.`,
              eu: `Kontuz! ${sellosN1}-(e)k ${sellosN2}-(e)k baino gutxiago ditu; beraz, ${sellosN2}-(r)en albuma handiagoa da.`,
              ca: `Compte! ${sellosN1} en té menys que ${sellosN2}, així que l’àlbum de ${sellosN2} és el més gran.`,
              gl: `Coidado! ${sellosN1} ten menos ca ${sellosN2}, así que o álbum de ${sellosN2} é o máis grande.`,
            },
            locale
          ),
          renderSvg: () => renderStampsComparison('less', sellosN1, sellosN2, sellosA, sellosDiff),
        },
        {
          id: 'd2',
          tituloCorto: l(
            {
              es: 'Los dos álbumes tienen los mismos sellos',
              eu: 'Bi albumek zigilu kopuru bera dute',
              ca: 'Tots dos àlbums tenen els mateixos segells',
              gl: 'Os dous álbums teñen os mesmos selos',
            },
            locale
          ),
          motivoError: l(
            {
              es: `Hay ${sellosDiff} sellos de diferencia entre los dos.`,
              eu: `${sellosDiff} zigiluko aldea dago bien artean.`,
              ca: `Hi ha ${sellosDiff} segells de diferència entre tots dos.`,
              gl: `Hai ${sellosDiff} selos de diferenza entre os dous.`,
            },
            locale
          ),
          renderSvg: () => renderStampsComparison('equal', sellosN1, sellosN2, sellosA, sellosDiff),
        },
      ],
    },
    g3_cromos: {
      pregunta: l(
        {
          es: `Señala el dibujo que representa el reparto de los ${cromosTotal} cromos:`,
          eu: `Aukeratu ${cromosTotal} kromoen banaketa irudikatzen duen marrazkia:`,
          ca: `Assenyala el dibuix que representa el repartiment dels ${cromosTotal} cromos:`,
          gl: `Sinala o debuxo que representa o reparto dos ${cromosTotal} cromos:`,
        },
        locale
      ),
      correctaIndex: 0,
      opciones: [
        {
          id: 'ok',
          tituloCorto: l(
            {
              es: `${cromosTotal} cromos repartidos en partes iguales entre ${cromosGrupos} sobres`,
              eu: `${cromosTotal} kromo zati berdinetan banatuta ${cromosGrupos} gutun-azaletan`,
              ca: `${cromosTotal} cromos repartits en parts iguals entre ${cromosGrupos} sobres`,
              gl: `${cromosTotal} cromos repartidos en partes iguais entre ${cromosGrupos} sobres`,
            },
            locale
          ),
          renderSvg: () => renderEnvelopesShare('share', cromosTotal, cromosGrupos),
        },
        {
          id: 'd1',
          tituloCorto: l(
            {
              es: `${cromosGrupos} amigos juntando ${cromosTotal} cromos cada uno`,
              eu: `${cromosGrupos} lagun bakoitzak ${cromosTotal} kromo elkartuz`,
              ca: `${cromosGrupos} amics ajuntant ${cromosTotal} cromos cadascun`,
              gl: `${cromosGrupos} amigos xuntando ${cromosTotal} cromos cada un`,
            },
            locale
          ),
          motivoError: l(
            {
              es: `No tiene ${cromosTotal} cada amigo; los ${cromosTotal} se reparten entre los ${cromosGrupos}.`,
              eu: `Ez ditu lagun bakoitzak ${cromosTotal}; ${cromosTotal}ak ${cromosGrupos}en artean banatzen dira.`,
              ca: `No en té ${cromosTotal} cada amic; els ${cromosTotal} es reparteixen entre tots ${cromosGrupos}.`,
              gl: `Non ten ${cromosTotal} cada amigo; os ${cromosTotal} repártense entre os ${cromosGrupos}.`,
            },
            locale
          ),
          renderSvg: () => renderEnvelopesShare('multiply', cromosTotal, cromosGrupos),
        },
        {
          id: 'd2',
          tituloCorto: l(
            {
              es: `Un solo amigo recibe los ${cromosTotal} cromos`,
              eu: `Lagun bakar batek jasotzen ditu ${cromosTotal} kromoak`,
              ca: `Un sol amic rep tots ${cromosTotal} cromos`,
              gl: `Un só amigo recibe os ${cromosTotal} cromos`,
            },
            locale
          ),
          motivoError: l(
            {
              es: `El reparto es en partes iguales entre los ${cromosGrupos} amigos.`,
              eu: `Banaketa zati berdinetan egiten da ${cromosGrupos} lagunen artean.`,
              ca: `El repartiment és a parts iguals entre tots ${cromosGrupos} amics.`,
              gl: `O reparto é en partes iguais entre os ${cromosGrupos} amigos.`,
            },
            locale
          ),
          renderSvg: () => renderEnvelopesShare('one_gets_all', cromosTotal, cromosGrupos),
        },
      ],
    },
    g3_sendero: {
      pregunta: l(
        {
          es: 'Señala el dibujo que muestra qué ocurre en el sendero:',
          eu: 'Aukeratu bidezidorrean zer gertatzen den erakusten duen marrazkia:',
          ca: 'Assenyala el dibuix que mostra què passa al sender:',
          gl: 'Sinala o debuxo que mostra que ocorre no sendeiro:',
        },
        locale
      ),
      correctaIndex: 0,
      opciones: [
        {
          id: 'ok',
          tituloCorto: l(
            {
              es: `Llevan ${senderoDistFmt} m y falta un tramo (?) hasta el refugio`,
              eu: `${senderoDistFmt} m egin dituzte eta zati bat (?) falta da aterperaino`,
              ca: `Porten ${senderoDistFmt} m i falta un tram (?) fins al refugi`,
              gl: `Levan ${senderoDistFmt} m e falta un tramo (?) ata o refuxio`,
            },
            locale
          ),
          renderSvg: () => renderMountainTrail('missing_refuge', locale, senderoDist),
        },
        {
          id: 'd1',
          tituloCorto: l(
            {
              es: `El refugio está justo en los ${senderoDistFmt} m (ya llegaron)`,
              eu: `Aterpea ${senderoDistFmt} m-tan dago (iritsi dira dagoeneko)`,
              ca: `El refugi és just als ${senderoDistFmt} m (ja hi han arribat)`,
              gl: `O refuxio está xusto nos ${senderoDistFmt} m (xa chegaron)`,
            },
            locale
          ),
          motivoError: l(
            {
              es: 'Aún no han llegado: preguntan cuántos metros faltan hasta el refugio.',
              eu: 'Oraindik ez dira iritsi: aterperaino zenbat metro falta diren galdetzen du.',
              ca: 'Encara no hi han arribat: pregunten quants metres falten fins al refugi.',
              gl: 'Aínda non chegaron: preguntan cantos metros faltan ata o refuxio.',
            },
            locale
          ),
          renderSvg: () => renderMountainTrail('already_arrived', locale, senderoDist),
        },
        {
          id: 'd2',
          tituloCorto: l(
            {
              es: 'Dos grupos caminando en direcciones opuestas',
              eu: 'Bi talde kontrako noranzkoetan oinez',
              ca: 'Dos grups caminant en direccions oposades',
              gl: 'Dous grupos camiñando en direccións opostas',
            },
            locale
          ),
          motivoError: l(
            {
              es: 'Todo el grupo camina por el mismo sendero hacia el refugio.',
              eu: 'Talde osoa bide beretik doa aterperantz.',
              ca: 'Tot el grup camina pel mateix sender cap al refugi.',
              gl: 'Todo o grupo camiña polo mesmo sendeiro cara ao refuxio.',
            },
            locale
          ),
          renderSvg: () => renderMountainTrail('opposite', locale, senderoDist),
        },
      ],
    },
    g3_barcos: {
      pregunta: l(
        {
          es: 'Señala el dibujo correcto de los dos barcos del puerto:',
          eu: 'Aukeratu portuko bi itsasontzien marrazki zuzena:',
          ca: 'Assenyala el dibuix correcte dels dos vaixells del port:',
          gl: 'Sinala o debuxo correcto dos dous barcos do porto:',
        },
        locale
      ),
      correctaIndex: 0,
      opciones: [
        {
          id: 'ok',
          tituloCorto: l(
            {
              es: `El barco Norte (${barcosNorte}) lleva MÁS carga que el Sur`,
              eu: `Iparreko itsasontziak (${barcosNorte}) Hegoaldekoak baino karga GEHIAGO darama`,
              ca: `El vaixell Nord (${barcosNorte}) porta MÉS càrrega que el Sud`,
              gl: `O barco Norte (${barcosNorte}) leva MÁIS carga ca o Sur`,
            },
            locale
          ),
          renderSvg: () => renderCargoShips('norte_bigger', locale, barcosNorte, barcosDiff),
        },
        {
          id: 'd1',
          tituloCorto: l(
            {
              es: 'El barco Sur lleva una pila mayor que el Norte',
              eu: 'Hegoaldeko itsasontziak Iparrekoak baino pila handiagoa darama',
              ca: 'El vaixell Sud porta una pila més gran que el Nord',
              gl: 'O barco Sur leva unha pila maior ca o Norte',
            },
            locale
          ),
          motivoError: l(
            {
              es: `El Norte lleva ${barcosDiff} cajas MÁS que el Sur; por tanto, el Sur lleva menos.`,
              eu: `Iparrekoak Hegoaldekoak baino ${barcosDiff} kaxa GEHIAGO daramatza; beraz, Hegoaldekoak gutxiago darama.`,
              ca: `El Nord porta ${barcosDiff} caixes MÉS que el Sud; per tant, el Sud en porta menys.`,
              gl: `O Norte leva ${barcosDiff} caixas MÁIS ca o Sur; polo tanto, o Sur leva menos.`,
            },
            locale
          ),
          renderSvg: () => renderCargoShips('sur_bigger', locale, barcosNorte, barcosDiff),
        },
        {
          id: 'd2',
          tituloCorto: l(
            {
              es: 'Ambos barcos llevan la misma cantidad de cajas',
              eu: 'Bi itsasontziek kaxa kopuru bera daramate',
              ca: 'Tots dos vaixells porten la mateixa quantitat de caixes',
              gl: 'Ambos barcos levan a mesma cantidade de caixas',
            },
            locale
          ),
          motivoError: l(
            {
              es: `Hay ${barcosDiff} cajas de diferencia entre el Norte y el Sur.`,
              eu: `${barcosDiff} kaxako aldea dago Iparraren eta Hegoaren artean.`,
              ca: `Hi ha ${barcosDiff} caixes de diferència entre el Nord i el Sud.`,
              gl: `Hai ${barcosDiff} caixas de diferenza entre o Norte e o Sur.`,
            },
            locale
          ),
          renderSvg: () => renderCargoShips('same', locale, barcosNorte, barcosDiff),
        },
      ],
    },
  };
}

interface ProblemDrawingSelectorProps {
  sceneId: ProblemDrawingSceneId;
  params?: ProblemDrawingParams;
  seedKey: string;
  selectedId: string | null;
  onSelect: (option: DrawingOptionItem, isCorrect: boolean) => void;
}

export const ProblemDrawingSelector: React.FC<ProblemDrawingSelectorProps> = ({
  sceneId,
  params,
  seedKey,
  selectedId,
  onSelect,
}) => {
  const { locale, pick } = useTranslation();
  const scene = useMemo(
    () => getScenesCatalog(locale, params)[sceneId],
    [locale, params, sceneId]
  );

  const shuffled = useMemo(
    () => shuffleOptionsWithIndex(scene.opciones, scene.correctaIndex, `${seedKey}_drawing_${sceneId}`),
    [scene, seedKey, sceneId]
  );

  const etiquetas = [
    pick({ es: 'Dibujo A', eu: 'A marrazkia', ca: 'Dibuix A', gl: 'Debuxo A' }),
    pick({ es: 'Dibujo B', eu: 'B marrazkia', ca: 'Dibuix B', gl: 'Debuxo B' }),
    pick({ es: 'Dibujo C', eu: 'C marrazkia', ca: 'Dibuix C', gl: 'Debuxo C' }),
  ];

  return (
    <div className="space-y-3">
      <p className="text-xs sm:text-sm font-bold text-slate-200">{scene.pregunta}</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {shuffled.options.map((opt, idx) => {
          const isSelected = selectedId === opt.id;
          const isCorrect = idx === shuffled.correctIndex;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelect(opt, isCorrect)}
              className={`p-3 rounded-2xl border-2 text-left space-y-2.5 cursor-pointer transition-all ${
                isSelected
                  ? isCorrect
                    ? 'bg-emerald-950/70 border-emerald-400 shadow-lg'
                    : 'bg-rose-950/60 border-rose-400'
                  : 'bg-slate-900 border-slate-800 hover:border-amber-400/70'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-amber-300 uppercase tracking-wider">
                  {etiquetas[idx]}
                </span>
              </div>
              {opt.renderSvg()}
              <p className="text-xs font-bold text-slate-200 leading-snug">{opt.tituloCorto}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
