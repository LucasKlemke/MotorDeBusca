import { search as bruteForceSearch } from './bruteForce.js';
import { search as rabinKarpSearch } from './rabinKarp.js';
import { search as kmpSearch } from './kmp.js';
import { search as boyerMooreSearch } from './boyerMoore.js';

// Strategy Registry — cada entrada é uma estratégia independente com a mesma interface
export const ALGORITHMS = {
  bruteForce: {
    key: 'bruteForce',
    label: 'Força Bruta (Naive)',
    complexity: 'O(N·M)',
    fn: bruteForceSearch,
  },
  rabinKarp: {
    key: 'rabinKarp',
    label: 'Rabin-Karp',
    complexity: 'O(N+M) esperado',
    fn: rabinKarpSearch,
  },
  kmp: {
    key: 'kmp',
    label: 'KMP (Knuth-Morris-Pratt)',
    complexity: 'O(N+M) garantido',
    fn: kmpSearch,
  },
  boyerMoore: {
    key: 'boyerMoore',
    label: 'Boyer-Moore',
    complexity: 'O(N/M) melhor caso',
    fn: boyerMooreSearch,
  },
};

// Despacha para a estratégia selecionada em tempo de execução
export function runSearch(algorithmKey, text, pattern) {
  const strategy = ALGORITHMS[algorithmKey];
  if (!strategy) throw new Error(`Algoritmo desconhecido: ${algorithmKey}`);
  return strategy.fn(text, pattern);
}
