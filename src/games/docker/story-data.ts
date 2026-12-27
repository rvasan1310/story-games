/** The files and images of Circus Pomme. All of it is made up. */
import type { Image } from './engine';

export const HUB = 'circuspomme';

/** Marguerite's recipe. The last line is missing, and that is what chapter 2 is about. */
export const RECIPE = `FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .`;
export const START = 'CMD ["python", "elephant.py"]';

export const ELEPHANT = `import time
print("Pudding is awake.", flush=True)
while True:
    time.sleep(1)`;

export const SINGING_ELEPHANT = `import os, time
town = os.environ["TOWN"]
song = open("songs.txt").readline().strip()
print("Good evening, " + town + "!", flush=True)
print("Now playing: " + song, flush=True)
while True:
    time.sleep(1)`;

export const OLD_SONG = 'Funeral March for a Goldfish';
export const NEW_SONG = 'The Harrow Polka';

export const NAMES = `Marguerite. Look after him
Ines, age 6. I liked the elephant
Mr. Abara. My first circus since 1961
The whole of class 3B
Otto. I work here`;

export const COMPOSE = `services:
  tickets:
    image: ${HUB}/tickets
    ports:
      - "8080:80"
  elephant:
    image: ${HUB}/elephant:1.0
    environment:
      TOWN: Saltmouth
  book:
    image: ${HUB}/book
    volumes:
      - guestbook:/data
volumes:
  guestbook:`;

const tickets: Image = {
  size: '74MB',
  files: {},
  port: '80/tcp',
  command: ['window'],
};
const book: Image = {
  size: '61MB',
  files: { '/data/names.txt': 'The guest book of Circus Pomme' },
  command: ['book'],
};
export const elephant = (files: Record<string, string>): Image => ({
  size: '148MB',
  files: Object.fromEntries(Object.entries(files).map(([name, text]) => ['/app/' + name, text])),
  folder: '/app',
  command: ['python', 'elephant.py'],
});

/** What anybody can download from the circus's page on Docker Hub. */
export const online = (): Record<string, Image> => ({
  [`${HUB}/tickets:latest`]: tickets,
  [`${HUB}/book:latest`]: book,
});
