import React, { useMemo } from 'react';

/**
 * Generates a crisp, deterministic SVG QR-style visual matrix from a checkpoint string.
 * (Zero external dependencies; encodes deterministic visual signature for printable demo placards.)
 */
export function QRCodeSvg({ value, size = 112 }) {
  const modules = useMemo(() => {
    const grid = 21;
    const mat = Array.from({ length: grid }, () => Array(grid).fill(false));

    const drawFinder = (r0, c0) => {
      for (let r = 0; r < 7; r += 1) {
        for (let c = 0; c < 7; c += 1) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          mat[r0 + r][c0 + c] = border || center;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, grid - 7);
    drawFinder(grid - 7, 0);

    // Timing patterns
    for (let i = 8; i < grid - 8; i += 1) {
      mat[6][i] = i % 2 === 0;
      mat[i][6] = i % 2 === 0;
    }

    // Seeded hash bits from checkpoint code
    let seed = 2166136261;
    const str = String(value || 'RAILASSIST');
    for (let i = 0; i < str.length; i += 1) {
      seed ^= str.charCodeAt(i);
      seed = Math.imul(seed, 16777619);
    }

    const nextBit = () => {
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      return (seed >>> 0) % 100 > 46;
    };

    for (let r = 0; r < grid; r += 1) {
      for (let c = 0; c < grid; c += 1) {
        const inTL = r < 8 && c < 8;
        const inTR = r < 8 && c >= grid - 8;
        const inBL = r >= grid - 8 && c < 8;
        if (inTL || inTR || inBL || r === 6 || c === 6) continue;
        mat[r][c] = nextBit();
      }
    }

    return mat;
  }, [value]);

  const cell = size / 21;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="rounded border border-slate-200 bg-white p-1"
      role="img"
      aria-label={`QR checkpoint ${value}`}
    >
      <rect width={size} height={size} fill="#ffffff" />
      {modules.map((row, r) =>
        row.map((on, c) =>
          on ? (
            <rect
              key={`${r}-${c}`}
              x={c * cell}
              y={r * cell}
              width={cell + 0.25}
              height={cell + 0.25}
              fill="#0B1F3A"
            />
          ) : null
        )
      )}
    </svg>
  );
}
