function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

const DEFAULT_BASE_DELAY_MS = 500;

export async function withRetries<T>(
  label: string,
  maxRetries: number,
  run: () => Promise<T>,
): Promise<T> {
  let lastError: unknown;
  const attempts = maxRetries + 1;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await run();
    } catch (error) {
      lastError = error;
      const isLast = attempt === maxRetries;
      if (isLast) {
        break;
      }
      const delay = DEFAULT_BASE_DELAY_MS * 2 ** attempt;
      await sleep(delay);
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(`${label} failed after ${attempts} attempt(s)`);
}
