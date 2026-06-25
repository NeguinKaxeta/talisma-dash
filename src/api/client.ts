import type { DashboardMetrics } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

export async function fetchDashboardMetrics(
  start: Date,
  end: Date,
  clinic: string,
  signal?: AbortSignal,
): Promise<DashboardMetrics> {
  
  // CORREÇÃO: Formata a data local como YYYY-MM-DD ignorando conversões UTC e impedindo o calendário de andar sozinho
  const formatLocalDate = (date: Date) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const params = new URLSearchParams({
    start: formatLocalDate(start),
    end: formatLocalDate(end),
    clinic,
  });

  const response = await fetch(`${API_BASE}/api/metrics?${params.toString()}`, {
    headers: { 'Content-Type': 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Falha ao buscar métricas (HTTP ${response.status})`);
  }

  return response.json();
}

export async function triggerN8nWorkflow(data: unknown) {
  const response = await fetch(`${API_BASE}/api/webhooks/n8n`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return response.json();
}