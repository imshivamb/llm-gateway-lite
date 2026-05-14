import { Injectable } from '@nestjs/common';
import type { TaskType } from './routing.types';

const DEBUG_HINTS = [
  'stack trace',
  'stacktrace',
  'traceback',
  'exception',
  'error:',
  'segmentation fault',
  'econnrefused',
  'undefined is not',
  'cannot read propert',
  'typeerror',
  'syntaxerror',
  'referenceerror',
  'failing test',
  'test failed',
  "doesn't work",
  'does not work',
  'not working',
  'bug in',
  'debugger',
  'gdb',
  'core dump',
];

const FAST_HINTS = [
  'tl;dr',
  'tl dr',
  'in one sentence',
  'one sentence',
  'very briefly',
  'quick answer',
  'short answer',
  'just say',
];

const LONG_CONTEXT_HINTS = [
  'entire conversation',
  'full transcript',
  'full log',
  'wall of text',
  'summarize the following',
  'below is the',
  'pasted below',
  'here is the full',
  'long document',
  'token limit',
  'too long',
];

const ARCH_HINTS = [
  'system design',
  'architecture',
  'microservice',
  'event driven',
  'kafka',
  'scalability',
  'high availability',
  'cap theorem',
  'tradeoff',
  'trade-off',
  'nfr',
  'adr',
  'c4 model',
  'bounded context',
];

const CODE_HINTS = [
  'implement',
  'refactor',
  'typescript',
  'javascript',
  'write a function',
  'write a class',
  'write a script',
  'npm package',
  'unit test',
  'interface ',
  'type ',
  'class ',
  'def ',
  'public static void',
];

@Injectable()
export class TaskClassifierService {
  classify(raw: string): TaskType {
    const text = normalize(raw);
    if (!text) {
      return 'general_chat';
    }
    if (matchesAny(text, DEBUG_HINTS)) {
      return 'debugging';
    }
    if (matchesAny(text, FAST_HINTS)) {
      return 'fast_response';
    }
    if (matchesAny(text, LONG_CONTEXT_HINTS)) {
      return 'long_context';
    }
    if (matchesAny(text, ARCH_HINTS)) {
      return 'architecture_design';
    }
    if (matchesAny(text, CODE_HINTS)) {
      return 'code_generation';
    }
    return 'general_chat';
  }
}

function normalize(raw: string): string {
  return raw.toLowerCase().replace(/\s+/g, ' ').trim();
}

function matchesAny(haystack: string, needles: string[]): boolean {
  return needles.some((n) => haystack.includes(n));
}
