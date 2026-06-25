/**
 * Contrato de dados único entre Frontend e Backend.
 * Espelhe esta interface no n8n / ERP ao mapear payloads.
 */

export interface AppointmentStatus {
  status: 'Confirmado' | 'Faltou' | 'Desmarcou' | 'Atrasado';
  count: number;
}

export interface SpecialtyData {
  name: string;
  value: number;
  count: number;
}

export interface BudgetStatus {
  status: 'Aprovado' | 'Rejeitado' | 'Em Aberto';
  count: number;
  value: number;
}

export interface CashFlowData {
  month: string;
  receitas: number;
  despesas: number;
}

export interface ProcedureVolume {
  name: string;
  count: number;
}

export interface PatientInfo {
  id: string;
  name: string;
  value?: number;
  date: string;
  status?: string;
  specialty?: string;
}

export interface DashboardMetrics {
  startDate?: string; // Adicionado para o filtro do n8n
  endDate?: string;   // Adicionado para o filtro do n8n
  totalRevenue: number;
  totalExpenses: number;
  totalBudgetsCount: number;
  totalAppointmentsCount: number;
  conversionRate: number;
  avgTicket: number;
  avgTicket30Days: number;
  avgTicketPrivate: number;
  avgTicketInsurance: number;
  cancellationVolume: number;
  volumePrivate: number;
  volumeInsurance: number;
  specialties: SpecialtyData[];
  cashFlow: CashFlowData[];
  budgetStats: BudgetStatus[];
  appointments: AppointmentStatus[];
  appointmentsByProcedure: ProcedureVolume[];
  lists: {
    canceled: PatientInfo[];
    pendingBudgets: PatientInfo[];
    approvedBudgets: PatientInfo[];
    private: PatientInfo[];
    insurance: PatientInfo[];
  };
}
