/** The quiz for Thirty Lighthouses. It checks code the same way as part 1. */
import type { Question, Review } from '../../types';
import { check } from '../python/review';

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
];

export const review: Review = {
  intro: 'The Coast Office wants to know if you can do this without Pip. No hints this time.',
  reference: '',
  questions: questions.map((q) => ({
    ...q,
    note: q.sets && 'Already set for you: <code>names = ["Miso", "Olive"]</code>',
  })),
  check: (question, typed) =>
    question.options
      ? { result: typed === question.answer ? 'right' : 'wrong', output: '' }
      : check(question, typed),
};
