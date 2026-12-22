import { spawnSync } from 'node:child_process';

// What git knows about the rules: every change that landed, and whether they are still the ones a table was measured on.
const RULES_PATH = 'src/rules';
const git = (...words: readonly string[]): { readonly status: number | null; readonly out: string } => {
  const { status, stdout } = spawnSync('git', words, { cwd: new URL('..', import.meta.url), encoding: 'utf8' });
  return { status, out: stdout };
};
type Change = { readonly commit: string; readonly when: string; readonly title: string };
export type History = { readonly changes: readonly Change[]; readonly unsaved: boolean; readonly isOld: (commit: string) => boolean };

const changes = (): Change[] => git('log', '--format=%h%x09%ad%x09%s', '--date=format:%Y-%m-%d %H:%M', '--', RULES_PATH).out.trim().split('\n').flatMap((line) => {
  const [commit, when, title] = line.split('\t');
  return commit === undefined || when === undefined || title === undefined ? [] : [{ commit, when, title }];
});
// A commit git does not know counts as old: better marked old than wrongly fresh.
export const historyOf = (): History => ({
  changes: changes(),
  unsaved: git('diff', '--quiet', 'HEAD', '--', RULES_PATH).status !== 0,
  isOld: (commit) => !/^[\da-f]{7,40}$/.test(commit) || git('diff', '--quiet', commit, '--', RULES_PATH).status !== 0,
});
