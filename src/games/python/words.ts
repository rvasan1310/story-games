/**
 * The words that programmers use, in the order that the course needs them.
 *
 * A chapter shows one with word('variable'), right after the player has done it for the first time.
 * Every entry says what it means, why it matters, a tiny example, and what that example shows.
 */
import type { Words } from '../../types';

/** Part 1: Pip and the Storm. */
export const basics: Words = {
  program: [
    'A list of instructions for a computer. It does them one line at a time, from top to bottom.',
    'Every app, game and website is one. Yours just got its first line.',
    'print("Good morning")\nprint("Time for tea")',
    'Good morning\nTime for tea',
  ],
  variable: [
    'A name that remembers a value, like a label on a box. You can look inside, or put something new in.',
    'A game keeps your score in one. Without variables, a program forgets everything at once.',
    'score = 0\nscore = score + 10\nprint(score)',
    '10',
  ],
  string: [
    'Text. It always has quotes around it: "Sam". Without quotes, Python thinks that it is the name of a variable.',
    'Names, messages and passwords are all strings.',
    'name = "Ada"\nprint("Hi " + name)',
    'Hi Ada',
  ],
  integer: [
    'A whole number, like 42. A number with a point in it, like 2.5, is called a float.',
    'You can calculate with numbers, and not with text.',
    'apples = 3\nprint(apples + 2)',
    '5',
  ],
  'data type': [
    'What kind of thing a value is: a string, an integer, a float, and so on. type() tells you.',
    'The same sign does different things: "5" + "5" is "55", and 5 + 5 is 10.',
    'print("5" + "5")\nprint(5 + 5)',
    '55\n10',
  ],
  comment: [
    'A note for people. Python skips everything after a #.',
    'In six months you will not remember why you wrote that line. The comment will.',
    '# this line is only for people\n# and so is this\nprint("tea")',
    'tea',
  ],
  condition: [
    'A question that is either true or false, like wind > 60.',
    'It is how a program decides anything: may this person log in, is the cart empty, is the game over.',
    'age = 15\nprint(age >= 13)',
    'True',
  ],
  boolean: [
    'A value that can only be True or False. Every condition turns into one.',
    'A light switch, a tick box and "is it raining" are all booleans.',
    'raining = True\nif raining:\n    print("Take a coat")',
    'Take a coat',
  ],
  'comparison operator': [
    'A sign that compares two values: == (the same), != (not the same), <, >, <= and >=.',
    'One = puts a value in a box. Two == ask a question. Mixing them up is the most famous mistake there is.',
    'x = 5\nprint(x == 5)\nprint(x != 5)',
    'True\nFalse',
  ],
  loop: [
    'Code that repeats. A for loop goes through a list of things. A while loop goes on as long as its condition is true.',
    'Computers never get bored. Ten times or ten million times is the same amount of typing.',
    'for number in range(3):\n    print(number)',
    '0\n1\n2',
  ],
  list: [
    'Many values in order, inside square brackets: ["ok", "broken"]. Each one is called an item.',
    'Your messages, your playlist and your photos are lists.',
    'fruit = ["apple", "pear"]\nprint(fruit)\nprint(len(fruit))',
    "['apple', 'pear']\n2",
  ],
  counter: [
    'A variable that starts at 0 and goes up by 1 each time something happens.',
    'This small pattern counts likes, votes and unread messages.',
    'count = 0\nfor letter in "banana":\n    if letter == "a":\n        count = count + 1\nprint(count)',
    '3',
  ],
  'infinite loop': [
    'A loop whose condition never becomes false, so it never ends.',
    'Everybody writes one by accident. Something inside the loop has to change the condition.',
    'n = 3\nwhile n > 0:\n    print(n)\n    # without this line, it never ends\n    n = n - 1',
    '3\n2\n1',
  ],
  function: [
    'A piece of code with a name. def writes it down, and using its name with brackets, like wave(), calls it.',
    'You write it once and use it everywhere. When it has a mistake, you fix it in one place.',
    'def greet():\n    print("Hello")\n\ngreet()\ngreet()',
    'Hello\nHello',
  ],
  'parameter and argument': [
    'The parameter is the empty box in the def: n in double(n). The argument is what you put in it when you call: 20 in double(20).',
    'It is how one function can work for every number, and not only for one.',
    '# name is the parameter\ndef greet(name):\n    print("Hi", name)\n\n# "Ada" is the argument\ngreet("Ada")',
    'Hi Ada',
  ],
  'return value': [
    'What a function hands back when it is done. print() only shows something. return gives it to the rest of the program.',
    'You can keep it in a variable, and calculate with it.',
    'def double(n):\n    return n * 2\n\nresult = double(4)\nprint(result + 1)',
    '9',
  ],
  dictionary: [
    'Pairs of a key and a value, in curly brackets: {"fuel": 40}. You look things up by the key, and not by a position.',
    'A contact list is one: the name is the key, and the number is the value.',
    'ages = {"Ada": 36, "Bo": 9}\nprint(ages["Bo"])',
    '9',
  ],
  algorithm: [
    'The steps that solve a problem, in the right order. You can write them in Python, or on paper.',
    'Look at every ship, keep the close ones, hand back the list: that is one, and you just wrote it.',
    '# find the biggest number\nbiggest = 0\nfor n in [4, 9, 2]:\n    if n > biggest:\n        biggest = n\nprint(biggest)',
    '9',
  ],
};

/** Part 2: The Keeper's Logbook. */
export const programs: Words = {
  'input and output': [
    'Input is what goes into a program, like typing or a file. Output is what comes out, like text on the screen.',
    'Almost every program is the same three steps: input, do something with it, output.',
    'name = input("Name? ")\nprint("Hi", name)',
    'Name? Ada\nHi Ada',
  ],
  'type conversion': [
    'Turning a value into another type: int("5") is the number 5, and str(5) is the text "5".',
    'Everything that people type arrives as text, even their age.',
    'text = "41"\nprint(int(text) + 1)',
    '42',
  ],
  index: [
    'The position of one item or letter. Python starts to count at 0, so the first one is [0] and the last one is [-1].',
    'Forgetting that it starts at 0 is so common that it has a name: an off-by-one error.',
    'word = "cat"\nprint(word[0])\nprint(word[-1])',
    'c\nt',
  ],
  slice: [
    'A piece of a string or a list: text[0:3] starts at 0 and stops just before 3.',
    'It takes the year out of a date, or shows only the first ten results.',
    'date = "2026-12-29"\nprint(date[0:4])',
    '2026',
  ],
  'method call': [
    'A function that belongs to a value, with a dot in front: name.upper(). It does something with that value.',
    'You do not have to know them all. You have to know that you can look them up.',
    'name = "ada"\nprint(name.upper())',
    'ADA',
  ],
  immutable: [
    'It cannot be changed. Strings are like that: upper() gives you a new string, and the old one stays the same.',
    'If a change seems to do nothing, you probably forgot to keep the result.',
    'name = "ada"\nname.upper()\nprint(name)\nname = name.upper()\nprint(name)',
    'ada\nADA',
  ],
  tuple: [
    'A small group of values that belong together and do not change: ("Tern", 45).',
    'Good for things like a position with two numbers, or a name with a score.',
    'point = (3, 7)\nx, y = point\nprint(y)',
    '7',
  ],
  set: [
    'Values without an order, and each one only once: {"Tern", "Gull"}.',
    'It answers "which different ones are there?" and "is it in there?" very fast.',
    'votes = {"cat", "dog", "cat"}\nprint(len(votes))',
    '2',
  ],
  'nested data': [
    'A list inside a dictionary, or dictionaries inside a list. You open them one step at a time, from the outside in.',
    'Everything that a website sends to an app looks like this.',
    'users = [{"id": 1, "pets": ["cat"]}]\nprint(users[0]["pets"][0])',
    'cat',
  ],
  'syntax error': [
    'Python cannot read the code at all, like a sentence with a missing word. Nothing runs, not even the first line.',
    'The error shows the line. The real mistake is often there, or just above it.',
    'print("start")\nif 5 > 3\n    print("yes")',
    "SyntaxError: expected ':'",
  ],
  'runtime error': [
    'The code can be read, but something goes wrong while it runs. Python calls it an exception, and stops.',
    'The last line of the error says what happened. Always read that line first.',
    'print("start")\nprint(10 / 0)',
    'start\nZeroDivisionError: division by zero',
  ],
  'logic error': [
    'Everything runs, and the answer is wrong. Python cannot see this one. Only you can.',
    'This is why programmers test with numbers where they already know the answer.',
    '# the average of 4 and 8 should be 6\nprint(4 + 8 / 2)',
    '8.0',
  ],
  'try and except': [
    'try means "do this, it might go wrong". except says what to do if it does.',
    'One bad line in a file of a million should not stop the whole program.',
    'try:\n    print(int("ten"))\nexcept ValueError:\n    print("That is not a number")',
    'That is not a number',
  ],
  debugging: [
    'Finding out why code does not do what you wanted. Often you print a variable in the middle, to see what is really in it.',
    'Programmers do this every day. It is not a sign that you are bad at it.',
    'total = 0\nfor n in [2, 3]:\n    total = n\n    # aha: it does not add\n    print("total is", total)',
    'total is 2\ntotal is 3',
  ],
  file: [
    'Text that is kept on the disk. Variables are gone when a program ends, and files stay.',
    'It is the simplest way for a program to remember something until tomorrow.',
    'with open("note.txt", "w") as file:\n    file.write("buy milk")\n\nwith open("note.txt") as file:\n    print(file.read())',
    'buy milk',
  ],
  module: [
    'A box of code that somebody else wrote. import takes it off the shelf.',
    'You never have to work out a square root by yourself. Good programmers write less code, not more.',
    'import math\nprint(math.sqrt(49))',
    '7.0',
  ],
  scope: [
    'Where a variable can be seen. One that is made inside a function only lives there, and is gone when the function ends.',
    'So two functions can both use the name total, and never get in the way of each other.',
    'total = 5\n\ndef change():\n    total = 99\n\nchange()\nprint(total)',
    '5',
  ],
  'default value': [
    'What a parameter is when nobody says anything: def read(name, limit=10).',
    'The usual case stays short, and the special case is still possible.',
    'def greet(name, word="Hi"):\n    print(word, name)\n\ngreet("Ada")\ngreet("Bo", "Hello")',
    'Hi Ada\nHello Bo',
  ],
  decomposition: [
    'Cutting a big problem into small ones, until every piece is easy. Each piece becomes a function.',
    'Nobody can hold a big program in their head. Nobody has to.',
    'def clean(text):\n    return text.strip().lower()\n\ndef is_yes(text):\n    return clean(text) == "yes"\n\nprint(is_yes("  YES "))',
    'True',
  ],
  test: [
    'A small check that you can run again and again: does clean(" TERN ") still give "Tern"?',
    'When you change something, your tests tell you what you broke, before anybody else does.',
    'def double(n):\n    return n * 2\n\nassert double(4) == 8\nprint("test passed")',
    'test passed',
  ],
};

/** Part 3: The Long Week. */
export const steps: Words = {
  remainder: [
    'What is left after dividing: 7 sweets for 3 people is 2 for each, and 1 is left. % gives you that 1. Another name for it is modulo.',
    'It tells you if a number is even, what time a clock shows, and whose turn it is.',
    'print(7 % 3)\nprint(10 % 2 == 0)',
    '1\nTrue',
  ],
  'break and continue': [
    'break leaves the loop at once. continue skips the rest of this round, and starts the next one.',
    'You stop to search when you have found it, and you skip what you do not need.',
    'for n in [1, 2, 3, 4]:\n    if n == 2:\n        continue\n    if n == 4:\n        break\n    print(n)',
    '1\n3',
  ],
  'nested loop': [
    'A loop inside another loop. For every round of the outer one, the inner one runs from start to end.',
    'It is how a program goes through a table, a picture or a chess board.',
    'for row in [1, 2]:\n    for seat in ["A", "B"]:\n        print(row, seat)',
    '1 A\n1 B\n2 A\n2 B',
  ],
  grid: [
    'A list of rows, and every row is a list, too. First the row, and then the column: sky[1][2].',
    'Every picture on your screen is a grid of coloured dots.',
    'board = [["X", "O"],\n         ["O", "X"]]\nprint(board[0][1])',
    'O',
  ],
  'random number': [
    'A number that nobody can guess before it comes. The module random makes them.',
    'Games, passwords and fair choices need chance.',
    'import random\nroll = random.randint(1, 6)\nprint(1 <= roll <= 6)',
    'True',
  ],
  'game loop': [
    'A loop that asks, answers, and checks if it is over, again and again.',
    'Every game works like that, from guessing a number to the biggest one that you know.',
    'energy = 3\nwhile energy > 0:\n    print("jump")\n    energy = energy - 1\nprint("game over")',
    'jump\njump\njump\ngame over',
  ],
  'linear search': [
    'Looking at every single one, from the first to the last, until you find it.',
    'It works for every list. For a very long one, it is slow.',
    'names = ["Bo", "Ada", "Cy"]\nfor i in range(len(names)):\n    if names[i] == "Ada":\n        print("found at", i)\n        break',
    'found at 1',
  ],
  sorting: [
    'Putting things in order. There are many ways, and all of them compare two things and move them.',
    'In a sorted list, you find things much faster. That is why the names in your phone are in order.',
    'a = [3, 1]\nif a[1] < a[0]:\n    a[0], a[1] = a[1], a[0]\nprint(a)',
    '[1, 3]',
  ],
  'binary search': [
    'Look in the middle of a sorted list. Is it too big or too small? Then throw one half away, and do it again.',
    'It is how you find a word in a paper dictionary without reading all of it.',
    'low, high = 1, 100\nlooks = 0\nwhile low < high:\n    high = (low + high) // 2\n    looks = looks + 1\nprint(looks)',
    '7',
  ],
  efficiency: [
    'How much more work a program has when the list gets longer. People write it as O(n), for example: twice as long, twice the work.',
    'Two programs can both be right, and one takes a second and the other takes a year.',
    'n = 1000000\nsteps = 0\nwhile n > 1:\n    n = n // 2\n    steps = steps + 1\nprint(steps)',
    '19',
  ],
  recursion: [
    'A function that calls itself, with a smaller piece of the same problem.',
    'Folders in folders, comments under comments: some things look the same at every size.',
    'def down(n):\n    if n == 0:\n        return\n    print(n)\n    down(n - 1)\n\ndown(3)',
    '3\n2\n1',
  ],
  'base case': [
    'The way out of a recursion: the case that is so small that you know the answer.',
    'Without it, the function calls itself for ever, and Python stops with a RecursionError.',
    'def add_up(n):\n    if n == 0:   # the base case\n        return 0\n    return n + add_up(n - 1)\n\nprint(add_up(4))',
    '10',
  ],
};

/** Part 4: Thirty Lighthouses. */
export const objects: Words = {
  'object-oriented programming': [
    'Writing a program as a set of things that each know something and can do something.',
    'It keeps big programs in order: everything about a robot is in one place.',
    'class Player:\n    def __init__(self, name):\n        # what it knows\n        self.name = name\n\n    # what it can do\n    def wave(self):\n        print(self.name, "waves")\n\nPlayer("Ada").wave()',
    'Ada waves',
  ],
  'class and object': [
    'The class is the drawing. An object, also called an instance, is one real thing that was built from it.',
    'One class, a million objects: every player, every order, every message.',
    'class Dog:\n    pass\n\nrex = Dog()\nkit = Dog()\nprint(rex is kit)',
    'False',
  ],
  attribute: [
    'A variable that belongs to one object: moss.battery.',
    'Each object has its own, so changing one never changes another.',
    'class Dog:\n    pass\n\nrex = Dog()\nrex.age = 3\nprint(rex.age)',
    '3',
  ],
  'constructor method': [
    '__init__. It runs by itself when an object is built, and gives it its first attributes.',
    'It makes sure that nobody can build half a robot.',
    'class Dog:\n    def __init__(self, name):\n        self.name = name\n\nprint(Dog("Rex").name)',
    'Rex',
  ],
  state: [
    'All the values that an object has right now. Methods can read them, and change them.',
    'It is why the same question, like moss.report(), can have another answer an hour later.',
    'class Door:\n    def __init__(self):\n        self.is_open = False\n\n    def push(self):\n        self.is_open = True\n\ndoor = Door()\nprint(door.is_open)\ndoor.push()\nprint(door.is_open)',
    'False\nTrue',
  ],
  encapsulation: [
    'An object looks after its own values. The rest of the program asks it with a method, and does not reach inside.',
    'The rule is written in one place, so nobody can break it by accident.',
    'class Bank:\n    def __init__(self):\n        self.money = 10\n\n    def take(self, amount):\n        # the rule lives here\n        if amount <= self.money:\n            self.money -= amount\n\nada = Bank()\nada.take(50)\nprint(ada.money)',
    '10',
  ],
  inheritance: [
    'A class that is based on another one. It gets everything the first one has, and you only write what is different.',
    'You never copy code for the second kind of robot, and never fix the same mistake twice.',
    'class Animal:\n    def eat(self):\n        return "yum"\n\nclass Cat(Animal):\n    pass\n\nprint(Cat().eat())',
    'yum',
  ],
  override: [
    'Writing a method again in the new class. The new one is used, and super() can still reach the old one.',
    'Most of it stays the same, and one thing is special.',
    'class Animal:\n    def talk(self):\n        return "..."\n\nclass Cat(Animal):\n    def talk(self):\n        return "meow"\n\nprint(Cat().talk())',
    'meow',
  ],
  polymorphism: [
    'Different objects answer the same call, each in its own way. The code that calls does not have to know which kind it has.',
    'You can add a new kind of robot next year, and the loop still works.',
    'class Cat:\n    def talk(self):\n        return "meow"\n\nclass Cow:\n    def talk(self):\n        return "moo"\n\nfor pet in [Cat(), Cow()]:\n    print(pet.talk())',
    'meow\nmoo',
  ],
  composition: [
    'An object that has other objects inside: a lighthouse has a robot.',
    'If you can say "has a", put it inside. If you can say "is a", use inheritance.',
    'class Engine:\n    power = 90\n\nclass Car:\n    def __init__(self):\n        # a car has an engine\n        self.engine = Engine()\n\nprint(Car().engine.power)',
    '90',
  ],
  reference: [
    'A variable does not hold the object itself. It holds the way to it, like an address. Two variables can lead to the same object.',
    'Change it through one name, and you see the change through the other. This surprises everybody once.',
    'a = [1, 2]\n# the same list, with two names\nb = a\nb.append(3)\nprint(a)',
    '[1, 2, 3]',
  ],
  'single responsibility': [
    'Every class and every function has one job, and you can say it in one short sentence.',
    'When you need the word "and" to describe it, it is probably two.',
    '# one job: the maths\ndef add_up(prices):\n    return sum(prices)\n\n# one job: the screen\ndef show(total):\n    print("Total:", total)\n\nshow(add_up([2, 3]))',
    'Total: 5',
  ],
};
