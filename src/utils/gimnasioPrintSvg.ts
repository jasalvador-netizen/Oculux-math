import type { GimnasioManipulativeSpec } from '../engine/generators/gimnasioGenerators';

/**
 * Genera un diagrama SVG nítido, limpio y apto para impresión A4 (Color o B&N)
 * usando las clases CSS `.svg-illus-paper`, `.svg-data-fill`, `.svg-data-light`, `.svg-data-dot`
 * definidas en `workbookPrintBuilder.ts`.
 */
export function buildGimnasioPrintSvg(spec: GimnasioManipulativeSpec): string {
  switch (spec.kind) {
    case 'ten_frames': {
      const frames =
        spec.mode === 'add20' ||
        spec.mode === 'sub_cross' ||
        spec.mode === 'double_near' ||
        spec.mode === 'three_addends'
          ? 2
          : 1;
      const w = frames === 2 ? 236 : 124;
      let inner = '';
      for (let f = 0; f < frames; f += 1) {
        const fx = 4 + f * 116;
        inner += `<rect x="${fx}" y="4" width="110" height="48" rx="6" class="svg-illus-paper" fill="#f8fafc" stroke="#334155" stroke-width="1.4"/>`;
        for (let i = 0; i < 10; i += 1) {
          const r = Math.floor(i / 5);
          const c = i % 5;
          const cx = fx + 13 + c * 21;
          const cy = 16 + r * 22;
          const globalIdx = f * 10 + i;
          inner += `<rect x="${cx - 8}" y="${cy - 8}" width="16" height="16" rx="3" fill="none" stroke="#94a3b8" stroke-width="1"/>`;
          if (spec.mode === 'sub_cross') {
            if (globalIdx < spec.a) {
              const crossed = globalIdx >= spec.a - spec.b;
              inner += `<circle cx="${cx}" cy="${cy}" r="5.5" class="svg-data-fill" fill="${crossed ? '#cbd5e1' : '#0284c7'}"/>`;
              if (crossed) {
                inner += `<line x1="${cx - 5}" y1="${cy - 5}" x2="${cx + 5}" y2="${cy + 5}" stroke="#0f172a" stroke-width="1.8"/>`;
                inner += `<line x1="${cx + 5}" y1="${cy - 5}" x2="${cx - 5}" y2="${cy + 5}" stroke="#0f172a" stroke-width="1.8"/>`;
              }
            }
          } else if (globalIdx < spec.a) {
            inner += `<circle cx="${cx}" cy="${cy}" r="5.5" class="svg-data-fill" fill="#0284c7"/>`;
          }
        }
      }
      return `<svg viewBox="0 0 ${w} 56" width="${w}" height="56" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
    }

    case 'tabla_100': {
      let cells = '';
      for (let r = 0; r < 10; r += 1) {
        for (let c = 0; c < 10; c += 1) {
          const val = r * 10 + c + 1;
          const x = 4 + c * 18;
          const y = 4 + r * 14;
          const isStart = val === spec.start;
          cells += `<rect x="${x}" y="${y}" width="16" height="12" rx="1.5" fill="${isStart ? '#0284c7' : '#ffffff'}" stroke="#64748b" stroke-width="0.7"/>`;
          cells += `<text x="${x + 8}" y="${y + 9}" text-anchor="middle" font-size="7" font-weight="700" fill="${isStart ? '#ffffff' : '#0f172a'}">${val}</text>`;
        }
      }
      return `<svg viewBox="0 0 188 148" width="188" height="148" xmlns="http://www.w3.org/2000/svg">${cells}</svg>`;
    }

    case 'base_10': {
      if (spec.mode === 'repeated_add') {
        const g = spec.groups || 3;
        const p = spec.perGroup || 5;
        const boxW = 34;
        const totalW = Math.min(240, g * (boxW + 6) + 4);
        let inner = '';
        for (let i = 0; i < Math.min(6, g); i += 1) {
          const x = 4 + i * (boxW + 5);
          inner += `<rect x="${x}" y="4" width="${boxW}" height="32" rx="4" class="svg-illus-paper" fill="#f8fafc" stroke="#334155" stroke-width="1.2"/>`;
          inner += `<text x="${x + boxW / 2}" y="24" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">${p}</text>`;
        }
        return `<svg viewBox="0 0 ${totalW} 40" width="${totalW}" height="40" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
      }
      if (spec.a >= 1000 || spec.b >= 1000) {
        const aStr = String(Math.floor(spec.a));
        const bStr = String(Math.floor(spec.b));
        const totalCols = Math.min(6, Math.max(4, aStr.length, bStr.length));
        const allCols = [
          { lbl: 'CM', fill: '#fdf4ff', stroke: '#a21caf', text: '#86198f' },
          { lbl: 'DM', fill: '#f5f3ff', stroke: '#6d28d9', text: '#5b21b6' },
          { lbl: 'UM', fill: '#faf5ff', stroke: '#7e22ce', text: '#6b21a8' },
          { lbl: 'C', fill: '#ecfdf5', stroke: '#059669', text: '#065f46' },
          { lbl: 'D', fill: '#eff6ff', stroke: '#0284c7', text: '#075985' },
          { lbl: 'U', fill: '#fffbeb', stroke: '#d97706', text: '#92400e' },
        ];
        const cols = allCols.slice(allCols.length - totalCols);
        const digits = aStr.padStart(totalCols, '0').slice(-totalCols).split('');
        const boxW = totalCols >= 6 ? 34 : 40;
        const gap = 4;
        const svgW = 8 + totalCols * boxW + (totalCols - 1) * gap;
        const boxes = cols
          .map((col, idx) => {
            const x = 4 + idx * (boxW + gap);
            return `<rect x="${x}" y="4" width="${boxW}" height="38" rx="4" class="svg-illus-paper" fill="${col.fill}" stroke="${col.stroke}" stroke-width="1.2"/>
              <text x="${x + boxW / 2}" y="17" text-anchor="middle" font-size="8" font-weight="800" fill="${col.text}">${col.lbl}</text>
              <text x="${x + boxW / 2}" y="34" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">${digits[idx]}</text>`;
          })
          .join('');
        return `<svg viewBox="0 0 ${svgW} 46" width="${svgW}" height="46" xmlns="http://www.w3.org/2000/svg">${boxes}</svg>`;
      }
      const c = Math.floor(spec.a / 100);
      const d = Math.floor((spec.a % 100) / 10);
      const u = spec.a % 10;
      return `<svg viewBox="0 0 216 46" width="216" height="46" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="4" width="64" height="38" rx="5" class="svg-illus-paper" fill="#ecfdf5" stroke="#059669" stroke-width="1.2"/>
        <text x="36" y="18" text-anchor="middle" font-size="8.5" font-weight="800" fill="#065f46">C (100)</text>
        <text x="36" y="34" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">${c}</text>
        <rect x="76" y="4" width="64" height="38" rx="5" class="svg-illus-paper" fill="#eff6ff" stroke="#0284c7" stroke-width="1.2"/>
        <text x="108" y="18" text-anchor="middle" font-size="8.5" font-weight="800" fill="#075985">D (10)</text>
        <text x="108" y="34" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">${d}</text>
        <rect x="148" y="4" width="64" height="38" rx="5" class="svg-illus-paper" fill="#fffbeb" stroke="#d97706" stroke-width="1.2"/>
        <text x="180" y="18" text-anchor="middle" font-size="8.5" font-weight="800" fill="#92400e">U (1)</text>
        <text x="180" y="34" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">${u}</text>
      </svg>`;
    }

    case 'tabla_pitagorica': {
      const rows = Math.min(8, spec.a);
      const cols = Math.min(10, spec.b);
      let rects = '';
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          rects += `<rect x="${20 + c * 11}" y="${14 + r * 7}" width="9" height="5.5" rx="1" class="svg-data-light" fill="#bae6fd" stroke="#0284c7" stroke-width="0.7"/>`;
        }
      }
      const h = 18 + rows * 7;
      return `<svg viewBox="0 0 144 ${h}" width="144" height="${h}" xmlns="http://www.w3.org/2000/svg">
        <text x="10" y="${14 + (rows * 7) / 2}" text-anchor="middle" font-size="9" font-weight="800" fill="#0f172a">${spec.a}</text>
        <text x="${20 + (cols * 11) / 2}" y="10" text-anchor="middle" font-size="9" font-weight="800" fill="#0f172a">${spec.mode === 'div_inverse' ? '?' : spec.b}</text>
        ${rects}
      </svg>`;
    }

    case 'modelo_area': {
      const partsA = spec.splitA.filter((x) => x > 0);
      const partsB = spec.splitB.filter((x) => x > 0);
      const colW = partsA.length >= 3 ? 52 : 66;
      const w = 34 + partsA.length * colW;
      const h = 22 + partsB.length * 24;
      let inner = '';
      partsA.forEach((va, ci) => {
        inner += `<text x="${32 + ci * colW + colW / 2}" y="14" text-anchor="middle" font-size="9" font-weight="800" fill="#0f172a">${va}</text>`;
      });
      partsB.forEach((vb, ri) => {
        const y = 20 + ri * 24;
        inner += `<text x="14" y="${y + 15}" text-anchor="middle" font-size="9" font-weight="800" fill="#0f172a">${vb}</text>`;
        partsA.forEach((va, ci) => {
          const x = 32 + ci * colW;
          inner += `<rect x="${x}" y="${y}" width="${colW - 4}" height="20" rx="3" class="svg-illus-paper" fill="#f8fafc" stroke="#334155" stroke-width="1.1"/>`;
          inner += `<text x="${x + (colW - 4) / 2}" y="${y + 13}" text-anchor="middle" font-size="8" font-weight="700" fill="#475569">${va}×${vb}</text>`;
        });
      });
      return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
    }

    case 'division_cdu': {
      return `<svg viewBox="0 0 180 44" width="180" height="44" xmlns="http://www.w3.org/2000/svg">
        <text x="58" y="25" text-anchor="end" font-size="13" font-weight="800" fill="#0f172a">${spec.mode === 'proof' ? '?' : spec.dividend}</text>
        <line x1="68" y1="6" x2="68" y2="38" stroke="#0f172a" stroke-width="1.8"/>
        <line x1="68" y1="22" x2="144" y2="22" stroke="#0f172a" stroke-width="1.8"/>
        <text x="106" y="17" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">${spec.divisor}</text>
        <text x="106" y="36" text-anchor="middle" font-size="10" font-weight="700" fill="#475569">${spec.mode === 'proof' ? `c=${spec.quotient}, r=${spec.remainder}` : '?'}</text>
      </svg>`;
    }

    case 'tiras_fracciones': {
      const drawBar = (d: number, n: number, y: number) => {
        const barW = 160;
        const segW = barW / Math.max(1, d);
        let out = '';
        for (let i = 0; i < d; i += 1) {
          const filled = i < n;
          out += `<rect x="${10 + i * segW}" y="${y}" width="${segW - 1.5}" height="16" rx="2" class="${filled ? 'svg-data-fill' : 'svg-illus-paper'}" fill="${filled ? '#0284c7' : '#ffffff'}" stroke="#334155" stroke-width="1"/>`;
        }
        return out;
      };
      const hasTwo = Boolean(spec.d2);
      const h = hasTwo ? 48 : 28;
      let inner = drawBar(spec.d1, spec.n1, 5);
      if (hasTwo && spec.d2) {
        inner += drawBar(spec.d2, spec.mode === 'equiv' ? 0 : spec.n2 || 0, 26);
      }
      return `<svg viewBox="0 0 180 ${h}" width="180" height="${h}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
    }

    case 'tabla_decimal': {
      return `<svg viewBox="0 0 170 40" width="170" height="40" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="4" width="30" height="32" rx="3" class="svg-illus-paper" fill="#eff6ff" stroke="#334155" stroke-width="1"/>
        <text x="19" y="16" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0f172a">D</text>
        <rect x="38" y="4" width="30" height="32" rx="3" class="svg-illus-paper" fill="#eff6ff" stroke="#334155" stroke-width="1"/>
        <text x="53" y="16" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0f172a">U</text>
        <text x="76" y="25" text-anchor="middle" font-size="14" font-weight="900" fill="#0f172a">,</text>
        <rect x="84" y="4" width="30" height="32" rx="3" class="svg-illus-paper" fill="#fffbeb" stroke="#334155" stroke-width="1"/>
        <text x="99" y="16" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0f172a">d</text>
        <rect x="118" y="4" width="30" height="32" rx="3" class="svg-illus-paper" fill="#fffbeb" stroke="#334155" stroke-width="1"/>
        <text x="133" y="16" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0f172a">c</text>
      </svg>`;
    }

    case 'cuadricula_10x10': {
      if (spec.mode === 'frac_mult') {
        const d1 = spec.d1 || 3;
        const d2 = spec.d2 || 4;
        const n1 = spec.n1 || 1;
        const n2 = spec.n2 || 1;
        let inner = '';
        for (let r = 0; r < d1; r += 1) {
          for (let c = 0; c < d2; c += 1) {
            const both = r < n1 && c < n2;
            const one = r < n1 || c < n2;
            inner += `<rect x="${4 + c * 16}" y="${4 + r * 12}" width="14" height="10" rx="1.5" class="${both ? 'svg-data-fill' : one ? 'svg-data-light' : 'svg-illus-paper'}" fill="${both ? '#059669' : one ? '#bae6fd' : '#ffffff'}" stroke="#334155" stroke-width="0.9"/>`;
          }
        }
        return `<svg viewBox="0 0 ${8 + d2 * 16} ${8 + d1 * 12}" width="${8 + d2 * 16}" height="${8 + d1 * 12}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
      }
      if (spec.mode === 'power' || spec.mode === 'sqrt') {
        const n = Math.min(6, spec.powerBase || spec.squareN || 4);
        let inner = '';
        for (let r = 0; r < n; r += 1) {
          for (let c = 0; c < n; c += 1) {
            inner += `<rect x="${4 + c * 9}" y="${4 + r * 9}" width="7.5" height="7.5" rx="1" class="svg-data-light" fill="#c7d2fe" stroke="#4338ca" stroke-width="0.7"/>`;
          }
        }
        const s = 8 + n * 9;
        return `<svg viewBox="0 0 ${s} ${s}" width="${s}" height="${s}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
      }
      const cols = Math.round((spec.pct || 50) / 10);
      let inner = '';
      for (let r = 0; r < 5; r += 1) {
        for (let c = 0; c < 10; c += 1) {
          const filled = c < cols;
          inner += `<rect x="${4 + c * 11}" y="${4 + r * 11}" width="9" height="9" rx="1" class="${filled ? 'svg-data-fill' : 'svg-illus-paper'}" fill="${filled ? '#0284c7' : '#ffffff'}" stroke="#64748b" stroke-width="0.7"/>`;
        }
      }
      return `<svg viewBox="0 0 116 62" width="116" height="62" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
    }

    case 'jerarquia':
      return `<svg viewBox="0 0 172 34" width="172" height="34" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="4" width="50" height="24" rx="5" class="svg-data-light" fill="#fef3c7" stroke="#d97706" stroke-width="1.2"/>
        <text x="29" y="19" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0f172a">1.º ( )</text>
        <rect x="61" y="4" width="50" height="24" rx="5" class="svg-illus-paper" fill="#f8fafc" stroke="#334155" stroke-width="1"/>
        <text x="86" y="19" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0f172a">2.º × ÷</text>
        <rect x="118" y="4" width="50" height="24" rx="5" class="svg-illus-paper" fill="#f8fafc" stroke="#334155" stroke-width="1"/>
        <text x="143" y="19" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0f172a">3.º + −</text>
      </svg>`;
  }
}
