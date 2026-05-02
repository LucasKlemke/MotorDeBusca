/**
 * Força Bruta (Naive Search) — O(N·M) pior caso
 * Compara o padrão com cada posição possível do texto, caractere a caractere.
 */
export function search(text, pattern) {
  const t0 = performance.now();
  const n = text.length;
  const m = pattern.length;
  const positions = [];

  if (!pattern || m === 0 || m > n) {
    return { positions, occurrences: 0, executionTime: 0, found: false, textLength: n, patternLength: m };
  }

  for (let i = 0; i <= n - m; i++) {
    let j = 0;
    while (j < m && text[i + j] === pattern[j]) {
      j++;
    }
    if (j === m) {
      positions.push(i);
    }
  }

  const t1 = performance.now();
  return {
    positions,
    occurrences: positions.length,
    executionTime: t1 - t0,
    found: positions.length > 0,
    textLength: n,
    patternLength: m,
  };
}
