/**
 * The words that security people use, in the order that the story needs them.
 *
 * A chapter shows one with word('threat'), right after the player has seen it happen.
 * Every entry says what it means, why it matters, and an example. Most of these are ideas and not
 * commands, so there is nothing to run, and the last part stays empty.
 */
import type { Words } from '../../types';

export const words: Words = {
  // Monday
  ciphertext: [
    'What a text looks like after you encrypt it. Before that, it is called plaintext.',
    'A thief who only has the ciphertext has nothing, as long as the key is safe.',
    'plaintext:  Main gate 4417\nciphertext: ¬§ÿ¤µ7¶þ±Ø',
    '',
  ],
  'non-repudiation': [
    'They cannot say later that it was not them. A signature proves who wrote it, and that nobody changed it.',
    'Contracts and payments need it. Without it, anybody could say: "I never agreed to that."',
    'You sign for a parcel at your door. Tomorrow you cannot say that it never came.',
    '',
  ],
  'certificate authority': [
    'A company that checks who somebody is, and then vouches for them. Short: CA.',
    'Your browser comes with a list of CAs that it trusts. A self-signed certificate is not on it.',
    'A passport office. You do not know the person, but you trust who made the passport.',
    '',
  ],
  // Tuesday
  asset: [
    'Anything that is worth protecting: a computer, a list of customers, a red panda.',
    'You cannot protect something if you do not know that you have it. Every audit starts with this list.',
    'An old laptop in a drawer, with every customer on it. Nobody has written it down.',
    '',
  ],
  'attack surface': [
    'All the places where an attacker could try to get in, added together.',
    'Every open port, app and gadget makes it bigger. What is switched off cannot be attacked.',
    'A house with one door is easier to guard than a house with one door and nine windows.',
    '',
  ],
  vulnerability: [
    'A weak spot. Something that is broken, old, or set up badly.',
    'It does nothing by itself. It waits until somebody uses it.',
    'A window that does not close.',
    '',
  ],
  exploit: [
    'The trick or the program that uses a weak spot to get in.',
    'When a hole becomes public, a ready-made exploit often follows within days. That is why updates cannot wait.',
    'The thief who knows which window it is, and brings a ladder.',
    '',
  ],
  threat: [
    'Who or what could hurt you: a thief, an angry employee, a flood.',
    'You can fix a vulnerability. You cannot fix a threat. You can only be ready for it.',
    'threat:        a thief in the street\nvulnerability: your open window\nrisk:          both together',
    '',
  ],
  patch: [
    'An update that closes a hole.',
    'Most attacks use holes that were fixed long ago, on computers where nobody put the patch in.',
    'Your phone asks to restart at night. Very often, that is a patch.',
    '',
  ],
  'end of life': [
    'The maker has stopped caring for it. There will never be another patch. Short: EOL.',
    'Every hole that somebody finds from now on stays open for ever.',
    'Windows 7. It still runs, and nobody has fixed it for years.',
    '',
  ],
  // Wednesday
  'lateral movement': [
    'Going from one computer to the next, after you have got into the first.',
    'Attackers rarely land where they want to be. They start at the weakest thing, and walk.',
    'A thief climbs in through the toilet window. The jewels are not in the toilet.',
    '',
  ],
  'implicit deny': [
    'What nobody has allowed is forbidden. You do not need a rule for every bad thing.',
    'If you forget a rule, something stays closed, and somebody calls you. The other way around, nobody calls.',
    'A guest list at the door. If your name is not on it, you do not get in.',
    '',
  ],
  'compensating control': [
    'Another protection, for something that you cannot fix.',
    'Hospitals and factories are full of old machines that cannot be patched. This is how they live with them.',
    'The lock is broken, and there is no new one. So you put a guard there.',
    '',
  ],
  'screened subnet': [
    'A network between the internet and your own, for things that strangers must reach. The old name is DMZ.',
    'If somebody breaks into the website, they are in an empty room, and not in your house.',
    'The hall of a bank. Everybody may come in, and the safe is behind another door.',
    '',
  ],
  'defense in depth': [
    'More than one protection, so that one mistake is not the end.',
    'Every wall has a hole. It gets hard when an attacker needs a hole in all of them.',
    'A castle: water, then a wall, then a tower, and then a locked door.',
    '',
  ],
  'zero trust': [
    'Being inside does not make you safe. Everybody has to prove who they are, every time.',
    'Phones get stolen and passwords leak. An attacker with either of them is "inside", too.',
    'A hotel. You are a guest, and your card still only opens your own room.',
    '',
  ],
  // Thursday
  'password spraying': [
    'Trying one common password on many people, instead of many passwords on one person.',
    'No account gets locked, so it is easy to miss. It works if only one person has a bad password.',
    'finch     Larkspur2027   no\ntess      Larkspur2027   no\ndirector  Larkspur2027   yes',
    '',
  ],
  'MFA fatigue': [
    'Sending "Is this you?" to a phone again and again, until the person says yes. MFA is two-step sign-in.',
    'It got attackers into very big companies. Good systems now make you type a number that you see on the screen.',
    'Somebody rings your bell all night. In the end you open the door, only to make it stop.',
    '',
  ],
  correlation: [
    'Putting events from different logs together, so that they tell one story.',
    'Every line on its own looks harmless. Only together are they an attack.',
    'signin   04:35  password works\nphone    05:02  approved\nmail     05:06  new rule\nfirewall 05:09  blocked',
    '',
  ],
  'indicator of compromise': [
    'A trace that shows that somebody was here: an address, a file, a name. Short: IOC.',
    'You can look for it everywhere else, and send it to others, so that they can look, too.',
    '198.51.100.140\nfenwick-transfers.example',
    '',
  ],
  'root cause': [
    'The real reason, and not only what you see first.',
    'If you only remove what you see, the same thing happens again next week.',
    'You mop the floor every day. The root cause is the hole in the roof.',
    '',
  ],
  // Friday
  risk: [
    'How likely it is, together with how bad it would be.',
    'You never have time for everything. Risk tells you what comes first.',
    'Rain tomorrow: likely, and not bad.\nA meteor: very bad, and not likely.\nNeither is a big risk.',
    '',
  ],
  'risk owner': [
    'The one person who has to take care of a risk. A name, and not a department.',
    'If everybody is responsible, nobody is.',
    '"Somebody should buy milk." Tomorrow, there is no milk.',
    '',
  ],
  'chain of custody': [
    'A complete list of who had a piece of evidence, when, and what they did with it.',
    'One gap, and a court can throw it out. Even a kind little change breaks it.',
    '05:58  Priya copies the log\n06:10  You make a fingerprint\n06:12  Locked in the safe',
    '',
  ],
  'residual risk': [
    'What is left after you have done everything that makes sense. It is never zero.',
    'Somebody has to know it, and accept it in writing. "Completely safe" is always wrong.',
    'You wear a seat belt, and drive carefully. You can still have an accident.',
    '',
  ],
};
