import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Cell,
} from 'recharts';
import { formatCurrency } from '../utils';
import type { CashFlowData, SpecialtyData, ProcedureVolume } from '../types';

const tooltipStyle = {
  borderRadius: 14,
  border: 'none',
  boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.12)',
  fontSize: 13,
} as const;

/** Receitas vs Despesas + linha de tendência */
export function FinancialChart({ data }: { data: CashFlowData[] }) {
  return (
    <div className="h-[360px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 8, left: -8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }}
          />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(v: number, name) => [formatCurrency(v), name]}
            cursor={{ fill: '#f8fafc' }}
          />
          <Legend verticalAlign="top" align="center" iconType="circle" wrapperStyle={{ paddingBottom: 24 }} />
          <Bar dataKey="receitas" name="Receita" fill="#10b981" radius={[4, 4, 0, 0]} barSize={26} />
          <Bar dataKey="despesas" name="Despesa" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={26} />
          <Line
            type="monotone"
            dataKey="receitas"
            name="Tendência"
            stroke="#f4e12e"
            strokeWidth={3}
            dot={false}
            activeDot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Particular vs Convênio */
export function PrivateVsInsuranceChart({
  privateVolume,
  insuranceVolume,
}: {
  privateVolume: number;
  insuranceVolume: number;
}) {
  const data = [
    { type: 'Particular', value: privateVolume },
    { type: 'Convênio', value: insuranceVolume },
  ];
  return (
    <div className="flex-1 min-h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
          <XAxis dataKey="type" axisLine={false} tickLine={false} tick={{ fontSize: 13, fontWeight: 700, fill: '#334155' }} />
          <YAxis hide />
          <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={tooltipStyle} />
          <Bar dataKey="value" radius={[12, 12, 0, 0]} barSize={64}>
            <Cell fill="#f4e12e" />
            <Cell fill="#1a1a1a" />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Atendimentos por Procedimento (barras horizontais) */
export function ProcedureChart({ data }: { data: ProcedureVolume[] }) {
  const palette = ['#fde68a', '#fcd34d', '#fbbf24', '#f59e0b', '#d97706'];
  return (
    <div className="h-[230px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 16, right: 16 }}>
          <XAxis type="number" hide />
          <YAxis
            dataKey="name"
            type="category"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#64748b', fontSize: 12, fontWeight: 700 }}
            width={96}
          />
          <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={tooltipStyle} />
          <Bar dataKey="count" radius={[0, 8, 8, 0]} barSize={22}>
            {data.map((_, i) => (
              <Cell key={i} fill={palette[i % palette.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Produção por Especialidade */
export function SpecialtyChart({ data }: { data: SpecialtyData[] }) {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 8, left: -8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }}
          />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
          <Tooltip
            cursor={{ fill: '#f8fafc' }}
            contentStyle={tooltipStyle}
            formatter={(v: number) => [formatCurrency(v), 'Valor Total']}
          />
          <Bar dataKey="value" name="Valor Total" fill="#f4e12e" radius={[6, 6, 0, 0]} barSize={56} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
