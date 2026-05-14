export interface EvaluationResult {
  coherence: number;
  completion: number;
  syntaxValidity: number;
  overallScore: number;
  /** True when external judge + syntax ran (eligible for DB persistence). */
  sampled: boolean;
}
