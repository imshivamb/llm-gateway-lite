import { Injectable, Logger } from '@nestjs/common';
import { createRequire } from 'node:module';
import { extractTypeScriptBlocks } from './markdown-ts-blocks';

const nodeRequire = createRequire(__filename);
const { parse } = nodeRequire('@typescript-eslint/parser') as {
  parse: (
    code: string,
    options?: Record<string, unknown>,
  ) => unknown;
};

@Injectable()
export class SyntaxCheckerService {
  private readonly logger = new Logger(SyntaxCheckerService.name);

  /**
   * 1 when there are no TS fenced blocks; otherwise fraction of blocks that parse.
   */
  score(markdown: string): number {
    const blocks = extractTypeScriptBlocks(markdown);
    if (blocks.length === 0) {
      return 1;
    }
    let valid = 0;
    for (const code of blocks) {
      try {
        parse(code, {
          ecmaVersion: 'latest',
          sourceType: 'module',
          loc: false,
          range: false,
          tokens: false,
          comment: false,
        });
        valid += 1;
      } catch (error) {
        this.logger.debug(
          `TS parse failed: ${(error as Error).message?.slice(0, 120)}`,
        );
      }
    }
    return valid / blocks.length;
  }
}
