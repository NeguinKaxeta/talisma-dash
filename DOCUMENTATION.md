# Documentação Técnica: Dashboard Talismã Odontologia

## 1. Visão Geral do Projeto

### Objetivo
O Dashboard Talismã Odontologia é uma ferramenta de inteligência de negócios (BI) de nível clínico, projetada para consolidar indicadores operacionais e financeiros em tempo real.

### Arquitetura Geral
A solução utiliza o padrão **Full-Stack Separated (FSS)**:
- **Frontend**: React 18 com Vite, Tailwind CSS para UI e Recharts para visualizações.
- **Backend (Runtime)**: Express.js (TypeScript) operando como middleware de dados e proxy de integração.
- **Camada de Integração**: Pronto para n8n via Webhooks RESTful.

### Tecnologias
- **React 18 + TypeScript**: UI reativa e tipos seguros.
- **Express + tsx/esbuild**: Servidor robusto com build otimizada.
- **Tailwind CSS + Lucide Icons**: Design system consistente e performático.
- **Recharts**: Renderização de gráficos via SVG.

---

## 2. Estrutura do Projeto

### Hierarquia de Pastas
```text
/
├── server.ts             # Entry point do Backend (API & Webhooks)
├── package.json          # Scripts de Build e Dependências
├── .env.example          # Modelo de variáveis de ambiente
├── n8n_integration.md    # Guia rápido de n8n
├── /src
│   ├── main.tsx          # Entry point do React
│   ├── App.tsx           # Orquestrador da UI
│   ├── types.ts          # Definições globais de interfaces
│   ├── utils.ts          # Helpers de formatação e CSS
│   ├── /api
│   │   └── client.ts     # Cliente de consumo da API interna/n8n
│   ├── /components       # Componentes desacoplados (SummaryCard, etc)
```

### Funções Críticas
- **`server.ts`**: Gerencia as rotas de API `/api/metrics` e o receptor de webhooks do n8n.
- **`src/api/client.ts`**: Isola as chamadas `fetch`, permitindo trocar a URL base para um servidor externo ou instância de n8n sem tocar na UI.
- **`src/types.ts`**: Contrato de dados único que deve ser espelhado no n8n.

---

## 3. Schema de Dados (Database Architecture)

Embora o sistema utilize geradores dinâmicos para demonstração, o schema abaixo define a estrutura necessária para persistência SQL/NoSQL.

### Entidades Principais (ERD)

```mermaid
erDiagram
    METRICAS {
        float totalRevenue
        float totalExpenses
        int totalBudgets
        float conversionRate
    }
    APPOINTMENT {
        string status
        int count
        datetime date
    }
    BUDGET {
        string status
        float value
        datetime created_at
    }
    CASHFLOW {
        string month
        float receitas
        float despesas
    }
```

### Dicionário de Dados (Payload JSON)
| Campo | Tipo | Descrição | Origem |
| :--- | :--- | :--- | :--- |
| `totalRevenue` | Float | Soma de orçamentos aprovados | DB: `budgets.value` onde `status='Aprovado'` |
| `conversionRate` | Float | (Aprovados / Total) * 100 | Calculado |
| `specialties` | Array | Lista de faturamento por especialidade | DB: `appointments` group by `specialty` |

---

## 4. API e Integrações

### Endpoints
#### 1. Get Dashboard Data
- **Endpoint**: `GET /api/metrics`
- **Headers**: `Content-Type: application/json`
- **Query Params**: `start` (string), `end` (string)
- **Response (200 OK)**:
```json
{
  "totalRevenue": 125000,
  "volumePrivate": 42,
  "cashFlow": [...],
  "specialties": [...]
}
```

#### 2. n8n Push Webhook
- **Endpoint**: `POST /api/webhooks/n8n`
- **Descrição**: Permite que o n8n envie atualizações de status ou dados processados.
- **Auth**: Recomenda-se Header `x-n8n-api-key`.

---

## 5. Hub de Integração n8n

### Fluxo Sugerido (n8n Node Workflow)
1. **Trigger**: `Schedule Node` (a cada 1 hora) ou `Webhook Node` (real-time do ERP).
2. **HTTP Request**: Busca dados brutos da clínica.
3. **Function Node**: Mapeia os dados do ERP para o schema `DashboardMetrics`.
4. **HTTP Request (POST)**: Envia para `https://dashboard-url.com/api/webhooks/n8n`.

### Schema de Mapeamento (Mapping)
No n8n, utilize a seguinte estrutura para o `JSON Body`:
```json
{
  "action": "UPDATE_METRICS",
  "data": {
    "totalRevenue": {{$node["ERP"].json["faturamento"]}},
    "conversionRate": {{$node["ERP"].json["tx_conversao"]}}
  }
}
```

---

## 6. Regras de Negócio

1. **Cálculo de Receita**: Apenas orçamentos com status `Aprovado` compõem a métrica `totalRevenue`.
2. **Taxa de Conversão**: Definida como a proporção entre convites para tratamento e tratamentos iniciados no período selecionado.
3. **Filtragem**: Toda consulta (`start`, `end`) deve ser inclusiva, considerando do início do dia `start` até o fim do dia `end`.

---

## 7. Guia de Manutenção e Expansão

### Como adicionar um novo KPI:
1. Adicione a propriedade em `src/types.ts`.
2. Atualize a função `generateArchitectureData` (ou a consulta ao banco) no `server.ts`.
3. Adicione um novo `SummaryCard` no `App.tsx` passando a nova propriedade.

### Deploy
A aplicação está pronta para ambientes como Heroku, Cloud Run ou Vercel.
- Rodar `npm run build` gera a pasta `dist/`.
- O servidor é iniciado via `npm start`.

---

## 8. Segurança e Auditoria

- **Auth Strategy**: Middleware JWT pode ser adicionado em `server.ts` para proteger as rotas `/api`.
- **Secrets**: Todas as URLs de webhooks de n8n e chaves de API devem residir exclusivamente no `.env`.
- **Sanitização**: O client-side não executa query strings diretamente, prevenindo injections básicos.

---
*Documentação gerada em formato modular para handoff técnico de alta performance.*
