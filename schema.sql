-- 1. Tabela Principal: Armazena a linha mestra de cada Snapshot enviado pelo n8n
CREATE TABLE IF NOT EXISTS dashboard_metrics (
    id SERIAL PRIMARY KEY,
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE NOT NULL,
    total_revenue DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    total_expenses DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    total_budgets_count INT NOT NULL DEFAULT 0,
    total_appointments_count INT NOT NULL DEFAULT 0,
    conversion_rate DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    cancellation_volume INT NOT NULL DEFAULT 0,
    volume_private INT NOT NULL DEFAULT 0,
    volume_insurance INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabela Auxiliar: Produção por Especialidade (Gráfico)
CREATE TABLE IF NOT EXISTS specialty_metrics (
    id SERIAL PRIMARY KEY,
    metrics_id INT REFERENCES dashboard_metrics(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    value DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    count INT NOT NULL DEFAULT 0
);

-- 3. Tabela Auxiliar: Desempenho do Fluxo de Caixa (Gráfico de Linhas/Barras)
CREATE TABLE IF NOT EXISTS cash_flow_metrics (
    id SERIAL PRIMARY KEY,
    metrics_id INT REFERENCES dashboard_metrics(id) ON DELETE CASCADE,
    month VARCHAR(10) NOT NULL, -- Ex: 'Jan', 'Fev'
    receitas DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    despesas DECIMAL(12, 2) NOT NULL DEFAULT 0.00
);

-- 4. Criando Índices para as buscas ficarem ultra rápidas no Dashboard
CREATE INDEX IF NOT EXISTS idx_metrics_dates ON dashboard_metrics (start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_specialty_metrics_id ON specialty_metrics (metrics_id);
CREATE INDEX IF NOT EXISTS idx_cash_flow_metrics_id ON cash_flow_metrics (metrics_id);


-- =========================================================================
-- MANTENDO O SCHEMA ORIGINAL DO PROJETO (Tabelas Clínicas Unitárias)
-- Caso no futuro você queira que o sistema registre paciente por paciente
-- =========================================================================

CREATE TABLE IF NOT EXISTS faturamento (
    id SERIAL PRIMARY KEY,
    valor DECIMAL(12, 2) NOT NULL,
    tipo_pagamento VARCHAR(50),   -- 'Particular' | 'Convênio'
    especialidade VARCHAR(100),
    data_fat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS agendamentos (
    id SERIAL PRIMARY KEY,
    status VARCHAR(50),           -- 'Confirmado' | 'Faltou' | 'Cancelado'
    procedimento VARCHAR(100),
    paciente_id INT,
    data_agendamento TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS orcamentos (
    id SERIAL PRIMARY KEY,
    valor_total DECIMAL(12, 2) NOT NULL,
    status VARCHAR(50),           -- 'Aprovado' | 'Rejeitado' | 'Em Aberto'
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_aprovacao TIMESTAMP
);