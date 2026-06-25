import { VercelRequest, VercelResponse } from '@vercel/node';
import { pool } from './db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const startDate = (req.query.start as string) || new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
  const endDate = (req.query.end as string) || new Date().toISOString();
  const clinic = (req.query.clinic as string) || 'helena maria';

  try {
    const client = await pool.connect();

    try {
      const metricsRes = await client.query(
        `SELECT * FROM dashboard_metrics 
         WHERE start_date::date <= $2::date AND end_date::date >= $1::date AND clinic = $3
         ORDER BY start_date ASC`,
        [startDate, endDate, clinic]
      );

      if (metricsRes.rows.length === 0) {
        return res.status(200).json({
          totalRevenue: 0, totalExpenses: 0, totalBudgetsCount: 0, totalAppointmentsCount: 0,
          conversionRate: 0, cancellationVolume: 0, volumePrivate: 0, volumeInsurance: 0,
          specialties: [], cashFlow: [], budgetStats: [], appointmentsByProcedure: [],
          lists: { canceled: [], pendingBudgets: [], approvedBudgets: [], private: [], insurance: [] }
        });
      }

      let totalRevenue = 0;
      let totalExpenses = 0;
      let totalBudgetsCount = 0;
      let totalApprovedBudgetsCount = 0; // Variável para acumular os aprovados
      let totalAppointmentsCount = 0;
      let cancellationVolume = 0;
      let volumePrivate = 0;
      let volumeInsurance = 0;
      let conversionRateSum = 0;
      let aggregatedCanceledPatients: any[] = [];

      const ids = metricsRes.rows.map(row => {
        totalRevenue += Number(row.total_revenue || 0);
        totalExpenses += Number(row.total_expenses || 0);
        totalBudgetsCount += Number(row.total_budgets_count || 0);
        totalApprovedBudgetsCount += Number(row.approved_budgets_count || 0); // Soma os aprovados do mês
        totalAppointmentsCount += Number(row.total_appointments_count || 0);
        cancellationVolume += Number(row.cancellation_volume || 0);
        volumePrivate += Number(row.volume_private || 0);
        volumeInsurance += Number(row.volume_insurance || 0);
        conversionRateSum += Number(row.conversion_rate || 0);
        
        if (row.canceled_patients && Array.isArray(row.canceled_patients)) {
          aggregatedCanceledPatients = [...aggregatedCanceledPatients, ...row.canceled_patients];
        }
        return row.id;
      });

      const countMonths = metricsRes.rows.length;
      const avgConversionRate = countMonths > 0 ? Number((conversionRateSum / countMonths).toFixed(2)) : 0;

      const specialtiesRes = await client.query(
        `SELECT name, SUM(value)::numeric as value, SUM(count)::integer as count
         FROM specialty_metrics
         WHERE metrics_id = ANY($1::integer[])
         GROUP BY name`,
        [ids]
      );

      const cashFlowRes = await client.query(
        `SELECT cf.month, SUM(cf.receitas)::numeric as receitas, SUM(cf.despesas)::numeric as despesas, MIN(m.start_date) as s_date
         FROM cash_flow_metrics cf
         JOIN dashboard_metrics m ON cf.metrics_id = m.id
         WHERE cf.metrics_id = ANY($1::integer[])
         GROUP BY cf.month
         ORDER BY s_date ASC`,
        [ids]
      );

      const specialties = specialtiesRes.rows.map(r => ({
        name: r.name,
        value: Number(r.value),
        count: Number(r.count)
      }));

      const cashFlow = cashFlowRes.rows.map(r => ({
        month: r.month,
        receitas: Number(r.receitas),
        despesas: Number(r.despesas)
      }));

      const dashboardPayload = {
        totalRevenue,
        totalExpenses,
        totalBudgetsCount,
        totalAppointmentsCount,
        conversionRate: avgConversionRate,
        cancellationVolume,
        volumePrivate,
        volumeInsurance,
        specialties,
        cashFlow,
        // Monta o array estruturado esperado pelo App.tsx para extrair os aprovados
        budgetStats: [{ status: 'Aprovado', count: totalApprovedBudgetsCount }], 
        appointmentsByProcedure: [],
        lists: { 
          canceled: aggregatedCanceledPatients, 
          pendingBudgets: [], approvedBudgets: [], private: [], insurance: [] 
        }
      };

      return res.status(200).json(dashboardPayload);
    } finally {
      client.release();
    }
  } catch (error: any) {
    return res.status(500).json({ error: 'Internal Server Error', details: error.message });
  }
}