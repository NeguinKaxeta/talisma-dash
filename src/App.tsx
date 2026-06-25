import { useState, useEffect } from 'react';
import {
  Calendar,
  Plus,
  XCircle,
  DollarSign,
  Loader2,
  Building2,
} from 'lucide-react';
import { startOfMonth, endOfMonth } from 'date-fns';

import { fetchDashboardMetrics } from './api/client';
import { formatCurrency, formatNumber } from './utils';
import type { DashboardMetrics } from './types';

import { SummaryCard } from './components/SummaryCard';
import { PatientListCard } from './components/PatientListCard';
import { ChartCard } from './components/ChartCard';
import { DateRangePicker, type DateRange } from './components/DateRangePicker';
import {
  FinancialChart,
  SpecialtyChart,
} from './components/Charts';

export default function App() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [range, setRange] = useState<DateRange>({
    start: startOfMonth(new Date()),
    end: endOfMonth(new Date()),
  });
  
  const [clinic, setClinic] = useState<string>('helena maria');

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchDashboardMetrics(range.start, range.end, clinic, controller.signal);
        
        if (!data || (data as any).message || !data.cashFlow) {
          setMetrics({
            totalRevenue: 0,
            totalExpenses: 0,
            totalBudgetsCount: 0,
            totalAppointmentsCount: 0,
            conversionRate: 0,
            avgTicket: 0,
            avgTicket30Days: 0,
            avgTicketPrivate: 0,
            avgTicketInsurance: 0,
            cancellationVolume: 0,
            volumePrivate: 0,
            volumeInsurance: 0,
            specialties: [],
            cashFlow: [],
            budgetStats: [],
            appointments: [],
            appointmentsByProcedure: [],
            lists: { canceled: [], pendingBudgets: [], approvedBudgets: [], private: [], insurance: [] }
          });
        } else {
          setMetrics(data);
        }
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError('Não foi possível carregar os indicators.');
          console.error(err);
        }
      } finally {
        setLoading(false);
      }
    })();
    return () => controller.abort();
  }, [range, clinic]);

  if (loading && !metrics) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-brand-yellow animate-spin mx-auto mb-4" />
          <p className="text-slate-500 font-medium">Carregando painel...</p>
        </div>
      </div>
    );
  }

  if (error && !metrics) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="text-center max-w-sm">
          <XCircle className="w-10 h-10 text-rose-500 mx-auto mb-4" />
          <p className="text-slate-700 font-semibold mb-1">{error}</p>
          <p className="text-slate-400 text-sm">Verifique a conexão com a API e tente novamente.</p>
        </div>
      </div>
    );
  }

  if (!metrics) return null;

  const approved = metrics.budgetStats?.find((b) => b.status === 'Aprovado')?.count ?? 0;

  return (
    <div className="min-h-screen text-slate-900 pb-12">
      <main className="max-w-[1600px] mx-auto p-4 md:p-6 lg:p-8">
        {/* Header — Seletor de Clínica Unidade + Seletor de Período */}
        <header className="flex flex-col sm:flex-row justify-end items-end sm:items-center gap-4 mb-8">
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-slate-100 shadow-sm">
            <Building2 className="w-4 h-4 text-slate-400" />
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Unidade:</span>
            <select
              value={clinic}
              onChange={(e) => setClinic(e.target.value)}
              className="text-sm font-bold text-slate-700 bg-transparent focus:outline-none cursor-pointer pr-1"
            >
              <option value="helena maria">Helena Maria</option>
              <option value="jaguaribe">Jaguaribe</option>
            </select>
          </div>

          <DateRangePicker range={range} onChange={setRange} />
        </header>

        {/* Linha 1 — Grid Unificado de Indicadores */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <SummaryCard
            index={0}
            icon={DollarSign}
            subtitle="Receita"
            title={formatCurrency(metrics.totalRevenue)}
            description="Total faturado no mês"
            color="bg-card-emerald"
          />
          <SummaryCard
            index={1}
            icon={Calendar}
            subtitle="Agendamentos"
            title={formatNumber(metrics.totalAppointmentsCount)}
            description="Total no período"
            color="bg-card-slate"
          />
          <SummaryCard
            index={2}
            icon={Plus}
            subtitle="Orçamentos"
            title={formatNumber(metrics.totalBudgetsCount)}
            description={`${approved} aprovados`}
            color="bg-card-cream"
            textColor="text-amber-900"
            iconChip="bg-amber-900/5"
          />
          <SummaryCard
            index={3}
            icon={XCircle}
            subtitle="Cancelamentos"
            title={formatNumber(metrics.cancellationVolume)}
            description="Pacientes ausentes"
            color="bg-card-red"
          />
        </section>

        {/* Linha 2 — Desempenho financeiro */}
        <section className="mb-6">
          <ChartCard
            title="Desempenho Financeiro"
            subtitle="Receitas vs Despesas (últimos 6 meses)"
          >
            <FinancialChart data={metrics.cashFlow || []} />
          </ChartCard>
        </section>

        {/* Linha 3 — Produção por especialidade */}
        <section className="mb-6">
          <ChartCard
            title="Produção por Especialidade"
            subtitle="Total financeiro e volume de procedimentos"
          >
            <SpecialtyChart data={metrics.specialties || []} />
          </ChartCard>
        </section>

        {/* Linha 4 — Lista de Cancelamentos (ALTERADO: Ocupando largura total) */}
        <section className="w-full">
          <PatientListCard
            title="Pacientes que Cancelaram"
            patients={(metrics.lists?.canceled || []).map((patient: any) => ({
              ...patient,
              name: patient.date ? `${patient.name} — ${patient.date}` : patient.name
            }))}
            accent="rose"
            icon={XCircle}
          />
        </section>
      </main>
    </div>
  );
}