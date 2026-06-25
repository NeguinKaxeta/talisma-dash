# Dashboard Talismã Odontologia

Painel de Business Intelligence clínico que consolida indicadores operacionais e
financeiros em tempo real. Reconstruído como um projeto **React + TypeScript**
limpo, componentizado e pronto para produção — com deploy de um clique na **Vercel**.

![Stack](https://img.shields.io/badge/React-19-149eca) ![Stack](https://img.shields.io/badge/TypeScript-5.8-3178c6) ![Stack](https://img.shields.io/badge/Vite-6-646cff) ![Stack](https://img.shields.io/badge/Tailwind-4-38bdf8)

---

## ✨ Destaques

- **Interface fiel** ao dashboard original (cores, cards, gráficos e estados vazios).
- **Layout responsivo** (mobile → ultrawide) com grid adaptativo.
- **Componentização total**: cada bloco visual é um componente isolado e reutilizável.
- **Camada de dados desacoplada**: a UI nunca sabe de onde o dado vem.
- **Dois backends prontos**: Serverless Functions (Vercel) **e** servidor Express (local / VPS).
- **Integração n8n** nativa via `GET /api/metrics` e `POST /api/webhooks/n8n`.

---

## 🚀 Rodando localmente

**Pré-requisito:** Node.js 18+

```bash
npm install
cp .env.example .env   # ajuste se necessário
npm run dev            # Express + Vite em http://localhost:3000
```

> Alternativa só-frontend (sem Express): `npm run dev:vite`

---

## 🏗️ Build de produção

```bash
npm run build          # gera /dist (SPA estática)
npm run build:server   # opcional: empacota também o server Express em /dist/server.cjs
npm start              # serve a build via Express (NODE_ENV=production)
```

---

## ▲ Deploy na Vercel

O projeto já vem configurado (`vercel.json`). Basta:

1. Subir o repositório para o GitHub.
2. Importar na Vercel → ela detecta o framework **Vite** automaticamente.
3. As rotas em `/api/*.ts` viram **Serverless Functions** sem configuração extra.

Não é preciso rodar o Express na Vercel — ele existe para hosts tradicionais
(Heroku, Cloud Run, Railway, VPS). Em ambos os casos o frontend consome `/api`.

---

## 📁 Estrutura

```text
/
├── api/                      # Serverless Functions (Vercel)
│   ├── metrics.ts            # GET  /api/metrics
│   └── webhooks/n8n.ts       # POST /api/webhooks/n8n
├── server.ts                 # Servidor Express (local / hosts tradicionais)
├── vercel.json               # Config de deploy
├── schema.sql                # Schema SQL de referência
├── sample_payload.json       # Exemplo de payload do n8n
└── src/
    ├── main.tsx              # Entry point React
    ├── App.tsx               # Orquestrador da UI
    ├── types.ts              # Contrato de dados (DashboardMetrics)
    ├── utils.ts              # Helpers (cn, moeda, %, números)
    ├── data/metrics.ts       # ⭐ Fonte única de dados — troque por seu DB aqui
    ├── api/client.ts         # Cliente HTTP da API
    └── components/
        ├── SummaryCard.tsx
        ├── PatientListCard.tsx
        ├── ChartCard.tsx
        ├── DateRangePicker.tsx
        └── Charts.tsx        # Gráficos Recharts
```

---

## 🔌 Conectando dados reais

Toda a lógica de dados está concentrada em **um lugar**: `src/data/metrics.ts`.
Substitua o corpo de `generateMetrics()` por consultas ao seu banco (ou pelo
último payload recebido via webhook) mantendo o formato `DashboardMetrics`
(definido em `src/types.ts`). Nada na UI precisa mudar.

### Endpoints da API

| Método | Rota                  | Descrição                                  |
| :----- | :-------------------- | :----------------------------------------- |
| `GET`  | `/api/metrics`        | Dados do dashboard. Params: `start`, `end` |
| `POST` | `/api/webhooks/n8n`   | Recebe pushes do n8n (header `x-n8n-api-key` opcional) |

Detalhes completos de integração em [`DOCUMENTATION.md`](./DOCUMENTATION.md).

---

## 🛠️ Scripts

| Script             | Ação                                             |
| :----------------- | :----------------------------------------------- |
| `npm run dev`      | Express + Vite (HMR) em `:3000`                  |
| `npm run dev:vite` | Apenas Vite (frontend)                           |
| `npm run build`    | Build estática para `/dist`                      |
| `npm start`        | Serve a build via Express                        |
| `npm run lint`     | Type-check com `tsc --noEmit`                    |
