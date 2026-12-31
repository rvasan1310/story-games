/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
  'input()': [
    'name = input("Name? ")\nprint("Hi " + name)',
    'If you type Ada, it shows: Hi Ada',
    'The program needs to know something that only a person can tell it.',
  ],
  '.strip() and .lower()': [
    'text = "  YES "\nprint(text.strip().lower())',
    'Shows: yes',
    'People type spaces and capitals, and you want to compare what they typed.',
  ],
  'text[0]': [
    'word = "Python"\nprint(word[0], word[-1])',
    'Shows: P n',
    'You need the first or the last one, like the newest message.',
  ],
  'text[0:4]': [
    'date = "2026-12-29"\nprint(date[0:4])',
    'Shows: 2026',
    'You want one part of a text, or the first few items of a list.',
  ],
  '"a" in text': [
    'email = "ada@home.org"\nprint("@" in email)',
    'Shows: True',
    'You want to check for something, like an @ in an email address.',
  ],
  'len()': [
    'print(len("Python"), len([4, 8]))',
    'Shows: 6 2',
    'A password must have at least 8 letters, or you need an average.',
  ],
  'sorted()': [
    'print(sorted([3, 1, 2], reverse=True))',
    'Shows: [3, 2, 1]',
    'You show a high score list, or names from A to Z.',
  ],
  'set()': [
    'votes = ["Ada", "Bo", "Ada"]\nprint(len(set(votes)))',
    'Shows: 2',
    'You want to know how many different ones there are.',
  ],
  '.get()': [
    'stock = {"tea": 4}\nprint(stock.get("cake", 0))',
    'Shows 0, and does not stop with an error.',
    'A key may not be there yet, like when you count something for the first time.',
  ],
  '.items()': [
    'ages = {"Ada": 36}\nfor name, age in ages.items():\n    print(name, age)',
    'Shows: Ada 36',
    'You need the key and its value, one pair at a time.',
  ],
  'log[0]["boat"]': [
    'users = [{"name": "Ada"}]\nprint(users[0]["name"])',
    'Shows: Ada',
    'A website sent you a list of things, and each one has details.',
  ],
  SyntaxError: [
    'if 5 > 3\n    print("yes")',
    'Stops at line 1, because the colon is missing.',
    'You see this word, so you look for a missing sign and not for a wrong number.',
  ],
  'try / except': [
    'try:\n    print(int("ten"))\nexcept ValueError:\n    print("not a number")',
    'Shows: not a number',
    'Something can go wrong that is not your fault, like a strange answer.',
  ],
  None: [
    'def find(name):\n    return None\n\nprint(find("Ada") is None)',
    'Shows: True',
    'There is no answer, and 0 or an empty text would be a lie.',
  ],
  raise: [
    'def pay(amount):\n    if amount < 0:\n        raise ValueError("less than nothing")\n\npay(-5)',
    'Stops with: ValueError: less than nothing',
    'A function gets a value that makes no sense.',
  ],
  'open()': [
    'with open("list.txt") as file:\n    for line in file:\n        print(line.strip())',
    'Shows every line of the file list.txt.',
    'The data is in a file, and there is too much of it to type.',
  ],
  '.split()': [
    'print("Ada;36;London".split(";"))',
    "Shows: ['Ada', '36', 'London']",
    'A line from a file or a spreadsheet has several things in it.',
  ],
  import: [
    'import math\nprint(math.sqrt(49))',
    'Shows: 7.0',
    'Somebody has already written what you need.',
  ],
  'limit=10': [
    'def greet(name, word="Hi"):\n    print(word, name)\n\ngreet("Ada")\ngreet("Bo", "Hello")',
    'Shows Hi Ada, and then Hello Bo.',
    'A setting is nearly always the same, but not every time.',
  ],
  'file.write()': [
    'with open("note.txt", "w") as file:\n    file.write("milk")',
    'Makes a file called note.txt with the word milk in it.',
    'Something should still be there after the program ends.',
  ],
  '[x for x in list]': [
    'print([n * 2 for n in [1, 2, 3] if n > 1])',
    'Shows: [4, 6]',
    'You want the same list, but changed or with some items left out.',
  ],
  assert: [
    'def double(n):\n    return n * 2\n\nassert double(4) == 8\nprint("ok")',
    'Shows ok. If double were wrong, it would stop with an error.',
    'You want to know that it still works after you change something.',
  ],
};
