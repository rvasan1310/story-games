/** The quiz for Thirty Lighthouses. It checks code the same way as part 1. */
import type { Question, Review } from '../../types';
import { escapeHtml } from '../../engine/text';
import { check, setText } from '../python/review';

const CAT = 'class Cat:\n    def __init__(self, name):\n        self.name = name\n';

/** `look` names variables to compare. `asks` are lines to try after the player's program. */
const questions: Question[] = [
  {
    id: 'class-object',
    chapter: 1,
    idea: 'object',
    ask: 'class Dog is there already. Build one dog, and call it rex.',
    start: 'class Dog:\n    pass\n\n',
    look: ['rex'],
    answer: 'class Dog:\n    pass\n\nrex = Dog()',
  },
  {
    id: 'what-class',
    chapter: 1,
    idea: 'class',
    ask: 'A bakery has one recipe for a cake and forty cakes in the window. Which one is like a class?',
    options: ['The recipe', 'The cakes', 'The window'],
    answer: 'The recipe',
    why: 'The class says how to make one. Every cake in the window is an object.',
  },
  {
    id: 'attribute',
    chapter: 1,
    idea: 'thing.name',
    ask: 'Build a car from class Car, and then give its colour the value "red".',
    start: 'class Car:\n    pass\n\n',
    look: ['car'],
    answer: 'class Car:\n    pass\n\ncar = Car()\ncar.colour = "red"',
  },
  {
    id: 'init',
    chapter: 1,
    idea: '__init__',
    ask: 'Write class Book. Every new book gets a title and pages, and keeps both.',
    asks: ['Book("Emma", 474).title', 'Book("Dune", 612).pages'],
    answer:
      'class Book:\n    def __init__(self, title, pages):\n        self.title = title\n        self.pages = pages',
  },
  {
    id: 'self',
    chapter: 1,
    idea: 'self',
    ask: 'What is self in moss.report()?',
    options: ['The robot moss', 'The class Robot', 'All the robots', 'The word that it prints'],
    answer: 'The robot moss',
    why: 'self is always the object in front of the dot.',
  },
  {
    id: 'separate',
    chapter: 1,
    idea: 'object',
    ask: 'a and b are two robots from the same class. You write a.battery = 5. What happens to b?',
    options: ['Nothing', 'Its battery is 5 too', 'It is removed'],
    answer: 'Nothing',
    why: 'Every object keeps its own values, even when they come from the same drawing.',
  },
  {
    id: 'objects-list',
    chapter: 1,
    idea: 'list of objects',
    ask: 'Make a list called cats, with one Cat for each name in names.',
    sets: [{ names: ['Miso', 'Olive'] }, { names: ['Tuna'] }],
    start: `${CAT}\n`,
    look: ['cats'],
    answer: `${CAT}\ncats = []\nfor name in names:\n    cats.append(Cat(name))`,
  },
  {
    id: 'method',
    chapter: 1,
    idea: 'method',
    ask: 'Give Cat a method called speak. It returns the name and "says meow", like: Miso says meow',
    start: `${CAT}\n`,
    asks: ['Cat("Miso").speak()', 'Cat("Tuna").speak()'],
    answer: `${CAT}\n    def speak(self):\n        return f"{self.name} says meow"`,
  },
  {
    id: 'spend',
    chapter: 2,
    idea: 'self.battery = ...',
    ask: 'Give Purse a method spend(amount) that takes the amount from its coins.',
    answer:
      'class Purse:\n    def __init__(self, coins):\n        self.coins = coins\n\n    def spend(self, amount):\n        self.coins = self.coins - amount',
    start: 'class Purse:\n    def __init__(self, coins):\n        self.coins = coins\n',
    setup: 'p = Purse(10)\np.spend(3)',
    asks: ['p.coins'],
  },
  {
    id: 'str',
    chapter: 2,
    idea: '__str__',
    ask: 'Give Song a __str__, so that print(Song("Rain")) shows: Song: Rain',
    answer:
      'class Song:\n    def __init__(self, title):\n        self.title = title\n\n    def __str__(self):\n        return f"Song: {self.title}"',
    start: 'class Song:\n    def __init__(self, title):\n        self.title = title\n',
    asks: ['str(Song("Rain"))', 'str(Song("Sun"))'],
  },
  {
    id: 'own-method',
    chapter: 2,
    idea: 'self.work()',
    ask: 'Inside a method, how does an object use its own method ring?',
    answer: 'self.ring()',
    options: ['self.ring()', 'ring()', 'Bell.ring'],
    why: 'self is the object, so self.ring() is its own ring.',
  },
  {
    id: 'hide',
    chapter: 2,
    idea: 'self.battery = ...',
    ask: 'Why should a method like charge() change the battery, and not the rest of the program?',
    answer: 'The rule is then in one place',
    options: [
      'The rule is then in one place',
      'It is faster',
      'Python does not allow anything else',
    ],
    why: 'That is encapsulation. Nobody can forget that 100 is the limit.',
  },
  {
    id: 'inherit',
    chapter: 3,
    idea: 'class B(A)',
    ask: 'Write class Bird, based on Animal, with a method fly that returns "up".',
    answer:
      'class Animal:\n    def eat(self):\n        return "yum"\n\nclass Bird(Animal):\n    def fly(self):\n        return "up"',
    start: 'class Animal:\n    def eat(self):\n        return "yum"\n',
    asks: ['Bird().fly()', 'Bird().eat()'],
  },
  {
    id: 'super',
    chapter: 3,
    idea: 'super()',
    ask: 'What does super().__init__(name) do?',
    answer: 'It runs the __init__ of the class above',
    options: [
      'It runs the __init__ of the class above',
      'It makes a second object',
      'It makes the name longer',
    ],
    why: 'So the class above sets up its part, and you do not write it twice.',
  },
  {
    id: 'poly',
    chapter: 3,
    idea: 'one call, many kinds',
    ask: 'Print what every pet in pets says, with talk().',
    answer:
      'class Cat:\n    def talk(self):\n        return "meow"\n\nclass Cow:\n    def talk(self):\n        return "moo"\n\npets = [Cow(), Cat()]\nfor pet in pets:\n    print(pet.talk())',
    start:
      'class Cat:\n    def talk(self):\n        return "meow"\n\nclass Cow:\n    def talk(self):\n        return "moo"\n\npets = [Cow(), Cat()]\n',
  },
  {
    id: 'isinstance',
    chapter: 3,
    idea: 'isinstance()',
    ask: 'Which line asks if rex is a Dog?',
    answer: 'isinstance(rex, Dog)',
    options: ['isinstance(rex, Dog)', 'rex = Dog', 'rex.Dog()'],
    why: 'First the object, and then the class.',
  },
  {
    id: 'has-a',
    chapter: 4,
    idea: 'house.robot.name',
    ask: 'A car has an engine. How do you write that?',
    answer: 'self.engine = Engine()',
    options: ['self.engine = Engine()', 'class Car(Engine):', 'class Engine(Car):'],
    why: 'A car is not a kind of engine. It has one, so the engine goes inside.',
  },
  {
    id: 'collect',
    chapter: 4,
    idea: 'self.houses = []',
    ask: 'Write class Team. It starts with an empty list called players, and add(name) puts one in.',
    answer:
      'class Team:\n    def __init__(self):\n        self.players = []\n\n    def add(self, name):\n        self.players.append(name)',
    setup: 't = Team()\nt.add("Ada")\nt.add("Bo")',
    asks: ['t.players', 'Team().players'],
  },
  {
    id: 'is',
    chapter: 4,
    idea: 'a is b',
    ask: 'a = [1, 2], then b = a, then b.append(3). What is in a?',
    answer: '[1, 2, 3]',
    options: ['[1, 2, 3]', '[1, 2]', '[3]'],
    why: 'There is only one list, and it has two names.',
  },
  {
    id: 'best',
    chapter: 5,
    idea: 'max(list, key=...)',
    ask: 'Print the longest word in words.',
    answer: 'print(max(words, key=len))',
    sets: [{ words: ['hi', 'hello', 'hey'] }, { words: ['a', 'bcd'] }],
  },
  {
    id: 'whole-class',
    chapter: 5,
    idea: 'class',
    ask: 'Write class Box. It keeps width and height, and area() returns width times height.',
    answer:
      'class Box:\n    def __init__(self, width, height):\n        self.width = width\n        self.height = height\n\n    def area(self):\n        return self.width * self.height',
    asks: ['Box(2, 3).area()', 'Box(4, 5).width'],
  },
  {
    id: 'one-job',
    chapter: 5,
    idea: 'method',
    ask: 'A method reads a file, counts words and sends an email. What is wrong with it?',
    answer: 'It has three jobs',
    options: ['It has three jobs', 'It is too short', 'Methods cannot read files'],
    why: 'One job for each. Then you can test them, and use them again.',
  },
];

export const review: Review = {
  intro: 'The Coast Office wants to know if you can do this without Pip. No hints this time.',
  reference: '',
  questions: questions.map((q) => ({
    ...q,
    note: q.sets && `Already set for you: <code>${escapeHtml(setText(q.sets[0]))}</code>`,
  })),
  check,
};
