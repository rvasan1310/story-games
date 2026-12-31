/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
  image: [
    '',
    'The image called postgres has a whole database in it, ready to start.',
    'You want to use a program without installing it.',
  ],
  container: [
    '',
    'One image of a game server, and three containers from it: three games at once.',
    'You want something to run, and to throw it away later.',
  ],
  'docker images': [
    'docker images',
    'Lists the images that you have, and how big they are.',
    'Your disk is full, or you forgot the name of one.',
  ],
  'docker run -d': [
    'docker run -d --name web nginx',
    'Starts the web server nginx in the background, and calls it web.',
    'You want to try a program in ten seconds.',
  ],
  'docker ps': [
    'docker ps',
    'Lists what is running, with names and ports.',
    'A website is down, and you want to know if it is even running.',
  ],
  '-p 8080:80': [
    'docker run -d -p 8080:80 nginx',
    'Now http://localhost:8080 on your computer shows the website inside.',
    'It is running, and your browser cannot reach it.',
  ],
  'docker stop': [
    'docker stop web',
    'Stops web. You can start it again with docker start web.',
    'You need a break, and not a goodbye.',
  ],
  'docker rm': [
    'docker rm web',
    'Throws the stopped container web away. The image stays.',
    'You want to use the name again, or tidy up.',
  ],
  Dockerfile: [
    'FROM python:3.13-slim\nCOPY game.py .\nCMD ["python", "game.py"]',
    'Three lines, and your game runs on every computer that has Docker.',
    'You want to share a program, and not the trouble of setting it up.',
  ],
  FROM: [
    'FROM node:22',
    'Starts with an image that already has Node.js in it.',
    'It is the first line of a Dockerfile. Choose the one with the language that you use.',
  ],
  'docker build -t': [
    'docker build -t my-game .',
    'Makes an image called my-game from the Dockerfile in this folder. Mind the dot.',
    'You wrote a Dockerfile, or changed your code.',
  ],
  'docker ps -a': [
    'docker ps -a',
    'Also lists the containers that have stopped.',
    'You started something, and docker ps does not show it.',
  ],
  CMD: [
    'CMD ["python", "game.py"]',
    'Runs game.py when somebody starts the container.',
    'Your container stops at once, because nobody told it what to do.',
  ],
  layer: [
    '',
    'You changed one line of code, and the build takes two seconds, because the other steps were kept.',
    'Your builds are slow. Put the steps that rarely change at the top.',
  ],
  'exit code': [
    '',
    'Exited (0): finished. Exited (1): something went wrong. Look at the logs.',
    'A container has stopped, and you want to know if that was a problem.',
  ],
  'docker logs': [
    'docker logs web',
    'Shows everything that web has printed.',
    'It stopped, or behaves strangely, and you want to know why.',
  ],
  '-e NAME=value': [
    'docker run -d -e POSTGRES_PASSWORD=secret postgres',
    'Starts a database, and tells it which password to use.',
    'The same image needs other settings on your computer than on the real server.',
  ],
  'docker exec': [
    'docker exec web ls /etc/nginx',
    'Lists the files in that folder, inside web.',
    'You want to look into the box while it is running.',
  ],
  rebuild: [
    'docker build -t my-game .',
    'Makes the image again, with your new files. Then start a new container from it.',
    'You changed your code, and still see the old version.',
  ],
  'docker cp': [
    'docker cp web:/etc/nginx/nginx.conf .',
    'Copies that file out of web, into this folder.',
    'Something in a container has to be saved, before you throw it away.',
  ],
  'docker volume create': [
    'docker volume create game-data',
    'Makes an empty volume called game-data.',
    'You start something that has to remember things.',
  ],
  volume: [
    '',
    'The game server gets an update, and all the players keep their scores.',
    'Data has to be there tomorrow, even if the container is not.',
  ],
  '-v guestbook:/data': [
    'docker run -d -v game-data:/data my-game',
    'What the program saves in /data goes into the volume game-data.',
    'You start a database, or anything else that saves files.',
  ],
  'docker tag': [
    'docker tag my-game ada/my-game:1.0',
    'Gives the same image a second name, with your user name and a version.',
    'You want to put it online, and the name has to say whose it is.',
  ],
  registry: [
    '',
    'Docker Hub is the biggest one. When you run nginx for the first time, it comes from there.',
    'You want to share an image, or use one that somebody else made.',
  ],
  'docker push': [
    'docker push ada/my-game:1.0',
    'Uploads your image to Docker Hub.',
    'Another computer, or another person, should be able to run it.',
  ],
  'compose.yaml': [
    'services:\n  web:\n    image: nginx\n    ports:\n      - "8080:80"',
    'Describes a container with its image and its port, in a file that you can keep in Git.',
    'Your project needs more than one container, or your docker run line is getting very long.',
  ],
  'docker compose up -d': [
    'docker compose up -d',
    'Starts everything in compose.yaml, in the background.',
    'It is morning, and you want your whole project to run.',
  ],
  'docker compose down': [
    'docker compose down',
    'Stops and removes all of it. The volumes stay.',
    'You are done for today.',
  ],
};
