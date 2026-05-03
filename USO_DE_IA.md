# Uso de Inteligência Artificial no Projeto

Este documento descreve como ferramentas de IA (Claude, Copilot) foram utilizadas durante o desenvolvimento do Motor de Busca em Documentos.

---

## 1. Prompts Principais Utilizados

### Prompt 1 — Implementação do Strategy Pattern com os algoritmos

> "Preciso implementar os algoritmos Força Bruta, Rabin-Karp, KMP e Boyer-Moore em JavaScript puro, sem usar indexOf() ou funções prontas de busca. Cada algoritmo deve ter a mesma interface: receber `(texto, padrão)` e retornar `{ positions, occurrences, executionTime, found, textLength, patternLength }`. Como posso organizar isso seguindo o Strategy Pattern?"

**O que a IA ajudou a produzir:** A IA explicou a estrutura do Strategy Pattern em JavaScript, sugeriu o uso de um objeto de registro (`ALGORITHMS`) para mapear chaves para estratégias, e ajudou a structurar a função `runSearch` que despacha para a estratégia correta em tempo de execução. Também explicou as invariantes de cada algoritmo — especialmente a tabela de falhas do KMP e a heurística bad-character do Boyer-Moore.

**O que foi ajustado manualmente:** Os algoritmos foram revisados para garantir que o `performance.now()` envolve exatamente a execução do algoritmo, não o setup. O Boyer-Moore foi corrigido para construir corretamente a tabela de deslocamento.

---

### Prompt 2 — Integração com OpenTelemetry no browser

> "Tenho uma aplicação React/Vite e preciso integrar o OpenTelemetry para registrar traces, métricas e logs de cada busca. As métricas obrigatórias são: `search_duration_ms` (histograma), `search_requests_total` (contador), `document_size_chars` (histograma). Os spans obrigatórios são: carregamento do arquivo, execução do algoritmo e formatação do resultado. Que pacotes preciso instalar e como configuro o SDK para enviar dados para um OTEL Collector local?"

**O que a IA ajudou a produzir:** A IA listou os pacotes necessários (`@opentelemetry/sdk-trace-web`, `@opentelemetry/sdk-metrics`, etc.), explicou a diferença entre `WebTracerProvider` e `BasicTracerProvider`, e mostrou como registrar o provider globalmente para que `trace.getTracer()` funcione em qualquer módulo. Também explicou a necessidade de configurar CORS no OTEL Collector para aceitar requisições do browser.

**O que foi ajustado manualmente:** A versão v2.x do `@opentelemetry/resources` não exporta mais `new Resource(...)` — usa-se `resourceFromAttributes(...)`. Isso foi descoberto ao inspecionar o código dos pacotes instalados, pois a IA não tinha conhecimento dessa API mais recente.

**Onde a IA errou:** Sugeriu inicialmente `new Resource({ [SERVICE_NAME]: '...' })` que não existe na versão instalada. Também sugeriu `PeriodicExportingMetricReader` com uma API de callback que mudou entre versões.

---

### Prompt 3 — Configuração do stack de observabilidade com Docker

> "Como configuro um docker-compose com OTEL Collector, Prometheus, Grafana Tempo e Grafana para visualizar traces e métricas de uma aplicação browser? Preciso que o Collector aceite OTLP/HTTP com CORS habilitado, que o Prometheus raspe métricas do Collector, que o Tempo receba traces via OTLP gRPC, e que o Grafana tenha as datasources já pré-configuradas."

**O que a IA ajudou a produzir:** A estrutura do `docker-compose.yml`, o esquema do `otel-collector-config.yaml` (receivers, processors, exporters e pipelines separados para traces/metrics/logs), e os arquivos de provisionamento do Grafana (datasources e dashboards via `/etc/grafana/provisioning`).

**O que foi ajustado manualmente:** A versão do `grafana/tempo` mudou o formato de configuração entre v1 e v2 — especificamente a seção `storage.trace` precisou ser ajustada. O path do arquivo de config do Tempo também foi corrigido para usar `-config.file` (com hífen duplo no Docker, mas flag único no binário).

---

### Prompt 5 — README e documentação do projeto

> "Crie um README completo para o projeto com: descrição, tabela de algoritmos com complexidade, instruções de instalação, como subir o stack Docker, variáveis de ambiente, estrutura de pastas, explicação da telemetria (traces, métricas, logs) e documentos de teste recomendados."

**O que a IA ajudou a produzir:** A estrutura completa do README, incluindo a tabela de algoritmos com complexidades, a seção de Observabilidade com a tabela de métricas e spans, as instruções de instalação em ordem lógica, e a explicação detalhada de cada painel do dashboard Grafana (o que cada gráfico representa e como interpretar os valores).

**O que foi ajustado manualmente:** Os documentos de teste foram selecionados manualmente com base no que o enunciado exigia. A explicação dos painéis foi revisada para refletir o comportamento real observado durante os testes (ex: o painel de Percentis P50/P95 exige dados recentes dos últimos 5 minutos para exibir valores).

---

### Prompt 4 — Componentes React e normalização de texto

> "Preciso de um componente React que exiba os resultados de busca com: encontrado (sim/não), número de ocorrências, posições, tempo de execução em ms, tamanho N do texto e tamanho M do padrão. Use Tailwind CSS. Também preciso de um hook `useSearch` que gerencie o estado da aplicação e dispatch para o algoritmo selecionado."

**O que a IA ajudou a produzir:** A estrutura do hook `useSearch` com `useCallback` para evitar re-renders desnecessários, o uso de `queueMicrotask` para garantir que o estado "Pesquisando..." seja renderizado antes do algoritmo síncrono bloquear a thread principal, e os componentes de UI com Tailwind.

**O que foi ajustado manualmente:** O tratamento de erro para PDFs foi refinado para distinguir entre erros de parse e erros de leitura. A normalização de texto (case insensitive) foi separada em um utilitário próprio para facilitar testes futuros.

---

## 2. O que a IA Ajudou a Aprender

- **Algoritmo KMP:** A IA explicou a construção da tabela de falhas (failure function / prefix function) de forma clara, associando ao conceito de prefixo-sufixo próprio de uma string, o que facilitou entender por que o algoritmo nunca recua no texto principal.
- **Boyer-Moore:** A heurística bad-character foi explicada com exemplos de como calcular o deslocamento máximo seguro. A IA também alertou sobre o caso especial quando o caractere ruim não aparece no padrão (deslocamento = comprimento do padrão).
- **OpenTelemetry no browser:** Entendimento da diferença entre OTLP/HTTP e OTLP/gRPC, e por que browsers precisam de OTLP/HTTP com CORS em vez de gRPC direto.
- **Strategy Pattern em JS:** Como usar um objeto de registro em vez de classes abstratas para implementar o padrão em JavaScript sem sobrecarga sintática.

---

## 3. Onde a IA Foi Genérica ou Errou

- **Versões de pacotes:** A IA frequentemente sugere APIs de versões anteriores dos pacotes. Foi necessário inspecionar o código-fonte dos pacotes instalados para descobrir as APIs corretas das versões v2.x do SDK OTel.
- **Configuração do Tempo:** A IA gerou uma configuração do Grafana Tempo com campos obsoletos (`max_bytes_per_trace`, seção `querier` com API antiga). Foi necessário consultar a documentação oficial da versão 2.4.
- **Docker networking:** A IA inicialmente sugeriu `localhost` nos endereços internos do docker-compose, quando o correto é usar o nome do serviço (ex: `tempo:4317`).
- **Suporte a PDF no browser:** A IA sugeriu usar `pdf.js` com worker thread sem considerar o problema de CORS com o worker no ambiente Vite, que exige configuração adicional.
