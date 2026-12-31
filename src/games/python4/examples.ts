/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
  '%': [
    'print(17 % 5)',
    'Shows 2, because 5 goes into 17 three times, and 2 is left.',
    'You want every second, third or tenth one, or you want to know if a number is even.',
  ],
  '//': [
    'print(17 // 5)',
    'Shows: 3',
    'You want to know how many whole ones fit, like boxes for eggs.',
  ],
  'range(1, 31)': [
    'for day in range(1, 4):\n    print(day)',
    'Shows 1, 2 and 3, but not 4.',
    'You count for people, and people start at 1.',
  ],
  break: [
    'for n in [5, 8, 9]:\n    if n > 6:\n        print(n)\n        break',
    'Shows 8, and does not look at the 9.',
    'You have found what you were looking for.',
  ],
  continue: [
    'for name in ["Ada", "", "Bo"]:\n    if name == "":\n        continue\n    print(name)',
    'Shows Ada and Bo, and skips the empty one.',
    'Some of the data is no good, and you want to go on with the rest.',
  ],
  'while True': [
    'n = 1\nwhile True:\n    n = n * 2\n    if n > 20:\n        break\nprint(n)',
    'Shows: 32',
    'You do not know how many rounds it takes, like in a menu or a game.',
  ],
  'print(end="")': [
    'print("Loading", end="")\nprint("...")',
    'Shows: Loading...',
    'You put a line together from several pieces.',
  ],
  'loop in a loop': [
    'for a in [1, 2]:\n    for b in [10, 20]:\n        print(a * b)',
    'Shows 10, 20, 20 and 40.',
    'Every one of these has to meet every one of those.',
  ],
  'sky[1][2]': [
    'seats = [["Ada", "Bo"], ["Cy", "Di"]]\nprint(seats[1][0])',
    'Shows: Cy',
    'Your data is a table, a map or a board.',
  ],
  'random.randint()': [
    'import random\n\nprint(random.randint(1, 100))',
    'Shows a number from 1 to 100, and another one the next time.',
    'You need a die, a secret number or a surprise.',
  ],
  'random.choice()': [
    'import random\n\nprint(random.choice(["left", "right"]))',
    'Shows left or right.',
    'A computer player has to do something, or somebody has to win a prize.',
  ],
  'counting tries': [
    'tries = 0\nwhile tries < 3:\n    tries = tries + 1\n    print("try", tries)',
    'Shows try 1, try 2 and try 3.',
    'A phone locks itself after too many wrong codes.',
  ],
  'for i in range(len())': [
    'names = ["Ada", "Bo"]\nfor i in range(len(names)):\n    print(i, names[i])',
    'Shows 0 Ada, and then 1 Bo.',
    'You need to know where something is, and not only what it is.',
  ],
  'a, b = b, a': [
    'a = 1\nb = 2\na, b = b, a\nprint(a, b)',
    'Shows: 2 1',
    'Two things have to change places, like in every sort.',
  ],
  'sort it yourself': [
    'n = [2, 1]\nif n[1] < n[0]:\n    n[0], n[1] = n[1], n[0]\nprint(n)',
    'Shows: [1, 2]',
    'Somebody asks you in an interview. In real work, use sorted().',
  ],
  'low, high, middle': [
    'keys = [2, 5, 9]\nmiddle = len(keys) // 2\nprint(keys[middle])',
    'Shows 5. If you want the 9, you never have to look at the 2.',
    'A sorted list is so long that you cannot look at everything.',
  ],
  'a function that calls itself': [
    'def stars(n):\n    if n == 0:\n        return ""\n    return "*" + stars(n - 1)\n\nprint(stars(4))',
    'Shows: ****',
    'Your data has the same shape inside itself, like folders.',
  ],
  'the way out': [
    'def count(n):\n    if n > 3:\n        return\n    print(n)\n    count(n + 1)\n\ncount(1)',
    'Shows 1, 2 and 3. At 4, it goes home.',
    'You write a function that calls itself. Write this part first.',
  ],
};
