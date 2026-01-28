
export type Gender = 'Male' | 'Female' | 'Other';

export interface SymptomData {
  age: number;
  gender: Gender;
  symptoms: string;
  temperature?: number;
  hasCough: boolean;
  hasFatigue: boolean;
  hasHeadache: boolean;
}

export type RiskLevel = 'Low' | 'Medium' | 'High';

export interface AssessmentResult {
  riskLevel: RiskLevel;
  summary: string;
  recommendations: string[];
  suggestedAction: string;
  disclaimer: string;
}

export interface ChatMessage {
  role: 'doctor' | 'worker';
  text: string;
  imageUrl?: string;
  timestamp: Date;
}

export interface AppState {
  loading: boolean;
  result: AssessmentResult | null;
  error: string | null;
  consultationActive: boolean;
}
