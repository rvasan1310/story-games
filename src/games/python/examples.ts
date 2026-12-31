/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
  'print()': [
    'print("Hello")',
    'Shows: Hello',
    'You want to see something, or find out what your program is doing.',
  ],
  'name = value': [
    'age = 15',
    'Remembers 15 under the name age.',
    'You need something again later, like a score or a name.',
  ],
  '+': [
    'print("Py" + "thon")',
    'Shows: Python. With numbers, it adds: 2 + 3 is 5.',
    'You want to add up prices, or build a sentence.',
  ],
  'f"..."': [
    'name = "Ada"\nprint(f"Hi {name}")',
    'Shows: Hi Ada',
    'A message should have a name or a number in it that changes.',
  ],
  'type()': [
    'print(type("8"))\nprint(type(8))',
    "Shows <class 'str'>, which is text, and then <class 'int'>, which is a whole number.",
    'Two things will not fit together, and you want to know why.',
  ],
  'int() and str()': [
    'print(int("8") + 2)\nprint(str(8) + "2")',
    'Shows 10, and then 82, because the second one glues text together.',
    'A person typed a number, or a file has one in it. It arrives as text.',
  ],
  if: [
    'age = 15\nif age >= 13:\n    print("Welcome")',
    'Shows Welcome, because 15 is at least 13.',
    'Something should only happen sometimes.',
  ],
  else: [
    'light = "red"\nif light == "green":\n    print("Go")\nelse:\n    print("Wait")',
    'Shows: Wait',
    'There are two ways, and one of them must happen.',
  ],
  elif: [
    'score = 70\nif score > 90:\n    print("A")\nelif score > 60:\n    print("B")',
    'Shows: B',
    'There are more than two ways, like grades or menu choices.',
  ],
  'and / not': [
    'rain = True\numbrella = False\nif rain and not umbrella:\n    print("You get wet")',
    'Shows: You get wet. Both parts have to be true.',
    'A decision depends on two things.',
  ],
  for: [
    'for name in ["Ada", "Sam"]:\n    print(name)',
    'Shows Ada, and then Sam.',
    'You have a list, and want to do something with each thing in it.',
  ],
  'range()': [
    'for n in range(3):\n    print(n)',
    'Shows 0, 1 and 2. It starts at 0, and stops before 3.',
    'You want to do something exactly 3, or 3000, times.',
  ],
  '[list]': [
    'pets = ["cat", "dog"]\nprint(pets[0])',
    'Shows: cat. Python counts from 0.',
    'You have many things of one kind, like songs or scores.',
  ],
  while: [
    'n = 3\nwhile n > 0:\n    print(n)\n    n = n - 1',
    'Shows 3, 2 and 1, and then stops.',
    'You do not know how often: until the battery is full, or the player gives up.',
  ],
  def: [
    'def greet(name):\n    print("Hi " + name)\n\ngreet("Sam")',
    'Teaches Python the word greet, and uses it. Shows: Hi Sam',
    'You are writing the same lines for the third time.',
  ],
  return: [
    'def double(n):\n    return n * 2\n\nprint(double(4))',
    'Hands 8 back, and print shows it.',
    'A function works something out, and you need the answer.',
  ],
  '{"key": value}': [
    'ages = {"Ada": 36, "Sam": 15}\nprint(ages["Sam"])',
    'Shows: 15',
    'You want to look something up by its name, like in a phone book.',
  ],
  '.append()': [
    'pets = ["cat"]\npets.append("dog")\nprint(pets)',
    "Shows: ['cat', 'dog']",
    'The list grows while the program is running.',
  ],
};
