export type CreditStatus =
  'PENDING' | 'ACCEPTED' | 'REJECTED';

export type CreditChannel =
  'ANGULAR' | 'TELEGRAM';

export interface CreditRequest {
  amount: number;
  durationMonths: number;
}

export interface CreditDecision {
  status: 'ACCEPTED' | 'REJECTED';
  reason: string;
}

export interface CreditResponse {
  reference: string;
  clientId: string;
  amount: number;
  durationMonths: number;
  status: CreditStatus;
  channel: CreditChannel;
  reason: string | null;
  createdAt: string;
  decidedAt: string | null;
  advisorId: string | null;
}
