declare module "virtual:legacy" {
  export interface Entry {
    name: string;
    ipa: string;
    vi: string;
    line: string;
    tr: string;
  }
  export const entries: Entry[];
  export const tasks: [string, string, string][];
  export function next(stage: number, step: number): number;
  export function suggestions(o: Pick<Entry, "name">): string[];
  export function answer(
    speaker: string,
    text: string,
  ): { line: string; tr: string; step?: number };
}
