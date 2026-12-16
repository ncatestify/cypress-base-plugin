export interface Hop {
    url: string;
    status: number;
}
export declare const MAX_HOPS = 10;
/**
 * Returns what is wrong with a redirect chain that has to end on https,
 * or null if it is fine.
 */
export declare const findRedirectProblem: (hops: Hop[]) => string | null;
