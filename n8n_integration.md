# Guia de Integração n8n — Dashboard Talismã Odontologia

Este documento explica como alimentar o dashboard com dados externos via **n8n**.

## 1. Arquitetura

```
[ ERP / Banco ] → [ n8n ] → POST /api/webhooks/n8n → [ persistência ] → GET /api/metrics → [ Dashboard React ]
```

A UI consome sempre `/api/metrics`. O n8n alimenta o backend por push (webhook)
ou o backend lê o banco diretamente (pull). A escolha é sua.

## 2. Endpoints

### Buscar métricas — `GET /api/metrics`
- **Params:** `start` (ISO date), `end` (ISO date)
- **Resposta:** objeto `DashboardMetrics` (ver `src/types.ts`)

### Webhook do n8n — `POST /api/webhooks/n8n`
- **Headers:** `Content-Type: application/json`, `x-n8n-api-key: <sua-chave>` (opcional)
- **Body:** JSON flexível — ver `sample_payload.json`

## 3. Fluxo sugerido no n8n

1. **Trigger** — `Schedule Node` (a cada 1h) ou `Webhook Node` (tempo real do ERP).
2. **HTTP Request** — busca dados brutos da clínica.
3. **Function / Set Node** — mapeia os campos do ERP para o schema `DashboardMetrics`.
4. **HTTP Request (POST)** — envia para `https://seu-app.vercel.app/api/webhooks/n8n`.

### Exemplo de mapeamento (JSON Body do node HTTP Request)

```json
{
  "action": "UPDATE_METRICS",
  "data": {
    "totalRevenue": {{ $node["ERP"].json["faturamento"] }},
    "conversionRate": {{ $node["ERP"].json["tx_conversao"] }},
    "totalAppointmentsCount": {{ $node["ERP"].json["agendamentos"] }}
  }
}
```

## 4. Persistência

No arquivo `api/webhooks/n8n.ts` (Vercel) ou no handler equivalente em
`server.ts` (Express), substitua o `console.log` por uma gravação em banco
de dados ou cache. Em seguida, faça `src/data/metrics.ts` ler esse mesmo
armazenamento, de modo que `GET /api/metrics` reflita o último push.

## 5. Segurança

- Defina `N8N_API_KEY` no ambiente e o webhook passa a exigir o header
  `x-n8n-api-key` correspondente.
- Para proteger `/api/metrics`, adicione um middleware JWT em `server.ts`
  (ou validação de token nas Serverless Functions).
- Mantenha todas as URLs e chaves no `.env` — nunca no código.
