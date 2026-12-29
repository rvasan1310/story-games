/**
 * The words that programmers use, in the order that the course needs them.
 *
 * A chapter shows one with word('variable'), right after the player has done it for the first time.
 * Every entry says what it means, and why it matters.
 */
import type { Words } from '../../types';

/** Part 1: Pip and the Storm. */
export const basics: Words = {
  program: [
    'A list of instructions for a computer. It does them one line at a time, from top to bottom.',
    'Every app, game and website is one. Yours just got its first line.',
  ],
  variable: [
    'A name that remembers a value, like a label on a box. You can look inside, or put something new in.',
    'A game keeps your score in one. Without variables, a program forgets everything at once.',
  ],
  string: [
    'Text. It always has quotes around it: "Sam". Without quotes, Python thinks that it is the name of a variable.',
    'Names, messages and passwords are all strings.',
  ],
  integer: [
    'A whole number, like 42. A number with a point in it, like 2.5, is called a float.',
    'You can calculate with numbers, and not with text.',
  ],
  'data type': [
    'What kind of thing a value is: a string, an integer, a float, and so on. type() tells you.',
    'The same sign does different things: "5" + "5" is "55", and 5 + 5 is 10.',
  ],
  comment: [
    'A note for people. Python skips everything after a #.',
    'In six months you will not remember why you wrote that line. The comment will.',
  ],
  condition: [
    'A question that is either true or false, like wind > 60.',
    'It is how a program decides anything: may this person log in, is the cart empty, is the game over.',
  ],
  boolean: [
    'A value that can only be True or False. Every condition turns into one.',
    'A light switch, a tick box and "is it raining" are all booleans.',
  ],
  'comparison operator': [
    'A sign that compares two values: == (the same), != (not the same), <, >, <= and >=.',
    'One = puts a value in a box. Two == ask a question. Mixing them up is the most famous mistake there is.',
  ],
  loop: [
    'Code that repeats. A for loop goes through a list of things. A while loop goes on as long as its condition is true.',
    'Computers never get bored. Ten times or ten million times is the same amount of typing.',
  ],
  list: [
    'Many values in order, inside square brackets: ["ok", "broken"]. Each one is called an item.',
    'Your messages, your playlist and your photos are lists.',
  ],
  counter: [
    'A variable that starts at 0 and goes up by 1 each time something happens.',
    'This small pattern counts likes, votes and unread messages.',
  ],
  'infinite loop': [
    'A loop whose condition never becomes false, so it never ends.',
    'Everybody writes one by accident. Something inside the loop has to change the condition.',
  ],
  function: [
    'A piece of code with a name. def writes it down, and using its name with brackets, like wave(), calls it.',
    'You write it once and use it everywhere. When it has a mistake, you fix it in one place.',
  ],
  'parameter and argument': [
    'The parameter is the empty box in the def: n in double(n). The argument is what you put in it when you call: 20 in double(20).',
    'It is how one function can work for every number, and not only for one.',
  ],
  'return value': [
    'What a function hands back when it is done. print() only shows something. return gives it to the rest of the program.',
    'You can keep it in a variable, and calculate with it.',
  ],
  dictionary: [
    'Pairs of a key and a value, in curly brackets: {"fuel": 40}. You look things up by the key, and not by a position.',
    'A contact list is one: the name is the key, and the number is the value.',
  ],
  algorithm: [
    'The steps that solve a problem, in the right order. You can write them in Python, or on paper.',
    'Look at every ship, keep the close ones, hand back the list: that is one, and you just wrote it.',
  ],
};

/** Part 2: The Keeper's Logbook. */
export const programs: Words = {
  'input and output': [
    'Input is what goes into a program, like typing or a file. Output is what comes out, like text on the screen.',
    'Almost every program is the same three steps: input, do something with it, output.',
  ],
  'type conversion': [
    'Turning a value into another type: int("5") is the number 5, and str(5) is the text "5".',
    'Everything that people type arrives as text, even their age.',
  ],
  index: [
    'The position of one item or letter. Python starts to count at 0, so the first one is [0] and the last one is [-1].',
    'Forgetting that it starts at 0 is so common that it has a name: an off-by-one error.',
  ],
  slice: [
    'A piece of a string or a list: text[0:3] starts at 0 and stops just before 3.',
    'It takes the year out of a date, or shows only the first ten results.',
  ],
  'method call': [
    'A function that belongs to a value, with a dot in front: name.upper(). It does something with that value.',
    'You do not have to know them all. You have to know that you can look them up.',
  ],
  immutable: [
    'It cannot be changed. Strings are like that: upper() gives you a new string, and the old one stays the same.',
    'If a change seems to do nothing, you probably forgot to keep the result.',
  ],
  tuple: [
    'A small group of values that belong together and do not change: ("Tern", 45).',
    'Good for things like a position with two numbers, or a name with a score.',
  ],
  set: [
    'Values without an order, and each one only once: {"Tern", "Gull"}.',
    'It answers "which different ones are there?" and "is it in there?" very fast.',
  ],
  'nested data': [
    'A list inside a dictionary, or dictionaries inside a list. You open them one step at a time, from the outside in.',
    'Everything that a website sends to an app looks like this.',
  ],
  'syntax error': [
    'Python cannot read the code at all, like a sentence with a missing word. Nothing runs, not even the first line.',
    'The error shows the line. The real mistake is often there, or just above it.',
  ],
  'runtime error': [
    'The code can be read, but something goes wrong while it runs. Python calls it an exception, and stops.',
    'The last line of the error says what happened. Always read that line first.',
  ],
  'logic error': [
    'Everything runs, and the answer is wrong. Python cannot see this one. Only you can.',
    'This is why programmers test with numbers where they already know the answer.',
  ],
  'try and except': [
    'try means "do this, it might go wrong". except says what to do if it does.',
    'One bad line in a file of a million should not stop the whole program.',
  ],
  debugging: [
    'Finding out why code does not do what you wanted. Often you print a variable in the middle, to see what is really in it.',
    'Programmers do this every day. It is not a sign that you are bad at it.',
  ],
  file: [
    'Text that is kept on the disk. Variables are gone when a program ends, and files stay.',
    'It is the simplest way for a program to remember something until tomorrow.',
  ],
  module: [
    'A box of code that somebody else wrote. import takes it off the shelf.',
    'You never have to work out a square root by yourself. Good programmers write less code, not more.',
  ],
  scope: [
    'Where a variable can be seen. One that is made inside a function only lives there, and is gone when the function ends.',
    'So two functions can both use the name total, and never get in the way of each other.',
  ],
  'default value': [
    'What a parameter is when nobody says anything: def read(name, limit=10).',
    'The usual case stays short, and the special case is still possible.',
  ],
  decomposition: [
    'Cutting a big problem into small ones, until every piece is easy. Each piece becomes a function.',
    'Nobody can hold a big program in their head. Nobody has to.',
  ],
  test: [
    'A small check that you can run again and again: does clean(" TERN ") still give "Tern"?',
    'When you change something, your tests tell you what you broke, before anybody else does.',
  ],
};

/** Part 3: Thirty Lighthouses. */
export const objects: Words = {
  'object-oriented programming': [
    'Writing a program as a set of things that each know something and can do something.',
    'It keeps big programs in order: everything about a robot is in one place.',
  ],
  'class and object': [
    'The class is the drawing. An object, also called an instance, is one real thing that was built from it.',
    'One class, a million objects: every player, every order, every message.',
  ],
  attribute: [
    'A variable that belongs to one object: moss.battery.',
    'Each object has its own, so changing one never changes another.',
  ],
  'constructor method': [
    '__init__. It runs by itself when an object is built, and gives it its first attributes.',
    'It makes sure that nobody can build half a robot.',
  ],
  state: [
    'All the values that an object has right now. Methods can read them, and change them.',
    'It is why the same question, like moss.report(), can have another answer an hour later.',
  ],
  encapsulation: [
    'An object looks after its own values. The rest of the program asks it with a method, and does not reach inside.',
    'The rule is written in one place, so nobody can break it by accident.',
  ],
  inheritance: [
    'A class that is based on another one. It gets everything the first one has, and you only write what is different.',
    'You never copy code for the second kind of robot, and never fix the same mistake twice.',
  ],
  override: [
    'Writing a method again in the new class. The new one is used, and super() can still reach the old one.',
    'Most of it stays the same, and one thing is special.',
  ],
  polymorphism: [
    'Different objects answer the same call, each in its own way. The code that calls does not have to know which kind it has.',
    'You can add a new kind of robot next year, and the loop still works.',
  ],
  composition: [
    'An object that has other objects inside: a lighthouse has a robot.',
    'If you can say "has a", put it inside. If you can say "is a", use inheritance.',
  ],
  reference: [
    'A variable does not hold the object itself. It holds the way to it, like an address. Two variables can lead to the same object.',
    'Change it through one name, and you see the change through the other. This surprises everybody once.',
  ],
  'single responsibility': [
    'Every class and every function has one job, and you can say it in one short sentence.',
    'When you need the word "and" to describe it, it is probably two.',
  ],
};
