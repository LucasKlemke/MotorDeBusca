/**
 * Rabin-Karp — O(N+M) esperado com hash rolante
 * Computa o hash do padrão e desliza uma janela de hash pelo texto.
 * Verificação char a char apenas quando os hashes coincidem (evita falsos positivos).
 */
const BASE = 256;
const MOD = 1_000_003;

export function search(text, pattern) {
  const t0 = performance.now();
  const n = text.length;
  const m = pattern.length;
  const positions = [];

  if (!pattern || m === 0 || m > n) {
    return { positions, occurrences: 0, executionTime: 0, found: false, textLength: n, patternLength: m };
  }

  // Pré-computa BASE^(M-1) % MOD para remover o char da esquerda no hash rolante
  let h = 1;
  for (let i = 0; i < m - 1; i++) {
    h = (h * BASE) % MOD;
  }

  // Hash inicial do padrão e da primeira janela do texto
  let patternHash = 0;
  let windowHash = 0;
  for (let i = 0; i < m; i++) {
    patternHash = (BASE * patternHash + pattern.charCodeAt(i)) % MOD;
    windowHash = (BASE * windowHash + text.charCodeAt(i)) % MOD;
  }

  for (let i = 0; i <= n - m; i++) {
    if (patternHash === windowHash) {
      // Verifica caractere a caractere para eliminar falsos positivos
      let j = 0;
      while (j < m && text[i + j] === pattern[j]) {
        j++;
      }
      if (j === m) {
        positions.push(i);
      }
    }

    if (i < n - m) {
      // Atualiza o hash rolante: remove char da esquerda, adiciona char da direita
      windowHash = (BASE * (windowHash - text.charCodeAt(i) * h) + text.charCodeAt(i + m)) % MOD;
      if (windowHash < 0) windowHash += MOD;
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
