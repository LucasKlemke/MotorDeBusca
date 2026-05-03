# Motor de Busca em Documentos

Aplicação web para pesquisa de palavras e trechos em documentos de texto, implementando quatro algoritmos de substring search com observabilidade via OpenTelemetry.

## Algoritmos Implementados

| Algoritmo | Complexidade | Estratégia |
|-----------|-------------|------------|
| Força Bruta (Naive) | O(N·M) pior caso | Compara caractere a caractere em cada posição |
| Rabin-Karp | O(N+M) esperado | Hash rolante para evitar comparações desnecessárias |
| KMP (Knuth-Morris-Pratt) | O(N+M) garantido | Tabela de falhas (failure function) para nunca recuar no texto |
| Boyer-Moore | O(N/M) melhor caso | Heurística bad-character, busca da direita para a esquerda |

## Funcionalidades

- Upload de arquivos `.txt` e `.pdf`
- Seleção do algoritmo via dropdown (Strategy Pattern em runtime)
- Busca com ou sem distinção de maiúsculas/minúsculas
- Exibe: encontrado?, número de ocorrências, posições (índices), tempo (ms), N e M
- Telemetria completa com OpenTelemetry: traces, métricas e logs
- Dashboard Grafana pré-configurado

## Pré-requisitos

- [Node.js](https://nodejs.org/) >= 18
- [Docker](https://docs.docker.com/get-docker/) e Docker Compose (para o stack de observabilidade)

## Instalação e execução

### 1. Instalar dependências

```bash
npm install
```

### 2. Subir o stack de observabilidade

```bash
cd docker
docker compose up -d
```

Isso inicia:
- **OTEL Collector** na porta `4318` (recebe dados do browser via OTLP/HTTP)
- **Prometheus** na porta `9090`
- **Grafana Tempo** na porta `3200` (traces)
- **Grafana** na porta `3000` (dashboards)

> Aguarde ~10 segundos para todos os serviços ficarem prontos.

### 3. Iniciar a aplicação

```bash
# Na raiz do projeto
npm run dev
```

Acesse: [http://localhost:5173](http://localhost:5173)

### 4. Acessar o dashboard

Acesse o Grafana em [http://localhost:3000](http://localhost:3000).

O dashboard **Motor de Busca — Observabilidade** estará disponível automaticamente na pasta "Motor de Busca". Ele exibe:
- Tempo médio de busca por algoritmo
- Distribuição de buscas por algoritmo
- Taxa de buscas ao longo do tempo
- Percentis P50 e P95 de duração
- Comparação visual entre algoritmos

## Variáveis de ambiente

| Variável | Padrão | Descrição |
|----------|--------|-----------|
| `VITE_OTEL_ENDPOINT` | `http://localhost:4318` | Endpoint do OTEL Collector |

Para alterar, crie um arquivo `.env.local`:

```env
VITE_OTEL_ENDPOINT=http://meu-collector:4318
```

## Estrutura do projeto

```
motorDeBusca/
├── src/
│   ├── algorithms/         # Estratégias de busca (Strategy Pattern)
│   │   ├── bruteForce.js
│   │   ├── kmp.js
│   │   ├── rabinKarp.js
│   │   ├── boyerMoore.js
│   │   └── index.js        # Registry + função runSearch
│   ├── telemetry/
│   │   ├── index.js        # Inicialização do SDK OTel (tracer, meter, logger)
│   │   └── instrumentation.js  # Helpers para instrumentar buscas e carregamento
│   ├── components/         # Componentes React
│   ├── hooks/
│   │   └── useSearch.js    # Hook principal (estado + telemetria)
│   ├── services/
│   │   └── pdfParser.js    # Extração de texto de PDFs
│   └── utils/
│       └── textNormalizer.js
├── docker/
│   ├── docker-compose.yml
│   ├── otel-collector-config.yaml
│   ├── prometheus.yml
│   ├── tempo.yaml
│   └── grafana/
│       ├── provisioning/   # Datasources e dashboards pré-configurados
│       └── dashboards/     # JSON do dashboard
├── USO_DE_IA.md            # Documentação de uso de IA
└── README.md
```

## Observabilidade

A aplicação emite telemetria para cada operação de busca:

### Traces (via Grafana Tempo)

Cada busca gera um trace com os spans:
- `file.load` — carregamento e parse do arquivo
- `search.execute` — span pai da busca
  - `search.normalize` — normalização do texto/padrão
  - `search.algorithm` — execução do algoritmo selecionado
  - `search.format_result` — registro de métricas e formatação

### Métricas (via Prometheus)

| Métrica | Tipo | Labels |
|---------|------|--------|
| `search_duration_ms` | Histograma | `algorithm`, `found` |
| `search_requests_total` | Counter | `algorithm`, `found` |
| `document_size_chars` | Histograma | `algorithm` |

### Logs

- **Início da busca:** algoritmo, N (tamanho do texto), M (tamanho do padrão)
- **Fim da busca:** número de ocorrências, tempo de execução

## Painéis do Dashboard

### Visão Geral

**Tempo Médio de Busca por Algoritmo (ms)**
Gráfico de barras comparando a média de tempo de execução de cada algoritmo ao longo do intervalo selecionado. Calculado dividindo a soma total de duração pelo número de buscas (`increase(sum) / increase(count)`). Útil para comparar eficiência geral entre algoritmos.

**Distribuição de Buscas por Algoritmo**
Gráfico de rosca mostrando a proporção de buscas realizadas com cada algoritmo nas últimas 24h. Revela qual algoritmo está sendo mais usado — útil para ver o comportamento de uso real.

### Séries Temporais

**Taxa de Buscas ao Longo do Tempo**
Linha temporal mostrando quantas buscas por segundo foram feitas com cada algoritmo (separadas por `found=true/false`). Picos indicam sessões de uso intenso; o label `found` permite ver a taxa de buscas que encontraram resultados vs. as que não encontraram.

**Percentis de Duração (P50 / P95)**
Painel stat mostrando o P50 (mediana) e P95 (95° percentil) de cada algoritmo. O P95 é o tempo que 95% das buscas ficam abaixo — revela o "pior caso real" excluindo outliers. Valores em vermelho indicam latências acima de 10ms; amarelo acima de 1ms.

### Documentos

**Tamanho Mediano dos Documentos por Algoritmo**
Mostra o tamanho mediano (em caracteres) dos documentos buscados por cada algoritmo ao longo do tempo. Ajuda a correlacionar tamanho do documento com tempo de execução.

**Comparação: Tempo Médio Atual por Algoritmo**
Stat card com fundo colorido (verde/amarelo/vermelho por threshold) mostrando o tempo médio atual de cada algoritmo. Comparação rápida e visual: verde = abaixo de 100ms, amarelo = 100–500ms, vermelho = acima de 500ms.

## Parando o stack

```bash
cd docker
docker compose down
```

## Documentos de teste recomendados

Os documentos a seguir são de domínio público e ideais para testar a aplicação:

- **Bíblia** (~4 MB) — excelente para testar performance com N grande
- **Os Lusíadas** — testa suporte a caracteres especiais e acentuação
- **A Catedral e o Bazar** (Eric S. Raymond) — disponível em catb.org/~esr/writings/cathedral-bazaar/
- Qualquer obra de domínio público em formato TXT
