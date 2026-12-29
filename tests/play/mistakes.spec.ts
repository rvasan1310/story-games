import { expect, test } from '@playwright/test';
import { answer, openGame, playChapter } from './helpers';

/** People learn by getting things wrong, so wrong answers need good replies too. */

test('SQL: forgetting WHERE is undone and explained', async ({ page }) => {
  await openGame(page, 'sql');
  await playChapter(page, 5, [0], {
    "End Anton's shift": [
      'UPDATE staff SET left_year = 1984',
      "UPDATE staff SET left_year = 1984 WHERE name = 'Anton Maron'",
    ],
  });
  await expect(page.locator('#out')).toContainText('You just ended the shift of 10 people');
  await expect(page.locator('#out')).toContainText('1 row(s) changed');
});

test('SQL: errors come with help, and dangerous commands are refused', async ({ page }) => {
  await openGame(page, 'sql');
  await page.click('[data-c="1"]');
  for (const [typed, reply] of [
    ['SELECT * FROM room', 'The tables here are'],
    ['SELCT * FROM rooms', 'just before that word'],
    ['DROP TABLE rooms', 'the ledger does not allow it'],
    ['SELECT number FROM rooms', 'It should show 3 columns'],
    ['SELECT * FROM rooms LIMIT 3', 'It should find 23 rows, but it found 3'],
  ]) {
    await answer(page, typed);
    await expect(page.locator('#out')).toContainText(reply);
  }
});

test('Git: a wrong turn explains itself', async ({ page }) => {
  await openGame(page, 'git');
  await page.click('[data-c="1"]');
  for (const [typed, reply] of [
    ['git status', 'not a git repository'],
    ['git push', 'for sharing work with other computers'],
    ['Git init', 'capital letters'],
    ['git init', 'RECORDING THIS FOLDER'],
    ['git commit -m "too soon"', 'Choose what to save first'],
  ]) {
    await answer(page, typed);
    await expect(page.locator('#out')).toContainText(reply);
  }
});

test('Python: a loop that never ends is stopped', async ({ page }) => {
  await openGame(page, 'python');
  await page.click('[data-c="1"]');
  await answer(page, 'while True:\n    pass');
  await expect(page.locator('#out')).toContainText('this code never finishes');
});

test('text the player types is never treated as HTML', async ({ page }) => {
  await openGame(page, 'git');
  await page.click('[data-c="1"]');
  await answer(page, '<img src=x onerror=alert(1)>');
  await answer(page, 'git <b>init</b>');
  expect(await page.locator('#out img').count()).toBe(0);
});

test('Night shift: careless answers are caught and explained', async ({ page }) => {
  await openGame(page, 'cyber2');
  await page.click('[data-c="1"]');
  await answer(page, 'cat queue.txt');
  await page.click('.pick button >> nth=1');
  for (const [typed, reply] of [
    ['close 1', 'you would be guessing'],
    ['cat changes.txt', 'your shoulders come down'],
    ['close 2', 'you do not get to close it'],
    ['raise 1', 'waking Priya for nothing'],
    ['raise 2', 'Where is Finch?'],
  ]) {
    await answer(page, typed);
    await expect(page.locator('#out')).toContainText(reply);
  }
  await page.click('#back');
  await page.click('[data-c="3"]');
  await answer(page, 'cat doors.log');
  const logs = 'cat doors.log files.log signin.log';
  for (const [typed, reply] of [
    [logs, 'the times jump around'],
    [`${logs} | sort`, 'Now it is a story'],
    [`${logs} | sort > timeline.txt`, 'There are other people in that file'],
    [`${logs} | grep finch > timeline.txt`, 'before the arrow'],
    ['grep finch doors.log > timeline.txt', 'That has 2 of the 6 lines'],
    [`${logs} | grep finch | sort > timeline.txt`, 'It is saved'],
  ]) {
    await answer(page, typed);
    await expect(page.locator('#out')).toContainText(reply);
  }
  await page.click('#back');
  await page.click('[data-c="4"]');
  await answer(page, 'cat outgoing.log');
  await answer(page, 'sort -k 4 outgoing.log');
  await expect(page.locator('#out')).toContainText('It sorted, but not by size');
  await answer(page, 'sort -n -k 4 outgoing.log');
  await page.click('.pick button >> nth=1');
  await answer(page, 'grep -v backup outgoing.log | sort -k 4');
  await expect(page.locator('#out')).toContainText('The backup is gone. Now sort the rest');
  await answer(page, 'ufw deny out to 192.0.2.10');
  await expect(page.locator('#out')).toContainText('where the backups go');
});

test('Festival: careless answers are caught and explained', async ({ page }) => {
  const type = async (typed: string, reply: string) => {
    await answer(page, typed);
    await expect(page.locator('#out')).toContainText(reply);
  };
  await openGame(page, 'net2');
  await page.click('[data-c="1"]');
  await type('ip addr', 'I asked, and nobody was there');
  await type('cat dhcp.conf', 'That is a hundred addresses');
  await type('dhclient eth0', 'No DHCPOFFERS received');
  await type('wc -l leases.txt', 'One hundred out of one hundred');
  await page.click('.pick button >> nth=1');
  const write = (line: string) => `echo "dhcp-range=${line}" > dhcp.conf`;
  await type(write('192.168.1.10 192.168.1.250 1h'), 'The router cannot read that');
  await type(write('192.168.1.0,192.168.1.255,1h'), 'never given to a device');
  await type(write('192.168.1.1,192.168.1.250,1h'), 'Do not give its address to a phone');
  await type(write('192.168.1.100,192.168.1.250,1h'), 'That is only 151 addresses');
  await type(write('192.168.1.10,192.168.1.250,24h'), 'they keep them too long');
  await type(write('192.168.1.20,192.168.1.240,30m'), 'blinks twice');
  await type('dhclient eth0', 'bound to 192.168.1.20');

  await page.click('#back');
  await page.click('[data-c="4"]');
  await type('tcpdump -n', 'like cars on a motorway');
  await type('tcpdump -n port 67', 'a tiny bit faster');
  await page.click('.pick button >> nth=1');
  await type('ip neigh', 'Where is it standing');
  await type('bridge fdb show', 'to see only that one');
  await type('bridge fdb show | grep 0c:01', 'DUMPLINGS');
  await type('ip link set port2 down', 'That is the main stage');

  await page.click('#back');
  await page.click('[data-c="5"]');
  for (const line of [
    'ip link',
    'ip addr',
    'ip route',
    'ping 198.51.100.1',
    'ipcalc 10.20.4.64/27',
  ])
    await answer(page, line);
  await page.click('.pick button >> nth=1');
  await type('ip route replace default via 10.20.0.1', 'live on your own street');
  await type('ip route replace default via 10.20.4.66', 'nobody is standing there');
  await type('ip route replace default via 10.20.4.65', 'Prove it');
});

test('First winter: careless answers are caught and explained', async ({ page }) => {
  const type = async (typed: string, reply: string) => {
    await answer(page, typed);
    await expect(page.locator('#out')).toContainText(reply);
  };
  const start = async (n: number) => {
    if (!(await page.isVisible('#home'))) await page.click('#back');
    await page.click(`[data-c="${n}"]`);
  };
  await openGame(page, 'linux2');
  await start(1);
  await type('ls -l', 'A dash means no');
  await page.click('.pick button >> nth=0');
  await type('chmod 644 pantry.txt', 'everybody else can read, but should do nothing');
  await type('chmod 640 pantry.txt', 'Do the sums yourself');

  await start(2);
  await type('cat manual.txt', 'Permission denied');
  await answer(page, 'ls -l');
  await answer(page, 'groups osk');
  await page.click('.pick button >> nth=1');
  await type('usermod -aG heat osk', 'Put sudo in front');
  await type('sudo usermod -G heat osk', 'the rescue shed will not open');
  await type('sudo usermod -aG kitchen,rescue osk', 'Do not kick it');
  await type('sudo chmod 666 repairs.txt', 'the smallest door that is big enough');

  await start(3);
  for (const line of ['systemctl status heater', 'journalctl -u heater', 'ls -l'])
    await answer(page, line);
  await page.click('.pick button >> nth=1');
  await type('sudo systemctl restart heater', 'it has written down why');
  await type('sudo chmod 644 heater.conf', 'there is a password in there');
  await type('sudo chmod o-r heater.conf', 'still cannot read it');

  await start(4);
  await answer(page, 'cat warm.sh');
  await answer(page, './warm.sh kitchen');
  await type('for room in lab bunks do ./warm.sh $room; done', 'with the semicolon');
  await type('for room in lab; do ./warm.sh $room; done', 'not every room is warm');
  await answer(page, 'for room in lab bunks; do ./warm.sh $room; done');
  await page.click('.pick button >> nth=1');
  const loop = 'for room in kitchen lab bunks; do temp $room; done';
  await type(`echo "${loop}" >> check.sh`, 'The $room is gone');
  await type(`echo '${loop}' > check.sh`, 'One arrow replaces the whole file');
  await answer(page, "echo '#!/bin/bash' > check.sh");
  await type(`echo '${loop}' >> check.sh`, 'A new file may not run yet');
  await type('./check.sh', 'Permission denied');

  await start(5);
  await answer(page, 'crontab -l');
  await page.click('.pick button >> nth=1');
  await type('echo "3 0 * * * /base/backup.sh" | crontab -', 'at 00:03, every day');
  await type('echo "0 3 * * * /base/backup.sh" | crontab -', 'send both lines');
  await type('echo "*/10 * * * * /base/check.sh" | crontab -', 'the backup is gone');
});

test('Lemon cake: careless answers are caught and explained', async ({ page }) => {
  const type = async (typed: string, reply: string) => {
    await answer(page, typed);
    await expect(page.locator('#out')).toContainText(reply);
  };
  const start = async (n: number) => {
    if (!(await page.isVisible('#home'))) await page.click('#back');
    await page.click(`[data-c="${n}"]`);
  };
  await openGame(page, 'cloud');
  await start(1);
  await type('aws ec2', 'can do these here');
  await answer(page, 'aws sts get-caller-identity');
  await type('aws ec2 describe-instances', 'Reservations: []');
  await page.click('.pick button >> nth=1');
  await type('aws ec2 start-instances --instance-ids i-0cafe1e5', 'You are looking in eu-west-1');

  await start(2);
  await answer(page, 'aws s3 ls');
  await type('aws s3 mb s3://photos', 'shared by everybody in the world');
  await type('aws s3 mb s3://Odile_Photos', 'InvalidBucketName');
  await type('aws s3 mb s3://odile-pictures', 'A new jar on the shelf');
  await type('aws s3 cp cake.jpg s3://odile-pictures/', 'Now the other one');

  await start(3);
  await answer(page, 'cat warning.txt');
  await answer(page, 'aws iam list-access-keys --user-name bo');
  await page.click('.pick button >> nth=1');
  const key = (id: string, status: string) =>
    `aws iam update-access-key --user-name bo --access-key-id ${id} --status ${status}`;
  await type(key('AKIAIOSFODNN7EXAMPLE', 'inactive'), 'With a capital letter');
  await type(key('AKIAI44QH8DHBEXAMPLE', 'Inactive'), 'The oven goes ping');
  await answer(page, key('AKIAI44QH8DHBEXAMPLE', 'Active'));
  await type(key('AKIAIOSFODNN7EXAMPLE', 'Inactive'), 'You breathe out');
  await answer(page, 'aws iam list-attached-user-policies --user-name bo');
  const policy = (what: string, name: string) =>
    `aws iam ${what}-user-policy --user-name bo --policy-arn arn:aws:iam::aws:policy/${name}`;
  await type(policy('attach', 'AmazonS3ReadOnlyAccess'), 'the big one wins');
  await type(policy('detach', 'AdministratorAccess'), 'I feel safe');

  await start(4);
  await answer(page, 'sort -n bill.txt');
  await answer(page, 'aws ec2 describe-instances --region ap-southeast-2');
  await page.click('.pick button >> nth=1');
  const ids = '--instance-ids i-0bad0001 i-0bad0002 i-0bad0003';
  await type(`aws ec2 terminate-instances ${ids}`, 'You are looking in us-east-1');
  await type(
    `aws ec2 stop-instances --region ap-southeast-2 ${ids}`,
    'their disks still cost money',
  );
  await type('aws ec2 terminate-instances --instance-ids i-0cafe1e5', 'It means delete');
  await answer(page, `aws ec2 terminate-instances --region ap-southeast-2 ${ids}`);
  await answer(page, 'aws ec2 describe-security-groups');
  await type(
    'aws ec2 revoke-security-group-ingress --group-id sg-0f00d5ea --protocol tcp --port 443 --cidr 0.0.0.0/0',
    'the front door of the shop',
  );

  await start(5);
  await answer(page, 'aws autoscaling describe-auto-scaling-groups');
  const group = '--auto-scaling-group-name shop';
  await type(
    `aws autoscaling set-desired-capacity ${group} --desired-capacity 6`,
    'is above max value 1',
  );
  await type(
    `aws autoscaling update-auto-scaling-group ${group} --min-size 2`,
    'Change both at once',
  );
});

test('Docker: careless answers are caught and explained', async ({ page }) => {
  const type = async (typed: string, reply: string) => {
    await answer(page, typed);
    await expect(page.locator('#out')).toContainText(reply);
  };
  const start = async (n: number) => {
    if (!(await page.isVisible('#home'))) await page.click('#back');
    await page.click(`[data-c="${n}"]`);
  };
  const choose = (n: number) => page.locator('.pick button:not(:disabled)').nth(n).click();
  await openGame(page, 'docker');
  await start(1);
  await type('docker', 'In this story, docker knows');
  await answer(page, 'docker images');
  await type('docker run -d tickets', 'pull access denied for tickets');
  await type('docker run -d circuspomme/tickets', 'Docker gave it a name of its own');
  await type('docker run --name tickets circuspomme/tickets', 'stays in your terminal');
  await type('docker run -d --name tickets circuspomme/tickets', 'The container name "/tickets"');
  await answer(page, 'docker rm tickets');
  await answer(page, 'docker run -d --name tickets circuspomme/tickets');
  await answer(page, 'docker ps');
  await choose(1);
  await type('docker rm tickets', 'container is running');
  await type('docker stop tickets', 'it still has the name');
  await answer(page, 'docker rm tickets');
  await type(
    'docker run -d --name tickets -p 80:8080 circuspomme/tickets',
    'The window is not in the right place',
  );

  await start(2);
  await answer(page, 'cat Dockerfile');
  await type('docker build -t elephant', 'Do not forget the dot');
  await answer(page, 'docker build -t elephant .');
  await answer(page, 'docker run -d --name pudding elephant');
  await answer(page, 'docker ps -a');
  await choose(1);
  await type(`echo 'CMD ["python", "elephant.py"]' > Dockerfile`, 'One arrow replaced');
  await type('echo CMD ["python", "elephant.py"] >> Dockerfile', 'Mind the single quotes');
  await answer(page, `echo 'CMD ["python", "elephant.py"]' >> Dockerfile`);
  await type('docker build -t elephant .', '=> CACHED [4/5] RUN pip');
  await type('docker start pudding', 'started the old container again');

  await start(3);
  await type('docker ps', 'Nothing is running');
  await answer(page, 'docker ps -a');
  await answer(page, 'docker logs pudding');
  await choose(1);
  await answer(page, 'docker rm pudding');
  await type('docker run -d --name pudding -e town=Harrow elephant', 'in capital letters');
  await answer(page, 'docker rm pudding');
  await type('docker run -d --name pudding -e TOWN=Brill elephant', 'Good evening, Brill!');
  await answer(page, 'docker rm -f pudding');
  await answer(page, 'docker run -d --name pudding -e TOWN=Harrow elephant');
  await type('cat songs.txt', 'That is the file out here');
  await answer(page, 'docker exec pudding cat songs.txt');
  await choose(0);
  await answer(page, 'docker rm -f pudding');
  await type(
    'docker run -d --name pudding -e TOWN=Harrow elephant',
    'the image is still the old one',
  );
  await type('docker build -t elephant .', 'was made from the old one');

  await start(4);
  await type('docker rm -f book', 'You stop yourself just in time');
  await answer(page, 'docker exec book cat /data/names.txt');
  await choose(0);
  await answer(page, 'docker cp book:/data/names.txt .');
  await answer(page, 'docker volume create guestbook');
  await answer(page, 'docker rm -f book');
  await type('docker run -d --name book circuspomme/book', 'does not have the volume');
});

test('Lost letters: careless patterns are caught and explained', async ({ page }) => {
  const type = async (typed: string, reply: string) => {
    await answer(page, typed);
    await expect(page.locator('#out')).toContainText(reply);
  };
  const choose = (n: number) => page.locator('.pick button:not(:disabled)').nth(n).click();
  await openGame(page, 'regex');
  await page.click('[data-c="1"]');
  await type('lantern', 'It found nothing at all');
  await answer(page, 'Lantern');
  await choose(0);
  await type('Qu*ll', 'a star does not mean');
  await type('Qu.*', 'It also found Quinn');
  await answer(page, 'Qu.ll');
  await type('d', 'just the letter d');
  // The quick buttons type signs without spaces.
  await page.locator('#chips').getByText('\\d', { exact: true }).click();
  await expect(page.locator('#in')).toHaveValue('\\d');
  await page.press('#in', 'Enter');
  await type('14|7|120|3|62', 'Then the next tray slides in');
  await type('(\\d+)+', 'busy for years');
  await answer(page, '\\d+');
  await type('St.', 'it also takes Sto and Ste');

  await page.click('#back');
  await page.click('[data-c="4"]');
  await type('".*"', 'greedy');
  await answer(page, '".*?"');
  await type('\\d+\\.\\d+\\.\\d+', 'You found them all. Now put');
  await type('(\\d+\\.\\d+)\\.(\\d+)', 'that is 2 groups, and it should be 3');
  await answer(page, '(\\d+)\\.(\\d+)\\.(\\d+)');
  await type('3-2-1', 'they need a dollar sign');
  await type('$1-$2-$3', 'The first line should be 1984-11-03 Bergen');
});

test('Networking: mixing up the server and its gateway is explained', async ({ page }) => {
  await openGame(page, 'net');
  await page.click('[data-c="3"]');
  const out = page.locator('#out');
  await answer(page, 'ip addr');
  await page.locator('#out .pick button').nth(1).click();
  // The server does not have this address yet, so nobody answers.
  await answer(page, 'ping 10.0.5.10');
  await expect(out).toContainText('100% packet loss');
  await expect(out).toContainText('is the server itself: house 10');
  await answer(page, 'ping 10.0.55.10');
  await expect(out).toContainText('the server talking to itself');
  await answer(page, 'ping 10.0.5.1');
  await answer(page, 'ip addr add 10.0.5.10/24 dev eth0');
  // Now it does, but the goal is still to reach the router.
  await answer(page, 'ping 10.0.5.10');
  await expect(out).toContainText('reply from 10.0.5.10');
  await expect(page.locator('#g')).toContainText('10.0.5.1');
  await answer(page, 'ping 10.0.5.1');
  await expect(out).toContainText('the best noise I have ever hated');
});
