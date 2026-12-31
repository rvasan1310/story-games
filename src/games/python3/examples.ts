/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
  class: [
    'class Dog:\n    pass',
    'Describes a new kind of thing, called Dog. There is no dog yet.',
    'You have many things of the same kind, like players, orders or messages.',
  ],
  object: [
    'class Dog:\n    pass\n\nrex = Dog()\nprint(type(rex).__name__)',
    'Shows: Dog',
    'You need one real thing from the drawing, or a thousand of them.',
  ],
  'thing.name': [
    'class Dog:\n    pass\n\nrex = Dog()\nrex.age = 3\nprint(rex.age)',
    'Shows: 3',
    'Something has its own value, like the price of one product.',
  ],
  __init__: [
    'class Dog:\n    def __init__(self, name):\n        self.name = name\n\nrex = Dog("Rex")\nprint(rex.name)',
    'Shows: Rex',
    'Nobody should be able to build one and forget something important.',
  ],
  self: [
    'class Dog:\n    def __init__(self, name):\n        self.name = name\n\nrex, kit = Dog("Rex"), Dog("Kit")\nprint(rex.name, kit.name)',
    'Shows: Rex Kit. Each dog keeps its own name.',
    'Inside a class, whenever you mean this one and not the others.',
  ],
  'list of objects': [
    'class Dog:\n    def __init__(self, name):\n        self.name = name\n\ndogs = [Dog("Rex"), Dog("Kit")]\nfor dog in dogs:\n    print(dog.name)',
    'Shows: Rex, and then Kit.',
    'You want to do the same for all of them: draw every enemy, or send every order.',
  ],
  method: [
    'class Dog:\n    def bark(self):\n        return "Woof"\n\nrex = Dog()\nprint(rex.bark())',
    'Shows: Woof',
    'A thing should be able to do something with its own values.',
  ],
  'self.battery = ...': [
    'class Cup:\n    def __init__(self):\n        self.tea = 3\n\n    def sip(self):\n        self.tea = self.tea - 1\n\ncup = Cup()\ncup.sip()\nprint(cup.tea)',
    'Shows: 2',
    'Something happens to a thing: money goes out, or a player gets hit.',
  ],
  'self.work()': [
    'class Bell:\n    def ring(self):\n        print("ding")\n\n    def alarm(self):\n        self.ring()\n        self.ring()\n\nBell().alarm()',
    'Shows ding twice.',
    'One action is made of smaller ones that you have already.',
  ],
  __str__: [
    'class Dog:\n    def __init__(self, name):\n        self.name = name\n\n    def __str__(self):\n        return f"Dog {self.name}"\n\nprint(Dog("Rex"))',
    'Shows: Dog Rex',
    'You print an object, and want to see more than where it is in memory.',
  ],
  'class B(A)': [
    'class Animal:\n    def eat(self):\n        return "yum"\n\nclass Cat(Animal):\n    pass\n\nprint(Cat().eat())',
    'Shows yum. The cat got it from Animal.',
    'Two kinds of things are nearly the same.',
  ],
  'super()': [
    'class Dog:\n    def __init__(self, name):\n        self.name = name\n\nclass Guide(Dog):\n    def __init__(self, name, owner):\n        super().__init__(name)\n        self.owner = owner\n\nprint(Guide("Rex", "Ada").name)',
    'Shows: Rex',
    'The new class needs everything the old one does, and a little more.',
  ],
  'one call, many kinds': [
    'class Cat:\n    def talk(self):\n        return "meow"\n\nclass Cow:\n    def talk(self):\n        return "moo"\n\nfor pet in [Cat(), Cow()]:\n    print(pet.talk())',
    'Shows meow, and then moo.',
    'A game draws a hundred different things with one loop.',
  ],
  'isinstance()': [
    'print(isinstance(5, int), isinstance("5", int))',
    'Shows: True False',
    'You want to check or count what kind of thing you have.',
  ],
  'house.robot.name': [
    'class Dog:\n    def __init__(self, name):\n        self.name = name\n\nclass Owner:\n    def __init__(self, dog):\n        self.dog = dog\n\nada = Owner(Dog("Rex"))\nprint(ada.dog.name)',
    'Shows: Rex',
    'An order has a customer, and the customer has an address.',
  ],
  'self.houses = []': [
    'class Cart:\n    def __init__(self):\n        self.items = []\n\ncart = Cart()\ncart.items.append("tea")\nprint(len(cart.items))',
    'Shows: 1',
    'One thing collects many others, like a cart, a team or a playlist.',
  ],
  'a is b': [
    'a = [1]\nb = a\nc = [1]\nprint(a is b, a is c, a == c)',
    'Shows True False True. a and c look the same, but there are two of them.',
    'You change one thing, and another one changes too, and you want to know why.',
  ],
  'max(list, key=...)': [
    'words = ["hi", "hello", "hey"]\nprint(max(words, key=len))',
    'Shows: hello',
    'You want the longest, the cheapest or the closest one.',
  ],
};
