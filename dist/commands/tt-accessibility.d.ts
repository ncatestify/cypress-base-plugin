import type { ElementContext, Result, RunOptions } from 'axe-core';
export declare const formatViolations: (violations: Result[]) => string;
export declare const ttAccessibility: (context?: ElementContext, options?: RunOptions) => void;
