import { format, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { DashboardMetrics } from '../types';

/**
 * Gerador de dados de arquitetura (placeholder estrutural).
 *
 * Esta é a ÚNICA fonte de dados de demonstração. Para conectar a um banco
 * real ou ao n8n, substitua o corpo desta função por consultas SQL/NoSQL
 * ou por uma leitura do payload recebido via webhook — mantendo o mesmo
 * formato de retorno (DashboardMetrics).
 *
 * Os números base reproduzem o painel de referência (mês corrente):
 *  - 253 agendamentos · 87 orçamentos (45 aprovados) · 52,9% conversão
 *  - 15 cancelamentos · R$ 129.166,67 de receita
 *  - 43 atendimentos particulares · 59 por convênio
 */
export function generateMetrics(startDate: Date, endDate: Date): DashboardMetrics {
  const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
  const multiplier = Math.max(diffDays / 30, 0.2);

  const r = (base: number) => Math.round(base * multiplier);
  const cur = (base: number) => Math.round(base * multiplier * 100) / 100;

  const cashFlow = Array.from({ length: 6 }).map((_, i) => {
    const monthDate = subMonths(endDate, 5 - i);
    return {
      month: format(monthDate, 'MMM', { locale: ptBR }),
      receitas: 125000 + Math.round(Math.sin(i * 1.1) * 14000),
      despesas: 72000 + Math.round(Math.cos(i * 0.9) * 7000),
    };
  });

  return {
    totalRevenue: cur(129166.67),
    totalExpenses: cur(89000),
    totalBudgetsCount: r(87),
    totalAppointmentsCount: r(253),
    conversionRate: 52.9,
    avgTicket: 2777,
    avgTicket30Days: 2915,
    avgTicketPrivate: 3800,
    avgTicketInsurance: 1200,
    cancellationVolume: r(15),
    volumePrivate: r(43),
    volumeInsurance: r(59),
    specialties: [
      { name: 'Implante', value: cur(45000), count: r(12) },
      { name: 'Ortodontia', value: cur(38000), count: r(15) },
    ],
    cashFlow,
    budgetStats: [
      { status: 'Aprovado', count: r(45), value: cur(125000) },
      { status: 'Em Aberto', count: r(30), value: cur(64000) },
      { status: 'Rejeitado', count: r(12), value: cur(34000) },
    ],
    appointments: [
      { status: 'Confirmado', count: r(142) },
      { status: 'Faltou', count: r(15) },
    ],
    appointmentsByProcedure: [
      { name: 'Limpeza', count: r(65) },
      { name: 'Restauração', count: r(48) },
    ],
    lists: {
      canceled: [],
      pendingBudgets: [],
      approvedBudgets: [],
      private: [],
      insurance: [],
    },
  };
}
