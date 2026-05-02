/**
 * KMP (Knuth-Morris-Pratt) — O(N+M) garantido
 * Usa a tabela de falhas (prefixo-sufixo) para evitar comparações redundantes.
 */
function buildFailureTable(pattern) {
  const m = pattern.length;
  const table = new Array(m).fill(0);
  let len = 0; // tamanho do maior prefixo-sufixo até i-1
  let i = 1;

  while (i < m) {
    if (pattern[i] === pattern[len]) {
      len++;
      table[i] = len;
      i++;
    } else {
      if (len !== 0) {
        // Tenta prefixo mais curto (não avança i)
        len = table[len - 1];
      } else {
        table[i] = 0;
        i++;
      }
    }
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

  const table = buildFailureTable(pattern);
  let i = 0; // índice no texto
  let j = 0; // índice no padrão

  while (i < n) {
    if (text[i] === pattern[j]) {
      i++;
      j++;
    }
    if (j === m) {
      positions.push(i - j);
      j = table[j - 1]; // continua buscando ocorrências sobrepostas
    } else if (i < n && text[i] !== pattern[j]) {
      if (j !== 0) {
        j = table[j - 1]; // reutiliza prefixo já casado
      } else {
        i++;
      }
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
