/** Checks typed commands in the review quizzes of the terminal games. */
import { escapeHtml, plainQuotes } from './text';
import type { Question, Verdict } from '../types';

/** Ignores differences that do not matter: extra spaces, the kind of quotes, a last semicolon. */
export const tidy = (typed: string) =>
  plainQuotes(typed)
    .trim()
    .replace(/;$/, '')
    .replace(/'/g, '"')
    .replace(/\s+/g, ' ')
    .replace(/ ?(>>?|\|) ?/g, ' $1 ');

/** The part that names the command. For Git that is two words, like "git add". */
const nameOf = (command: string) =>
  command
    .split(' ')
    .slice(0, command.startsWith('git ') ? 2 : 1)
    .join(' ');

/**
 * Makes a `check` for a review. `known` lists the commands this game teaches.
 * A question can have `accept`, a pattern for every correct way to write the answer.
 */
export const commandCheck =
  (known: string[]) =>
  (question: Question, typed: string): Verdict => {
    const command = tidy(typed);
    if (command === tidy(question.answer) || question.accept?.test(command))
      return { result: 'right' };
    const first = command.split(' ')[0];
    if (!known.includes(first) && known.includes(first.toLowerCase()))
      return {
        result: 'free',
        message: 'Commands use small letters only. This did not use up a try.',
      };
    if (!known.includes(first) && !first.startsWith('./'))
      return {
        result: 'free',
        message: `<code>${escapeHtml(first)}</code> is not a command from this game, so check the spelling. This did not use up a try.`,
      };
    return {
      result: 'wrong',
      message:
        nameOf(command) === nameOf(tidy(question.answer))
          ? 'You have the right command. Look again at what comes after it.'
          : 'That is a real command, but not the one for this job.',
    };
  };
