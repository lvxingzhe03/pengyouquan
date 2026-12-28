import { useMemo } from 'react';
import { buildQrMatrix } from '../utils/helpers';

interface QrCodeProps {
  code: string;
  cellSize?: number;
  label?: string;
}

export function QrCode({ code, cellSize = 6, label = '核销二维码' }: QrCodeProps) {
  const matrix = useMemo(() => buildQrMatrix(code, 19), [code]);
  const total = matrix.length * cellSize;

  return (
    <svg
      width={total}
      height={total}
      viewBox={`0 0 ${total} ${total}`}
      aria-label={label}
      className="block"
    >
      {matrix.map((row, r) =>
        row.map((dark, c) =>
          dark ? (
            <rect
              key={`${r}-${c}`}
              x={c * cellSize}
              y={r * cellSize}
              width={cellSize}
              height={cellSize}
              fill="#1A1A1A"
            />
          ) : null
        )
      )}
    </svg>
  );
}
