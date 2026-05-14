export interface EvaluationResult {
  coherence: number;
  completion: number;
  syntaxValidity: number;
  overallScore: number;
  /** True when Session 7 sampled evaluation runs; stub returns false. */
  sampled: boolean;
}
