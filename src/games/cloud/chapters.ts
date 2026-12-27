/** The Lemon Cake Incident: the story. */
import { changeMeter, chip, output, say, speaker, tip } from '../../engine/print';
import { file } from '../../engine/shell';
import { state } from '../../engine/state';
import { finish } from '../../engine/story';
import type { Chapter } from '../../types';
import { account, BILL, LEAKED, MINERS, OVEN, SHOP, WALL, WARNING } from './story-data';

const nana = speaker('NANA ODILE', 250);
const bo = speaker('BO', 340);

export const glossary: Record<string, string> = {
  'the cloud': "somebody else's computers, rented by the second",
  'aws sts get-caller-identity': 'shows who you are signed in as',
  instance: 'one rented computer',
  region: 'the part of the world where your things are. You only see one at a time',
  'aws configure set region': 'chooses the region you look at from now on',
  'aws ec2 describe-instances': 'lists your computers',
  'aws ec2 start-instances': 'switches a computer on',
  bucket: 'a place for files. Its name has to be new to the whole world',
  'aws s3 mb': 'makes a bucket',
  'aws s3 cp': 'copies a file in or out',
  'aws s3 ls': 'lists your buckets, or what is in one',
  'public bucket': 'one that anybody can read. Fine for photos, bad for secrets',
  'aws s3api delete-bucket-policy': 'takes away the rule that lets strangers in',
  IAM: 'decides who may do what',
  policy: 'a list of things somebody may do',
  'access key': 'a password for programs. Never put one in your code',
  'aws iam update-access-key': 'switches a key off, without deleting it',
  'aws iam attach-user-policy': 'gives somebody a policy',
  'pay for what you use': 'and for what you forgot to switch off',
  'aws ec2 terminate-instances': 'deletes a computer, for good',
  'security group': 'the wall around a computer. It lists which doors are open',
  '0.0.0.0/0': 'every address in the world',
  'aws ec2 revoke-security-group-ingress': 'closes one of those doors',
  'load balancer': 'sends each visitor to the computer that is least busy',
  'auto scaling group': 'keeps the right number of copies running',
  'availability zone': 'a separate building in the same region',
  'scale out and in': 'more copies when it is busy, fewer when it is not',
};

const mine = (text: string) => file(text, 'you');
const machine = (id: string) => state.account.machines.find((m: any) => m.id === id);
const isAws = (a: any, ...words: string[]) =>
  a.ok && a.name === 'aws' && words.every((word) => a.args.includes(word));

export const chapters: Record<number, Chapter> = {
  1: {
    name: 'Under the counter',
    line: "Your grandmother's lemon cake is suddenly famous, and her website runs on a laptop under the counter.",
    look: 'lemon',
    room: 'counter',
    teach: [
      'the cloud',
      'instance',
      'region',
      'aws configure set region',
      'aws ec2 start-instances',
    ],
    cwd: ['bakery'],
    know: ['aws sts get-caller-identity'],
    files: () => ({}),
    account: () =>
      account({
        region: 'eu-west-1',
        machines: [
          { id: SHOP, name: 'shop', type: 't3.small', region: 'us-east-1', status: 'stopped' },
        ],
      }),
    intro() {
      say(
        'Last night at nine, a singer with eighty million fans posted a photo of a lemon cake. "Found this in a tiny town," she wrote. "I cried." Then she posted the address of the shop.',
        'The shop belongs to your grandmother. Its website runs on a laptop from 2014, under the counter, next to the flour.',
      );
      nana('It is making a smell.');
      say('It is also making smoke.');
      bo(
        'Good thing I set up a spare. In the cloud! In the spring! I have not looked at it since the spring.',
      );
      tip(
        "<b>The cloud</b> is a polite name for somebody else's computers, in a very big building, that you can rent by the second. You talk to this one with a program called <code>aws</code>. First, see who it thinks you are: <code>aws sts get-caller-identity</code>",
      );
    },
    steps: [
      {
        goal: 'Ask the cloud who you are',
        hint: 'aws sts get-caller-identity',
        learn: ['the cloud', 'aws sts get-caller-identity'],
        check: (a) => a.ok && /user\/you/.test(a.text),
        onPass() {
          say(
            '<b>user/you</b>. That is you. Bo made the account on a napkin, but he made it properly.',
          );
          tip(
            "A computer that you rent is called an <b>instance</b>, and the service for it is <code>ec2</code>. See if Bo's spare is there: <code>aws ec2 describe-instances</code>",
          );
          chip('aws ec2 describe-instances');
        },
      },
      {
        goal: 'List the computers you rent',
        hint: 'aws ec2 describe-instances',
        learn: ['instance', 'aws ec2 describe-instances'],
        check(a) {
          if (!isAws(a, 'ec2', 'describe-instances')) return false;
          return a.text.includes(SHOP)
            ? 'You are ahead of the story! Now try it without <code>--region</code>, to see what Bo saw.'
            : true;
        },
        onPass() {
          say('<b>Reservations: []</b>. An empty list. Nothing at all.');
          bo('It was there! I swear it was there! I gave it a <i>name</i>!');
        },
      },
      { choice: 'where' },
      {
        goal: 'Look in the region us-east-1',
        hint: 'aws ec2 describe-instances --region us-east-1',
        learn: 'region',
        onStart() {
          tip(
            'The cloud is cut into <b>regions</b>, and each one is a real place. You only ever see one at a time, and yours is set to Ireland. Bo clicked the first one on the list, which is in Virginia: <code>aws ec2 describe-instances --region us-east-1</code>',
          );
          chip('--region us-east-1');
        },
        check: (a) =>
          a.ok &&
          a.text.includes(SHOP) &&
          (a.args.includes('--region') ||
            a.args.includes('--region=us-east-1') ||
            state.account.region === 'us-east-1'),
        onPass() {
          say(
            `There it is. <b>shop</b>, a small one, switched off since April. Its real name is <b>${SHOP}</b>.`,
          );
          tip(
            'You do not want to type the region every time. Make it the normal one: <code>aws configure set region us-east-1</code>',
          );
          chip('aws configure set region', 'us-east-1');
        },
      },
      {
        goal: 'Make us-east-1 your normal region',
        hint: 'aws configure set region us-east-1',
        learn: 'aws configure set region',
        check: () => state.account.region === 'us-east-1',
        onPass() {
          nana('The laptop has stopped making the smell. Now it is making a different one.');
          tip(
            `Switch the spare on, by its ID: <code>aws ec2 start-instances --instance-ids ${SHOP}</code>`,
          );
          chip('aws ec2 start-instances', '--instance-ids', SHOP);
        },
      },
      {
        goal: 'Switch the shop on',
        hint: `aws ec2 start-instances --instance-ids ${SHOP}`,
        learn: 'aws ec2 start-instances',
        check: () => machine(SHOP).status === 'running',
        onPass: () =>
          say(
            'Somewhere in Virginia, in a hall the size of a football field, one small light turns green.',
            'The website comes back. Bo pulls the plug out of the laptop, and Nana puts a tea towel over it, the way you would for a bird.',
          ),
      },
      { choice: 'end' },
    ],
    choices: {
      where: {
        options: [
          [
            '"Somebody deleted it."',
            () => {
              changeMeter(-3);
              bo('Who? The only people who know about it are us two and Nana.');
              nana('I did not touch the sky computer.');
            },
          ],
          [
            '"Maybe we are looking in the wrong place."',
            () => {
              state.trust++;
              say('It is the most useful sentence in this whole job.');
            },
          ],
          [
            '"Let us just make a new one."',
            () => {
              changeMeter(-3);
              bo(
                'With all the cakes in it? I typed those in <i>by hand</i>. There were forty cakes.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Write the ID and the region on the wall',
            () => {
              state.trust++;
              state.carry.wall = 1;
              finish('wall');
            },
          ],
          [
            'Explain to Nana where her shop is now',
            () => {
              state.trust++;
              finish('nana');
            },
          ],
          ['Look at the orders', () => finish('orders')],
        ],
      },
    },
    endings: {
      wall: [
        'On the wall',
        'You write it in flour, because that is what there is. By lunch, three people have asked if it is a recipe. On Thursday night, when you need it, it is still there.',
      ],
      nana: [
        'In Virginia',
        '"So my cakes are in America," says Nana. No, you say, only the list of them. She thinks about it. "And if the building burns down?" It is a very good question, and you do not have a good answer yet. "Hm," she says.',
      ],
      orders: [
        'Orders',
        'There are eleven, which is a good month. You go to get a coffee. When you come back, there are four hundred and six.',
      ],
    },
    outro: () =>
      say(
        'By evening, the website is slow. It is not the orders. It is the photographs. Forty cakes, and Bo took every picture with a very expensive camera.',
      ),
  },

  2: {
    name: 'Jars',
    line: 'Photos do not belong on a computer that is busy selling cake. And one jar on the shelf has no lid.',
    look: 'lemon',
    room: 'shelf',
    teach: [
      'bucket',
      'aws s3 mb',
      'aws s3 cp',
      'aws s3 ls',
      'public bucket',
      'aws s3api delete-bucket-policy',
    ],
    cwd: ['bakery'],
    know: ['ls', 'aws s3 ls'],
    files: () => ({
      'bread.jpg': mine('(a photo of a loaf of bread, 9 MB)'),
      'cake.jpg': mine('(a photo of a lemon cake, 14 MB)'),
    }),
    account: () =>
      account({
        buckets: { 'odile-recipes': { files: ['lemon-cake-SECRET.txt'], public: true } },
      }),
    intro() {
      say(
        'The little computer in Virginia is doing two jobs. It sells cakes, and it carries fourteen megabytes of lemon icing to every single person who looks.',
      );
      bo('Can we not just rent a bigger one?');
      say('You could. Or you could stop asking a shop assistant to also be a warehouse.');
      tip(
        'Files go in <b>S3</b>. You put them in a <b>bucket</b>, which is a jar with a name on it, and it never gets full. See if there are any: <code>aws s3 ls</code>',
      );
    },
    steps: [
      {
        goal: 'See which buckets there are',
        hint: 'aws s3 ls',
        learn: 'aws s3 ls',
        check: (a) => a.ok && /odile-recipes/.test(a.text),
        onPass() {
          say('One. It is called <b>odile-recipes</b>. You did not make it.');
          bo('That was me, practicing. It is only a test. I think.');
          tip(
            'You will come back to that one. First, a new bucket for the photos. <code>aws s3 mb</code> makes a bucket. The name has to be different from every other bucket <b>in the world</b>, so make it yours: <code>aws s3 mb s3://odile-cake-photos</code>',
          );
          chip('aws s3 mb', 's3://odile-cake-photos');
        },
      },
      {
        goal: 'Make a bucket for the photos',
        hint: 'aws s3 mb s3://odile-cake-photos',
        learn: ['bucket', 'aws s3 mb'],
        check: () => Object.keys(state.account.buckets).length > 1,
        onPass() {
          state.photos = Object.keys(state.account.buckets).find((x) => x !== 'odile-recipes');
          say('A new jar on the shelf. It costs nothing until there is something in it.');
          tip(
            `Now copy a photo into it. First the file, then the bucket: <code>aws s3 cp cake.jpg s3://${state.photos}/</code>`,
          );
          chip('aws s3 cp', 'cake.jpg', 'bread.jpg', `s3://${state.photos}/`);
        },
      },
      {
        goal: 'Copy cake.jpg and bread.jpg into your bucket',
        hint: '',
        hintText() {
          const { files } = state.account.buckets[state.photos];
          const next = ['cake.jpg', 'bread.jpg'].find((name) => !files.includes(name));
          return `One at a time: <code>aws s3 cp ${next} s3://${state.photos}/</code>`;
        },
        learn: 'aws s3 cp',
        check(a) {
          const { files } = state.account.buckets[state.photos];
          if (['cake.jpg', 'bread.jpg'].every((name) => files.includes(name))) return true;
          return a.ok && files.length === 1 ? 'One is in the jar. Now the other one.' : false;
        },
        onPass() {
          say(
            'Bo changes one line on the website, and it is fast again. The pictures now come out of the jar, and the shop only has to sell cake.',
          );
          tip(
            'Now that other bucket. See what is in it: <code>aws s3 ls s3://odile-recipes</code>',
          );
          chip('s3://odile-recipes');
        },
      },
      {
        goal: "Look inside Bo's bucket, odile-recipes",
        hint: 'aws s3 ls s3://odile-recipes',
        check: (a) => a.ok && /SECRET/.test(a.text),
        onPass() {
          say('<b>lemon-cake-SECRET.txt</b>. You turn around slowly.');
          bo('It was the only file I had.');
          say(
            "It is the recipe. Her mother's. There are four people alive who have read it, and one of them is not allowed at Christmas.",
          );
          tip(
            'A bucket is private, unless somebody adds a rule that opens it. Ask if this one is open: <code>aws s3api get-bucket-policy-status --bucket odile-recipes</code>',
          );
          chip('aws s3api get-bucket-policy-status', '--bucket odile-recipes');
        },
      },
      {
        goal: 'Find out if odile-recipes is public',
        hint: 'aws s3api get-bucket-policy-status --bucket odile-recipes',
        learn: 'public bucket',
        check: (a) => a.ok && /IsPublic: true/.test(a.text),
        onPass: () =>
          say(
            '<b>IsPublic: true</b>. Anybody in the world who knows the name can read it. The name is "odile-recipes".',
          ),
      },
      { choice: 'open' },
      {
        goal: 'Take away the rule that lets strangers in',
        hint: 'aws s3api delete-bucket-policy --bucket odile-recipes',
        learn: 'aws s3api delete-bucket-policy',
        onStart() {
          tip(
            'The rule is called a <b>bucket policy</b>. Without it, the bucket is private again: <code>aws s3api delete-bucket-policy --bucket odile-recipes</code>',
          );
          chip('aws s3api delete-bucket-policy');
        },
        check: () => !state.account.buckets['odile-recipes'].public,
        onPass: () =>
          say(
            'The lid goes on. You find out later that it was open for one hundred and eleven days.',
          ),
      },
      { choice: 'end' },
    ],
    choices: {
      open: {
        options: [
          [
            '"Why would anybody make it public?"',
            () => {
              state.trust++;
              bo(
                'I wanted to see it on my phone. It said "access denied". So I looked it up, and somebody on the internet said to paste this one thing, and then it worked.',
              );
              say('That is how nearly all of them happen.');
            },
          ],
          [
            '"Delete the whole bucket."',
            () => {
              changeMeter(-2);
              bo('That is the only copy that is not in her head.');
              say('You both look at Nana. She is seventy-nine, and she is standing on a chair.');
            },
          ],
          [
            '"Who has looked at it?"',
            () => {
              changeMeter(-2);
              say(
                'Nobody knows. Writing down who opens a bucket is something you have to switch on <b>before</b>. You make a note.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Tell Nana',
            () => {
              state.trust++;
              state.carry.told = 1;
              finish('tell');
            },
          ],
          ['Let Bo tell her', () => finish('bo')],
          [
            'Search the internet for the recipe',
            () => {
              changeMeter(-3);
              finish('search');
            },
          ],
        ],
      },
    },
    endings: {
      tell: [
        'Four people',
        'She listens to all of it. "One hundred and eleven days," she says. Then she begins to laugh. "They will use normal lemons," she says. "Everybody uses normal lemons." You realize that the file does not say anything about the lemons.',
      ],
      bo: [
        'Behind the flour',
        'He takes his hat off to do it. You can only see them through the little window. She says one thing. He says three. Then she hands him an apron, and he is not seen again until Sunday.',
      ],
      search: [
        'Page six',
        'You find it on page six, on a forum, posted by somebody called crumbfan88. Underneath, there are fourteen comments. They all say the same thing. "Tried it. Nice. Something is missing."',
      ],
    },
    outro: () =>
      say(
        'At ten that night there is an email. It is not from a customer. The subject is "Your access key is public".',
      ),
  },

  3: {
    name: 'Spare keys',
    line: "One of Bo's keys is on the internet, and it opens everything. Find out which one, before somebody else does.",
    look: 'lemon',
    room: 'keys',
    teach: [
      'IAM',
      'access key',
      'aws iam update-access-key',
      'policy',
      'aws iam attach-user-policy',
    ],
    cwd: ['bakery'],
    know: ['ls', 'cat'],
    files: () => ({ 'warning.txt': mine(WARNING) }),
    account: () =>
      account({
        users: {
          you: { policies: ['AdministratorAccess'], keys: [] },
          bo: {
            policies: ['AdministratorAccess'],
            keys: [
              { id: OVEN, active: true },
              { id: LEAKED, active: true },
            ],
          },
        },
      }),
    intro() {
      say('You are the only one still in the bakery. The ovens are ticking as they cool down.');
      tip('Read the email: <code>cat warning.txt</code>');
      state.seen.push('warning.txt');
    },
    steps: [
      {
        goal: 'Read the warning',
        hint: 'cat warning.txt',
        learn: 'access key',
        check: (a) => a.ok && a.text.includes(LEAKED),
        onPass() {
          say('You call Bo. He answers in the dark.');
          bo(
            'I put the cake website on GitHub. I was proud of it. There was a file with the... oh. Oh no.',
          );
          tip(
            'An <b>access key</b> is a password for programs. Robots read everything that is new on the internet, all day, looking for exactly this. It takes them about a minute. See which keys Bo has: <code>aws iam list-access-keys --user-name bo</code>',
          );
          chip('aws iam list-access-keys', '--user-name bo');
        },
      },
      {
        goal: "List Bo's keys",
        hint: 'aws iam list-access-keys --user-name bo',
        learn: 'IAM',
        check: (a) => a.ok && a.text.includes(LEAKED) && a.text.includes(OVEN),
        onPass() {
          say('There are <b>two</b>, and both of them are active.');
          bo(
            'One is for the website. The other one is in the oven! The oven tells my phone when the bread is ready! Do not turn off the oven!',
          );
        },
      },
      { choice: 'both' },
      {
        goal: 'Switch off the key from the email, and only that one',
        hint: `aws iam update-access-key --user-name bo --access-key-id ${LEAKED} --status Inactive`,
        learn: 'aws iam update-access-key',
        onStart() {
          tip(
            `Compare the ID with the email. Then switch it off. You are not deleting it, so you can go back if you are wrong: <code>aws iam update-access-key --user-name bo --access-key-id ${LEAKED} --status Inactive</code>`,
          );
          chip('aws iam update-access-key', '--access-key-id', LEAKED, '--status Inactive');
        },
        check() {
          const [oven, leaked] = [OVEN, LEAKED].map(
            (id) => state.account.users.bo.keys.find((key: any) => key.id === id).active,
          );
          if (!oven) {
            changeMeter(-2);
            return `The oven goes <i>ping</i> and turns itself off. Wrong key. Switch it back on: <code>aws iam update-access-key --user-name bo --access-key-id ${OVEN} --status Active</code>`;
          }
          return !leaked;
        },
        onPass() {
          say(
            'It is over in half a second. The key on the internet is now only a line of letters. You breathe out.',
          );
          tip(
            'Now the bigger question. What could somebody do with it, while it worked? <code>aws iam list-attached-user-policies --user-name bo</code>',
          );
          chip('aws iam list-attached-user-policies');
        },
      },
      {
        goal: 'See what Bo is allowed to do',
        hint: 'aws iam list-attached-user-policies --user-name bo',
        learn: 'policy',
        check: (a) => a.ok && /PolicyName: AdministratorAccess/.test(a.text),
        onPass() {
          say('<b>AdministratorAccess</b>. Everything. All of it. Everywhere.');
          bo(
            'I only need to look at the photos. I clicked the top one. It was the <i>top one</i>.',
          );
          tip(
            'A <b>policy</b> is a list of things that somebody may do. Give him a small one first: <code>aws iam attach-user-policy --user-name bo --policy-arn arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess</code>',
          );
          chip(
            'aws iam attach-user-policy',
            'aws iam detach-user-policy',
            '--policy-arn',
            'arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess',
            'arn:aws:iam::aws:policy/AdministratorAccess',
          );
        },
      },
      {
        goal: 'Let Bo look at files (AmazonS3ReadOnlyAccess), and take away AdministratorAccess',
        hint: '',
        hintText() {
          const { policies } = state.account.users.bo;
          return !policies.includes('AmazonS3ReadOnlyAccess')
            ? 'First give him the small one: <code>aws iam attach-user-policy --user-name bo --policy-arn arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess</code>'
            : 'Now take the big one away, with <b>detach</b>: <code>aws iam detach-user-policy --user-name bo --policy-arn arn:aws:iam::aws:policy/AdministratorAccess</code>';
        },
        learn: 'aws iam attach-user-policy',
        check(a) {
          const { policies } = state.account.users.bo;
          const [small, big] = ['AmazonS3ReadOnlyAccess', 'AdministratorAccess'].map((name) =>
            policies.includes(name),
          );
          if (policies.includes('AmazonS3FullAccess'))
            return 'That one lets him change and delete every file. He only needs to look. Take it away, and use <b>AmazonS3ReadOnlyAccess</b>.';
          if (small && !big) return true;
          if (!a.ok) return false;
          if (small && isAws(a, 'attach-user-policy'))
            return 'He has the small one. But he still has the big one too, and the big one wins. Take it away with <code>aws iam detach-user-policy</code>.';
          if (!big && !small)
            return 'Now he cannot do anything at all. Give him <b>AmazonS3ReadOnlyAccess</b>, so that he can look at the photos.';
          return false;
        },
        onPass() {
          bo(
            'I can still see the cakes. I tried to delete one, and it said no. I feel <i>safe</i>.',
          );
          say('It is one in the morning. You check the time on the first line of that email.');
        },
      },
      { choice: 'end' },
    ],
    choices: {
      both: {
        options: [
          [
            '"Switch them both off. Safety first."',
            () => {
              changeMeter(-3);
              say(
                'You think about it. There are sixty loaves in that oven for the morning. The email tells you exactly which key it is. You do not have to guess.',
              );
            },
          ],
          [
            '"Which one is in the email?"',
            () => {
              state.trust++;
              say(
                'You put them next to each other. They look alike, and they are not alike at all.',
              );
            },
          ],
          [
            '"Just delete the file from GitHub."',
            () => {
              changeMeter(-3);
              bo('I did! I did that first!');
              say(
                'It does not help. GitHub remembers every version, and so does everybody who copied it. Once a key has been public, it is finished.',
              );
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Ask when the key was put online',
            () => {
              state.trust++;
              state.carry.when = 1;
              finish('when');
            },
          ],
          ['Go to bed', () => finish('bed')],
          [
            'Teach Bo how to keep keys out of his code',
            () => {
              state.trust++;
              finish('teach');
            },
          ],
        ],
      },
    },
    endings: {
      when: [
        'Nine days',
        '"The day I finished it," says Bo. "I remember, because I had a cake." You count on your fingers. Nine days. It takes a robot one minute. You do not go to bed after all.',
      ],
      bed: [
        'In bed',
        'You sleep very well. You fixed the key, and you fixed the policy, and you are proud of it. There is only one thing you did not ask, and it will be on the bill.',
      ],
      teach: [
        'A different file',
        'You show him over the phone. The key goes in a separate file. The name of that file goes in another file, called .gitignore, which means "do not take this one with you". He writes it on his arm. He still has it on his arm on Saturday.',
      ],
    },
    outro: () =>
      say(
        'Three days later, on Thursday evening, the first bill arrives. Nana puts on her glasses.',
      ),
  },

  4: {
    name: 'The bill',
    line: 'It should have been twenty dollars. Somebody has been using your account, on the other side of the world.',
    look: 'lemon',
    room: 'window',
    teach: [
      'pay for what you use',
      'aws ec2 terminate-instances',
      'security group',
      '0.0.0.0/0',
      'aws ec2 revoke-security-group-ingress',
    ],
    cwd: ['bakery'],
    know: ['cat', 'sort', 'aws ec2 describe-instances'],
    files: () => ({ 'bill.txt': mine(BILL) }),
    account: () =>
      account({
        machines: [
          { id: SHOP, name: 'shop', type: 't3.small', region: 'us-east-1', status: 'running' },
          ...MINERS.map((id) => ({
            id,
            name: 'unknown',
            type: 'g5.8xlarge',
            region: 'ap-southeast-2',
            status: 'running' as const,
          })),
        ],
        walls: {
          [WALL]: {
            name: 'shop-wall',
            rules: [
              { port: 443, from: '0.0.0.0/0' },
              { port: 22, from: '0.0.0.0/0' },
            ],
          },
        },
      }),
    intro() {
      nana('Two thousand nine hundred dollars. For a <i>list of cakes</i>.');
      say('Nobody says anything. In the kitchen, the timer goes off, and nobody moves.');
      tip(
        'In the cloud, you <b>pay for what you use</b>, by the second. That is wonderful, until something is used that you do not know about. Put the bill in order, with the smallest first: <code>sort -n bill.txt</code>',
      );
      chip('sort -n', 'bill.txt');
    },
    steps: [
      {
        goal: 'Put the bill in order of cost',
        hint: 'sort -n bill.txt',
        learn: 'pay for what you use',
        check(a) {
          const lines = a.text.trim().split('\n');
          if (!a.ok || lines.length !== 6) return false;
          const costs = lines.map(parseFloat);
          const up = [...costs].sort((x, y) => x - y).join();
          return [costs.join(), [...costs].reverse().join()].includes(up)
            ? true
            : 'That is not in order of cost. <code>-n</code> makes it sort by number.';
        },
        onPass() {
          say(
            'Twenty-two dollars, for everything you know about. And then one line: <b>2914.40, machines, ap-southeast-2</b>.',
          );
          bo('Where is that?');
          say('It is in Sydney. None of you has ever been to Sydney.');
          tip('Look there: <code>aws ec2 describe-instances --region ap-southeast-2</code>');
          chip('--region ap-southeast-2');
        },
      },
      {
        goal: 'See what is running in ap-southeast-2',
        hint: 'aws ec2 describe-instances --region ap-southeast-2',
        check: (a) => a.ok && MINERS.every((id) => a.text.includes(id)),
        onPass() {
          state.found = true;
          say(
            'Three of them. They are big, the kind that people use for science. No name. They started twelve days ago, about one minute after Bo was proud of his website.',
          );
          bo('What are they <i>doing</i>?');
          say(
            'Making digital money, for somebody you will never meet, with a very large amount of your electricity.',
          );
        },
      },
      { choice: 'stop' },
      {
        goal: 'Delete all three machines in ap-southeast-2',
        hint: `aws ec2 terminate-instances --region ap-southeast-2 --instance-ids ${MINERS.join(' ')}`,
        learn: 'aws ec2 terminate-instances',
        onStart() {
          tip(
            `<b>Stop</b> only pauses a machine, and you keep paying for its disk. <b>Terminate</b> deletes it for good. You can name several at once: <code>aws ec2 terminate-instances --region ap-southeast-2 --instance-ids ${MINERS.join(' ')}</code>`,
          );
          chip('aws ec2 terminate-instances', '--instance-ids', ...MINERS);
        },
        check(a) {
          const status = MINERS.map((id) => machine(id).status);
          if (status.every((x) => x === 'terminated')) return true;
          if (!a.ok) return false;
          if (isAws(a, 'stop-instances'))
            return 'They have stopped. But they are still there, their disks still cost money, and anybody with a key could start them again. Use <b>terminate</b>.';
          const left = status.filter((x) => x !== 'terminated').length;
          return left < 3 ? `${3 - left} gone. ${left} left.` : false;
        },
        onPass() {
          say(
            'Three lights go out in Sydney. The bill stops. You had not noticed that you were standing up.',
          );
          tip(
            'While you are here, check your own front door. The wall around your shop is called a <b>security group</b>: <code>aws ec2 describe-security-groups</code>',
          );
          chip('aws ec2 describe-security-groups');
        },
      },
      {
        goal: 'See which doors of the shop are open',
        hint: 'aws ec2 describe-security-groups',
        learn: ['security group', '0.0.0.0/0'],
        check: (a) => a.ok && /Port: 22/.test(a.text),
        onPass() {
          say(
            'Two doors. <b>443</b> is where the customers come in. And <b>22</b> is where <i>you</i> come in, to repair things.',
          );
          tip(
            '<b>0.0.0.0/0</b> means every address in the world. For customers, that is the idea. For the repair door, it means that everybody in the world may stand there and try the handle.',
          );
        },
      },
      {
        goal: 'Close port 22 to the world',
        hint: `aws ec2 revoke-security-group-ingress --group-id ${WALL} --protocol tcp --port 22 --cidr 0.0.0.0/0`,
        learn: 'aws ec2 revoke-security-group-ingress',
        onStart() {
          tip(
            `Say exactly which rule you take away: <code>aws ec2 revoke-security-group-ingress --group-id ${WALL} --protocol tcp --port 22 --cidr 0.0.0.0/0</code>`,
          );
          chip(
            'aws ec2 revoke-security-group-ingress',
            `--group-id ${WALL}`,
            '--protocol tcp',
            '--port 22',
            '--cidr 0.0.0.0/0',
          );
        },
        check: () => !state.account.walls[WALL].rules.some((rule: any) => rule.port === 22),
        onPass: () =>
          say('Click. One window less. It is raining, you notice. It has been raining for hours.'),
      },
      { choice: 'end' },
    ],
    choices: {
      stop: {
        options: [
          [
            '"Change the password first."',
            () => {
              state.trust++;
              say(
                'You did, on Monday. The key they used has been dead for three days. But a machine does not stop when its key does. It has been running ever since.',
              );
            },
          ],
          [
            '"Can we keep one? They look expensive."',
            () => {
              changeMeter(-3);
              nana('Is that what we are paying for? While you <i>look</i> at them?');
            },
          ],
          [
            '"Delete them. All three. Now."',
            () => {
              changeMeter(2);
              nana('That one. Listen to that one.');
            },
          ],
        ],
      },
      end: {
        options: [
          [
            'Write to the cloud company, and explain what happened',
            () => {
              state.trust++;
              state.carry.wrote = 1;
              finish('write');
            },
          ],
          [
            'Set an alarm that goes off at thirty dollars',
            () => {
              state.trust++;
              finish('alarm');
            },
          ],
          ['Hide the bill from Nana', () => finish('hide')],
        ],
      },
    },
    endings: {
      write: [
        'Dear sir or madam',
        'You tell them everything, in order, with the times. You do not blame Bo. Two days later there is an answer from somebody called Priti. They will take most of it off the bill, this once. "Thank you for the clear timeline," she writes. "Also, is this <i>the</i> lemon cake?"',
      ],
      alarm: [
        'Thirty dollars',
        'It takes four minutes to make, and it would have saved you twelve days. From now on, if the bill goes over thirty dollars, every phone in the family makes the sound of an egg timer. It goes off once, in December. It was the Christmas cakes. It was fine.',
      ],
      hide: [
        'Behind the flour',
        'You put it behind the flour. She has worked in that kitchen for fifty-six years. She finds it in nine minutes. "I am not angry about the money," she says, which is how you know exactly what she is angry about.',
      ],
    },
    outro: () =>
      say(
        'On Saturday morning, Nana gets a phone call, and writes something on her hand. The singer is on television tonight. She is going to bake the cake. Live.',
      ),
  },

  5: {
    name: 'Saturday, nine p.m.',
    line: 'Two million people are about to look for one cake. One small computer will not be enough.',
    look: 'lemon',
    room: 'queue',
    teach: ['load balancer', 'auto scaling group', 'availability zone', 'scale out and in'],
    redo: 'Do something else with Sunday morning',
    cwd: ['bakery'],
    know: ['aws autoscaling describe-auto-scaling-groups'],
    files: () => ({}),
    account: () => account({ scaling: { min: 1, max: 1, desired: 1, zones: ['us-east-1a'] } }),
    intro() {
      say(
        'It is seven in the evening. The whole family is in the kitchen, and so are some people you have never seen before.',
      );
      bo(
        'I made something this week. It is a thing that sits in front of the shop, and if there is more than one shop, it sends every customer to the one that is least busy.',
      );
      say('That is called a <b>load balancer</b>. You are impressed, and you tell him so.');
      bo('The only problem is that there is one shop.');
      tip(
        'The shops behind it belong to an <b>auto scaling group</b>, which keeps the right number of copies running. See how it is set: <code>aws autoscaling describe-auto-scaling-groups</code>',
      );
    },
    steps: [
      {
        goal: 'See how many copies of the shop there may be',
        hint: 'aws autoscaling describe-auto-scaling-groups',
        learn: ['load balancer', 'auto scaling group'],
        check: (a) => a.ok && /DesiredCapacity: 1/.test(a.text),
        onPass() {
          say(
            'At least 1, at most 1, and it would like 1. All of them in <b>us-east-1a</b>, which is one building.',
          );
          nana('And if the building burns down?');
          say('She has been waiting to ask that again since Monday.');
          tip(
            'A region has several <b>availability zones</b>. They are separate buildings, with their own power. Use two, so that one can fail: <code>aws autoscaling update-auto-scaling-group --auto-scaling-group-name shop --availability-zones us-east-1a us-east-1b</code>',
          );
          chip(
            'aws autoscaling update-auto-scaling-group',
            '--auto-scaling-group-name shop',
            '--availability-zones us-east-1a us-east-1b',
          );
        },
      },
      {
        goal: 'Spread the shop over two buildings, us-east-1a and us-east-1b',
        hint: 'aws autoscaling update-auto-scaling-group --auto-scaling-group-name shop --availability-zones us-east-1a us-east-1b',
        learn: 'availability zone',
        check: () => new Set(state.account.scaling.zones).size > 1,
        onPass() {
          nana('Good.');
          say(
            'She goes back to the icing. It is the longest conversation about computers she has ever had.',
          );
          tip(
            'Next, let the group grow. At least 2 copies, one in each building, and at most 8, so that it cannot run away with the money: <code>aws autoscaling update-auto-scaling-group --auto-scaling-group-name shop --min-size 2 --max-size 8</code>',
          );
          chip('--min-size 2', '--max-size 8');
        },
      },
      {
        goal: 'Allow between 2 and 8 copies',
        hint: 'aws autoscaling update-auto-scaling-group --auto-scaling-group-name shop --min-size 2 --max-size 8',
        check(a) {
          const { min, max } = state.account.scaling;
          if (min === 2 && max === 8) return true;
          return isAws(a, 'update-auto-scaling-group')
            ? `It is now at least <b>${min}</b> and at most <b>${max}</b>. You want 2 and 8.`
            : false;
        },
        onPass() {
          say("Twenty to nine. In the studio, somebody puts flour on the singer's nose.");
          tip(
            'You know when the crowd is coming, so do not wait for it. Ask for six copies now: <code>aws autoscaling set-desired-capacity --auto-scaling-group-name shop --desired-capacity 6</code>',
          );
          chip('aws autoscaling set-desired-capacity', '--desired-capacity 6');
        },
      },
      {
        goal: "Have 6 copies ready before nine o'clock",
        hint: 'aws autoscaling set-desired-capacity --auto-scaling-group-name shop --desired-capacity 6',
        learn: 'scale out and in',
        check(a) {
          const { desired } = state.account.scaling;
          if (desired === 6) return true;
          return isAws(a, 'set-desired-capacity')
            ? `That is ${desired}. Bo has done the sums, and it is six.`
            : false;
        },
        onPass() {
          say(
            "Six small lights, three in each building. And then it is nine o'clock.",
            'She breaks an egg. She says the name of the town. Two million people pick up their phones.',
          );
          output('21:00     40 visitors\n21:02   9000 visitors\n21:04  61000 visitors');
          state.dark = true;
          say(
            'And at 21:06, because it is that kind of week, the power goes out in one of the two buildings.',
          );
          bo('We lost three! We lost <i>three</i>!');
        },
      },
      { choice: 'half' },
      () => {
        state.dark = false;
        say(
          'The other three carry it. For ninety seconds the shop is slow, and nobody on television notices. The group sees that it has three copies and wants six, so it starts three more, in the building that still has light. Nobody typed anything.',
          'By ten, there are four thousand orders for a lemon cake, and Nana has found out about it, and is sitting down.',
        );
        tip(
          'It is Sunday morning now, and it is quiet. You are still paying for six. Go back to two: <code>aws autoscaling set-desired-capacity --auto-scaling-group-name shop --desired-capacity 2</code>',
        );
        chip('--desired-capacity 2');
      },
      {
        goal: 'Go back to 2 copies, now that it is quiet',
        hint: 'aws autoscaling set-desired-capacity --auto-scaling-group-name shop --desired-capacity 2',
        check: () => state.account.scaling.desired === 2,
        onPass: () =>
          say(
            'Four lights go out, and nobody misses them. That is the whole trick. You were only big for as long as you had to be.',
          ),
      },
      { choice: 'end' },
    ],
    choices: {
      half: {
        options: [
          [
            '"Start three more by hand!"',
            () => {
              changeMeter(-3);
              say(
                'You start typing. You make a mistake. When you look up, somebody has already done it.',
              );
            },
          ],
          [
            '"Wait. Watch what it does."',
            () => {
              state.trust++;
              say('It is very hard to keep your hands still. You sit on them.');
            },
          ],
          [
            'Look at Nana',
            () => {
              state.trust++;
              nana('I <i>told</i> you about the building.');
            },
          ],
        ],
      },
      end: {
        options: [
          ['Help with four thousand cakes', () => finish('bake')],
          ['Write down everything you built, on one page', () => finish('page')],
          ['Take Nana to see the sea', () => finish('sea')],
        ],
      },
    },
    endings: {
      bake: [
        'Four thousand',
        () =>
          `It takes eleven weeks. The whole street helps. ${state.carry.told ? 'On the third day, Nana calls you over, looks left and right, and tells you about the lemons.' : 'You ask Nana about the lemons, and she pretends not to hear you.'} In the evenings your hands smell of sugar, and two small lights are on in Virginia, and it costs about as much as one cake a week.`,
      ],
      page: [
        'One page',
        'A wall, two buildings, some jars, and who has which key. It fits on one sheet of baking paper. In the autumn, a bakery three towns away calls, and asks how you did it. You send them a photo of it. Then somebody else calls. By spring, it is your job.',
      ],
      sea: [
        'The sea',
        'She has not closed the shop on a Sunday since 1971. She stands on the beach with her shoes in her hand. "And it is working now?" she asks. "Without us?" You show her, on your phone. An order comes in while she is holding it. She gives it back. "Hm," she says, and walks into the water.',
      ],
    },
    outro: () =>
      say(
        '<b>The end.</b> You rented a computer, filled a jar, found a lost key, stopped a thief, and stood in front of two million people without falling over. The laptop is still under the counter. Nana says it keeps the flour warm.',
      ),
  },
};
