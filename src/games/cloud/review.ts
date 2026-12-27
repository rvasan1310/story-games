/** The review quiz for the cloud game. */
import { commandCheck } from '../../engine/command-check';
import type { Review } from '../../types';

const REGION = '( --region us-east-1)?';

export const review: Review = {
  intro:
    'The flower shop across the street has seen what you did for the bakery. They have a website too. It is on a phone, in a vase. No hints this time.',
  reference: `Computer  i-0f10e3a5
Buckets   tulip-photos
          tulip-customers
Group     garden
User      fleur
Wall      sg-0b0be5ed`,
  check: commandCheck(['aws', 'cat', 'ls', 'sort', 'grep']),
  questions: [
    // Chapter 1
    {
      id: 'empty',
      chapter: 1,
      idea: 'region',
      ask: 'You had a computer in the cloud yesterday. Today your list is empty. What do you check first?',
      options: [
        'If you are looking in the right region',
        'If somebody hacked you',
        'If the internet is working',
        'If the computer was too old',
      ],
      answer: 'If you are looking in the right region',
      why: 'You only ever see one region at a time. It happens to everybody.',
    },
    {
      id: 'start',
      chapter: 1,
      idea: 'aws ec2 start-instances',
      ask: "Switch the flower shop's computer on.",
      answer: 'aws ec2 start-instances --instance-ids i-0f10e3a5',
      accept: new RegExp(`^aws ec2 start-instances${REGION} --instance-ids i-0f10e3a5${REGION}$`),
    },
    {
      id: 'list',
      chapter: 1,
      idea: 'aws ec2 describe-instances',
      ask: 'List the computers that you rent.',
      answer: 'aws ec2 describe-instances',
      accept: new RegExp(`^aws ec2 describe-instances${REGION}( --output \\w+)?$`),
    },
    {
      id: 'who',
      chapter: 1,
      idea: 'aws sts get-caller-identity',
      ask: 'Something says "access denied". Check who you are signed in as.',
      answer: 'aws sts get-caller-identity',
    },
    {
      id: 'set-region',
      chapter: 1,
      idea: 'aws configure set region',
      ask: 'Make eu-west-1 your normal region.',
      answer: 'aws configure set region eu-west-1',
    },
    {
      id: 'instance',
      chapter: 1,
      idea: 'instance',
      ask: 'What is an "instance"?',
      options: [
        'A moment in time',
        'One rented computer',
        'A copy of a file',
        'A kind of password',
      ],
      answer: 'One rented computer',
      why: 'You can rent one for a minute, and give it back.',
    },
    {
      id: 'cloud',
      chapter: 1,
      idea: 'the cloud',
      ask: 'What is the cloud, really?',
      options: [
        'A program on your own computer',
        'Files that are sent through the air',
        "Somebody else's computers, that you rent",
        'A backup of the internet',
      ],
      answer: "Somebody else's computers, that you rent",
      why: 'Real ones, in real buildings, with real electricity bills.',
    },
    // Chapter 2
    {
      id: 'copy',
      chapter: 2,
      idea: 'aws s3 cp',
      ask: 'Copy rose.jpg into the bucket tulip-photos.',
      answer: 'aws s3 cp rose.jpg s3://tulip-photos/',
      accept: /^aws s3 cp (\.\/)?rose\.jpg s3:\/\/tulip-photos(\/|\/rose\.jpg)$/,
    },
    {
      id: 'open',
      chapter: 2,
      idea: 'public bucket',
      ask: 'Which of these buckets may be public?',
      options: [
        'The names and addresses of the customers',
        'The backup of the website',
        "The staff's passports",
        'The photos on the front page',
      ],
      answer: 'The photos on the front page',
      why: 'Everybody is supposed to see those. Everything else stays private.',
    },
    {
      id: 'close',
      chapter: 2,
      idea: 'aws s3api delete-bucket-policy',
      ask: 'tulip-customers has a policy that lets strangers in. Take that policy away.',
      answer: 'aws s3api delete-bucket-policy --bucket tulip-customers',
    },
    {
      id: 'inside',
      chapter: 2,
      idea: 'aws s3 ls',
      ask: 'See which files are in tulip-photos.',
      answer: 'aws s3 ls s3://tulip-photos',
      accept: /^aws s3 ls s3:\/\/tulip-photos\/?( --recursive)?$/,
    },
    {
      id: 'make',
      chapter: 2,
      idea: 'aws s3 mb',
      ask: 'Make a new bucket called tulip-invoices.',
      answer: 'aws s3 mb s3://tulip-invoices',
      accept: /^aws s3 mb s3:\/\/tulip-invoices\/?$/,
    },
    {
      id: 'name',
      chapter: 2,
      idea: 'bucket',
      ask: 'You want a bucket called "photos", and it says that the name is taken. By whom?',
      options: [
        'By you, in another region',
        'By somebody, somewhere in the world',
        'By the cloud company itself',
        'By your colleague',
      ],
      answer: 'By somebody, somewhere in the world',
      why: 'Bucket names are shared by everybody, so use a longer one.',
    },
    // Chapter 3
    {
      id: 'leak',
      chapter: 3,
      idea: 'access key',
      ask: 'You put an access key on GitHub by accident, and deleted it a minute later. What now?',
      options: [
        'Nothing, a minute is not long',
        'Make the project private',
        'Switch the key off, and make a new one',
        'Change your GitHub password',
      ],
      answer: 'Switch the key off, and make a new one',
      why: 'A minute is enough, and the old version is still in the history.',
    },
    {
      id: 'allowed',
      chapter: 3,
      idea: 'policy',
      ask: 'fleur only needs to look at the photos. Which policy do you give her?',
      options: [
        'AmazonS3ReadOnlyAccess',
        'AmazonS3FullAccess',
        'AdministratorAccess',
        'All three, to be safe',
      ],
      answer: 'AmazonS3ReadOnlyAccess',
      why: 'If her key is ever stolen, the thief can only look at flowers.',
    },
    {
      id: 'attach',
      chapter: 3,
      idea: 'aws iam attach-user-policy',
      ask: 'Give fleur the policy arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess.',
      answer:
        'aws iam attach-user-policy --user-name fleur --policy-arn arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess',
      accept:
        /^aws iam attach-user-policy --policy-arn arn:aws:iam::aws:policy\/AmazonS3ReadOnlyAccess --user-name fleur$/,
    },
    {
      id: 'switch-off',
      chapter: 3,
      idea: 'aws iam update-access-key',
      ask: "fleur's key AKIAIOSFODNN7EXAMPLE has leaked. Make it inactive.",
      answer:
        'aws iam update-access-key --user-name fleur --access-key-id AKIAIOSFODNN7EXAMPLE --status Inactive',
      accept:
        /^aws iam update-access-key(?=.* --user-name fleur( |$))(?=.* --access-key-id AKIAIOSFODNN7EXAMPLE( |$))(?=.* --status Inactive( |$))( --[a-z-]+ \w+){3}$/,
    },
    {
      id: 'iam',
      chapter: 3,
      idea: 'IAM',
      ask: 'What does IAM look after?',
      options: ['The bill', 'The weather in the cloud', 'Copies of your files', 'Who may do what'],
      answer: 'Who may do what',
      why: 'Users, keys and policies all live there.',
    },
    // Chapter 4
    {
      id: 'world',
      chapter: 4,
      idea: '0.0.0.0/0',
      ask: 'A security group lets 0.0.0.0/0 in on port 22. Is that a problem?',
      options: [
        'No, 0.0.0.0 is your own computer',
        'Yes, everybody in the world can try to sign in',
        'No, port 22 is for customers',
        'Only on weekends',
      ],
      answer: 'Yes, everybody in the world can try to sign in',
      why: 'On port 443 it is fine, because that is where the visitors of a website come in.',
    },
    {
      id: 'shut',
      chapter: 4,
      idea: 'aws ec2 revoke-security-group-ingress',
      ask: 'Close port 22 (tcp) of the wall sg-0b0be5ed to 0.0.0.0/0.',
      answer:
        'aws ec2 revoke-security-group-ingress --group-id sg-0b0be5ed --protocol tcp --port 22 --cidr 0.0.0.0/0',
      accept:
        /^aws ec2 revoke-security-group-ingress(?=.* --group-id sg-0b0be5ed( |$))(?=.* --protocol tcp( |$))(?=.* --port 22( |$))(?=.* --cidr 0\.0\.0\.0\/0( |$))( --[a-z-]+ \S+){4}$/,
    },
    {
      id: 'delete',
      chapter: 4,
      idea: 'aws ec2 terminate-instances',
      ask: 'You will never use the computer i-0f10e3a5 again. Delete it for good.',
      answer: 'aws ec2 terminate-instances --instance-ids i-0f10e3a5',
      accept: new RegExp(
        `^aws ec2 terminate-instances${REGION} --instance-ids i-0f10e3a5${REGION}$`,
      ),
    },
    {
      id: 'pay',
      chapter: 4,
      idea: 'pay for what you use',
      ask: 'What is the best first thing to do with a new cloud account?',
      options: [
        'Rent the biggest computer, to test it',
        'Share the password with the team',
        'Set an alarm for when the bill gets too high',
        'Open every port, so that nothing is blocked',
      ],
      answer: 'Set an alarm for when the bill gets too high',
      why: 'It takes a few minutes, and it catches both thieves and forgotten machines.',
    },
    {
      id: 'wall',
      chapter: 4,
      idea: 'security group',
      ask: 'What does a security group do?',
      options: [
        'It decides which traffic may reach a computer',
        'It is a team that answers alarms',
        'It scans your files for viruses',
        'It keeps your passwords',
      ],
      answer: 'It decides which traffic may reach a computer',
      why: 'It is a firewall, and it lists what may come in.',
    },
    // Chapter 5
    {
      id: 'more',
      chapter: 5,
      idea: 'scale out and in',
      ask: "It is almost Valentine's Day. Ask the group called garden for 5 copies.",
      answer:
        'aws autoscaling set-desired-capacity --auto-scaling-group-name garden --desired-capacity 5',
      accept:
        /^aws autoscaling (set-desired-capacity|update-auto-scaling-group) (--auto-scaling-group-name garden --desired-capacity 5|--desired-capacity 5 --auto-scaling-group-name garden)$/,
    },
    {
      id: 'zones',
      chapter: 5,
      idea: 'availability zone',
      ask: 'Why do you spread your copies over two availability zones?',
      options: [
        'It is twice as fast',
        'It is cheaper',
        'So that people in other countries can see it',
        'So that one building can lose power, and you stay online',
      ],
      answer: 'So that one building can lose power, and you stay online',
      why: 'They are separate buildings in the same region, with their own electricity.',
    },
    {
      id: 'balance',
      chapter: 5,
      idea: 'load balancer',
      ask: 'You have five copies of your website. How do the visitors find the right one?',
      options: [
        'They try all five',
        'A load balancer sends each of them to a copy',
        'Each copy has its own address, and they choose',
        'The fastest visitor gets the first copy',
      ],
      answer: 'A load balancer sends each of them to a copy',
      why: 'And if a copy stops answering, it does not send anybody there.',
    },
    {
      id: 'group',
      chapter: 5,
      idea: 'auto scaling group',
      ask: 'A group wants 4 copies, and one of them crashes at night. What happens?',
      options: [
        'The group starts a new one by itself',
        'The website goes offline',
        'It waits until somebody wakes up',
        'The other three stop as well',
      ],
      answer: 'The group starts a new one by itself',
      why: 'That is its job. It always tries to get back to the number that you asked for.',
    },
  ],
};
