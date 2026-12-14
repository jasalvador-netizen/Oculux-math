import React from 'react';
import {
  SHAPE_COLOR_HEX,
  type LogicTokenVisual as LogicTokenVisualType,
} from '../../../../data/math/logicVisualData';

interface LogicTokenVisualProps {
  visual?: LogicTokenVisualType;
  sizePx?: number;
}

export const LogicTokenVisual: React.FC<LogicTokenVisualProps> = ({ visual, sizePx = 30 }) => {
  if (!visual) return null;

  if (visual.kind === 'emoji') {
    return (
      <span
        className="inline-flex items-center justify-center leading-none select-none shrink-0"
        style={{ fontSize: `${Math.round(sizePx * 0.9)}px`, width: sizePx, height: sizePx }}
        aria-hidden="true"
      >
        {visual.emoji}
      </span>
    );
  }

  const palette = SHAPE_COLOR_HEX[visual.color] || SHAPE_COLOR_HEX.blue;
  const scale = visual.size === 'small' ? 0.54 : 1;

  return (
    <svg
      viewBox="0 0 40 40"
      width={sizePx}
      height={sizePx}
      className="shrink-0 drop-shadow-sm"
      aria-hidden="true"
    >
      <g transform={`translate(20 20) scale(${scale}) translate(-20 -20)`}>
        {visual.shape === 'circle' && (
          <circle cx="20" cy="20" r="15" fill={palette.fill} stroke={palette.stroke} strokeWidth="2.5" />
        )}
        {visual.shape === 'square' && (
          <rect
            x="6"
            y="6"
            width="28"
            height="28"
            rx="3"
            fill={palette.fill}
            stroke={palette.stroke}
            strokeWidth="2.5"
          />
        )}
        {visual.shape === 'rectangle' && (
          <rect
            x="3"
            y="11"
            width="34"
            height="18"
            rx="3"
            fill={palette.fill}
            stroke={palette.stroke}
            strokeWidth="2.5"
          />
        )}
        {visual.shape === 'triangle' && (
          <polygon
            points="20,4 36,34 4,34"
            strokeLinejoin="round"
            fill={palette.fill}
            stroke={palette.stroke}
            strokeWidth="2.5"
          />
        )}
        {visual.shape === 'diamond' && (
          <polygon
            points="20,3 35,20 20,37 5,20"
            strokeLinejoin="round"
            fill={palette.fill}
            stroke={palette.stroke}
            strokeWidth="2.5"
          />
        )}
        {visual.shape === 'pentagon' && (
          <polygon
            points="20,4 36,15 30,35 10,35 4,15"
            strokeLinejoin="round"
            fill={palette.fill}
            stroke={palette.stroke}
            strokeWidth="2.5"
          />
        )}
        {visual.shape === 'hexagon' && (
          <polygon
            points="20,4 34,12 34,28 20,36 6,28 6,12"
            strokeLinejoin="round"
            fill={palette.fill}
            stroke={palette.stroke}
            strokeWidth="2.5"
          />
        )}
      </g>
    </svg>
  );
};
