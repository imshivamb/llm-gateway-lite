export interface TraceStep {
  step: string;
  at: string;
  detail: string;
}

export function trace(step: string, detail: string): TraceStep {
  return { step, at: new Date().toISOString(), detail };
}
