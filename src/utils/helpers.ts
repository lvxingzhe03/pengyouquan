export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatTimestamp(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(
    date.getDate()
  )} ${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(
    date.getSeconds()
  )}`;
}

export function formatShortTime(date: Date = new Date()): string {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

export function generateVerifyCode(existing: Set<string>): string {
  let code = '';
  let attempts = 0;
  do {
    const part1 = Math.floor(1000 + Math.random() * 8999);
    const part2 = Math.floor(1000 + Math.random() * 8999);
    code = `${part1} ${part2}`;
    attempts += 1;
  } while (existing.has(code) && attempts < 20);
  return code;
}

export function normalizeCode(input: string): string {
  return input.replace(/\D/g, '').slice(0, 8);
}

export function generatePayNo(date: Date = new Date()): string {
  const rand = Math.floor(1000 + Math.random() * 8999);
  return `U${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(
    date.getDate()
  )}${pad2(date.getHours())}${pad2(date.getMinutes())}${rand}`;
}

export function formatExpiryDate(date: Date = new Date()): string {
  const exp = new Date(date.getTime());
  exp.setMonth(exp.getMonth() + 6);
  return formatTimestamp(exp);
}

export function formatPrize(amount: number): string {
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
}

/** Deterministic lottery result: 1st order and every 10th order guarantee ¥150 grand prize. */
export function drawLotteryPrize(nextDrawIndex: number): {
  prizeAmount: number;
  isGrandPrize: boolean;
} {
  if (nextDrawIndex === 1 || nextDrawIndex % 10 === 0) {
    return { prizeAmount: 150, isGrandPrize: true };
  }
  const smallOptions = [1, 2, 3, 5, 6.6, 8.8, 10];
  const pick = smallOptions[Math.floor(Math.random() * smallOptions.length)];
  return { prizeAmount: pick, isGrandPrize: false };
}

export function buildQrMatrix(codeStr: string, size = 19): boolean[][] {
  let seed = 0;
  for (let i = 0; i < codeStr.length; i++) {
    seed = (seed * 31 + codeStr.charCodeAt(i)) >>> 0;
  }
  const isFinder = (r: number, c: number) =>
    (r < 6 && c < 6) ||
    (r < 6 && c >= size - 6) ||
    (r >= size - 6 && c < 6);

  const matrix: boolean[][] = [];
  for (let r = 0; r < size; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < size; c++) {
      let dark = false;
      if (isFinder(r, c)) {
        const rr = r >= size - 6 ? r - (size - 6) : r;
        const cc = c >= size - 6 ? c - (size - 6) : c;
        const border = rr === 0 || rr === 5 || cc === 0 || cc === 5;
        const inner = rr >= 2 && rr <= 3 && cc >= 2 && cc <= 3;
        dark = border || inner;
      } else {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        dark = (seed & 0xff) > 118;
      }
      row.push(dark);
    }
    matrix.push(row);
  }
  return matrix;
}
