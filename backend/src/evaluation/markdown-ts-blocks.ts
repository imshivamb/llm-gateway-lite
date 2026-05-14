const BLOCK_RE =
  /```(?:typescript|ts)\s*\r?\n([\s\S]*?)```/gi;

export function extractTypeScriptBlocks(markdown: string): string[] {
  const out: string[] = [];
  for (const match of markdown.matchAll(BLOCK_RE)) {
    const body = match[1]?.trim();
    if (body) {
      out.push(body);
    }
  }
  return out;
}
