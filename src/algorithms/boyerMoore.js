/**
 * Boyer-Moore — O(N/M) melhor caso (sublinear)
 * Compara da direita para a esquerda e usa a heurística do mau caractere
 * para saltar posições quando encontra um mismatch.
 */
function buildBadCharTable(pattern) {
  const table = {};
  const m = pattern.length;
  for (let i = 0; i < m; i++) {
    table[pattern[i]] = i; // mantém a última ocorrência de cada char
  }
  return table;
}

export function search(text, pattern) {
  const t0 = performance.now();
  const n = text.length;
  const m = pattern.length;
  const positions = [];

  if (!pattern || m === 0 || m > n) {
    return { positions, occurrences: 0, executionTime: 0, found: false, textLength: n, patternLength: m };
  }

  const badChar = buildBadCharTable(pattern);
  let shift = 0; // deslocamento atual da janela do padrão sobre o texto

  while (shift <= n - m) {
    let j = m - 1; // começa pela direita do padrão

    // Move j para a esquerda enquanto os chars coincidem
    while (j >= 0 && pattern[j] === text[shift + j]) {
      j--;
    }

    if (j < 0) {
      // Match completo: registra posição e avança 1 para capturar ocorrências sobrepostas
      positions.push(shift);
      shift += 1;
    } else {
      // Mismatch: heurística do mau caractere — alinha o padrão com a
      // última ocorrência do char problemático, ou avança 1 se isso seria regressão
      const lastOccurrence = badChar[text[shift + j]] ?? -1;
      shift += Math.max(1, j - lastOccurrence);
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
