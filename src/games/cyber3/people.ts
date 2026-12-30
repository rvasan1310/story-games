/** Who is in The Inspector, and small helpers that every chapter uses. */
import { speaker } from '../../engine/print';
import { file } from '../../engine/shell';
import { state } from '../../engine/state';

export const crane = speaker('MS CRANE', 210);
export const priya = speaker('PRIYA', 300);
export const director = speaker('THE DIRECTOR', 170);

/** Shows only the buttons that this step needs. The files on the desk are added by themselves. */
export const buttons = (...names: string[]) => {
  state.chips = ['ls', 'cat', ...names];
};
export const text = (body: string) => file(body, 'you');
export const from = (body: string) => file(body, 'priya');
