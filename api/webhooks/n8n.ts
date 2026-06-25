import { VercelRequest, VercelResponse } from '@vercel/node';
import { pool } from '../db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = req.headers['x-n8n-api-key'];
  if (!apiKey || apiKey !== process.env.N8N_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const payload = req.body;
    
    if (!payload.startDate || !payload.endDate || !payload.clinic) {
      return res.status(400).json({ error: 'Bad Request', details: 'startDate, endDate e clinic são obrigatórios.' });
    }

    const clinic = payload.clinic.toLowerCase().trim();
    if (clinic !== 'helena maria' && clinic !== 'jaguaribe') {
      return res.status(400).json({ error: 'Bad Request', details: 'Clínica inválida.' });
    }

    const startDate = payload.startDate;
    const endDate = payload.endDate;

    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // 1. Localiza ou cria o registro mestre do mês correspondente
      const checkQuery = `
        SELECT id FROM dashboard_metrics 
        WHERE DATE_TRUNC('month', start_date) = DATE_TRUNC('month', $1::timestamp) 
          AND clinic = $2
      `;
      const checkResult = await client.query(checkQuery, [startDate, clinic]);
      
      let metricsId: number;

      const fieldMapping: Record<string, string> = {
        totalRevenue: 'total_revenue',
        totalExpenses: 'total_expenses',
        totalBudgetsCount: 'total_budgets_count',
        totalAppointmentsCount: 'total_appointments_count',
        conversionRate: 'conversion_rate',
        cancellationVolume: 'cancellation_volume',
        volumePrivate: 'volume_private',
        volumeInsurance: 'volume_insurance',
        canceledPatients: 'canceled_patients',
        approvedBudgetsCount: 'approved_budgets_count'
      };

      if (checkResult.rows.length > 0) {
        metricsId = checkResult.rows[0].id;
        
        const updates: string[] = [];
        const updateValues: any[] = [];
        let paramIndex = 1;

        for (const [jsonKey, sqlCol] of Object.entries(fieldMapping)) {
          if (payload[jsonKey] !== undefined) {
            updates.push(`${sqlCol} = $${paramIndex}`);
            
            // CORREÇÃO CRÍTICA: Transforma objetos/arrays em string para o Postgres salvar como JSONB puro
            let val = payload[jsonKey];
            if (val !== null && typeof val === 'object') {
              val = JSON.stringify(val);
            }

            updateValues.push(val);
            paramIndex++;
          }
        }

        if (updates.length > 0) {
          updateValues.push(metricsId);
          const updateQuery = `UPDATE dashboard_metrics SET ${updates.join(', ')} WHERE id = $${paramIndex}`;
          await client.query(updateQuery, updateValues);
        }

      } else {
        const columns = ['start_date', 'end_date', 'clinic'];
        const insertValues = [startDate, endDate, clinic];
        const placeholders = ['$1', '$2', '$3'];
        let paramIndex = 4;

        for (const [jsonKey, sqlCol] of Object.entries(fieldMapping)) {
          if (payload[jsonKey] !== undefined) {
            columns.push(sqlCol);
            
            // CORREÇÃO CRÍTICA: Transforma objetos/arrays em string para o Postgres salvar como JSONB puro
            let val = payload[jsonKey];
            if (val !== null && typeof val === 'object') {
              val = JSON.stringify(val);
            }

            insertValues.push(val);
            placeholders.push(`$${paramIndex}`);
            paramIndex++;
          }
        }

        const insertQuery = `INSERT INTO dashboard_metrics (${columns.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING id`;
        const insertResult = await client.query(insertQuery, insertValues);
        metricsId = insertResult.rows[0].id;
      }

      // 2. UPSERT Inteligente para Especialidades Parciais
      if (payload.specialties !== undefined && Array.isArray(payload.specialties)) {
        for (const spec of payload.specialties) {
          if (!spec.name) continue;

          const specCheck = await client.query(
            `SELECT id FROM specialty_metrics WHERE metrics_id = $1 AND name = $2`,
            [metricsId, spec.name]
          );

          if (specCheck.rows.length > 0) {
            const specId = specCheck.rows[0].id;
            const specUpdates: string[] = [];
            const specValues: any[] = [];
            let sIdx = 1;

            if (spec.value !== undefined) {
              specUpdates.push(`value = $${sIdx}`);
              specValues.push(spec.value);
              sIdx++;
            }
            if (spec.count !== undefined) {
              specUpdates.push(`count = $${sIdx}`);
              specValues.push(spec.count);
              sIdx++;
            }

            if (specUpdates.length > 0) {
              specValues.push(specId);
              const updateSpecQuery = `UPDATE specialty_metrics SET ${specUpdates.join(', ')} WHERE id = $${sIdx}`;
              await client.query(updateSpecQuery, specValues);
            }
          } else {
            const val = spec.value !== undefined ? spec.value : 0;
            const cnt = spec.count !== undefined ? spec.count : 0;
            await client.query(
              `INSERT INTO specialty_metrics (metrics_id, name, value, count) VALUES ($1, $2, $3, $4)`,
              [metricsId, spec.name, val, cnt]
            );
          }
        }
      }

      // 3. Atualização de Fluxo de Caixa
      if (payload.cashFlow !== undefined && Array.isArray(payload.cashFlow)) {
        await client.query('DELETE FROM cash_flow_metrics WHERE metrics_id = $1', [metricsId]);
        for (const flow of payload.cashFlow) {
          await client.query(
            `INSERT INTO cash_flow_metrics (metrics_id, month, receitas, despesas) VALUES ($1, $2, $3, $4)`,
            [metricsId, flow.month, flow.receitas, flow.despesas]
          );
        }
      }

      await client.query('COMMIT');
      return res.status(200).json({ success: true, message: 'Dados incrementais integrados com sucesso!', metricsId });

    } catch (dbError) {
      await client.query('ROLLBACK');
      throw dbError;
    } finally {
      client.release();
    }
  } catch (error: any) {
    console.error('[n8n Webhook Error]:', error);
    return res.status(500).json({ error: 'Database Error', details: error.message });
  }
}