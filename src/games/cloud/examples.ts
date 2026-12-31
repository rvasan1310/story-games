/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
  'the cloud': [
    '',
    'Your photos on your phone are also on a computer in a big building, far away.',
    'You need a computer or space today, and do not want to buy one.',
  ],
  'aws sts get-caller-identity': [
    'aws sts get-caller-identity',
    'Shows the account and the user that you are signed in with.',
    'Something says "access denied", and you may be the wrong user.',
  ],
  instance: [
    '',
    'You rent one for an afternoon, test your website on it, and give it back.',
    'You need a computer that is always on, and not under your desk.',
  ],
  region: [
    '',
    'us-east-1 is in Virginia, and eu-west-1 is in Ireland. Your list only shows one of them.',
    'You choose one close to your visitors. And when something is "gone", you look here first.',
  ],
  'aws configure set region': [
    'aws configure set region eu-west-1',
    'From now on, every command looks at Ireland.',
    'You are tired of typing --region every time.',
  ],
  'aws ec2 describe-instances': [
    'aws ec2 describe-instances',
    'Lists the computers that you rent in this region.',
    'You want to know what is running, and what you are paying for.',
  ],
  'aws ec2 start-instances': [
    'aws ec2 start-instances --instance-ids i-0abc12345def67890',
    'Switches on the computer with that ID.',
    'You stopped it for the weekend to save money, and it is Monday.',
  ],
  bucket: [
    '',
    'my-band-photos-2026 is a good name. photos was taken long ago.',
    'You have many files, like pictures for a website, or backups.',
  ],
  'aws s3 mb': [
    'aws s3 mb s3://my-band-photos-2026',
    'Makes a new, empty bucket. Nobody else can see it.',
    'You start a project, and it needs a place for its files.',
  ],
  'aws s3 cp': [
    'aws s3 cp poster.jpg s3://my-band-photos-2026/',
    'Copies poster.jpg into the bucket. Swap the two, and it comes back.',
    'You want to upload or download a file.',
  ],
  'aws s3 ls': [
    'aws s3 ls s3://my-band-photos-2026',
    'Lists the files in that bucket. Without a name, it lists your buckets.',
    'You want to check if the upload worked.',
  ],
  'public bucket': [
    '',
    'The pictures of an online shop are public. The list of its customers must never be.',
    'You decide who may see a file. When you are not sure, keep it private.',
  ],
  'aws s3api delete-bucket-policy': [
    'aws s3api delete-bucket-policy --bucket my-band-photos-2026',
    'Removes the rules of that bucket, also the one that lets strangers read it.',
    'You find out that a bucket is open to the whole world.',
  ],
  IAM: [
    '',
    'Ada may start computers. Sam may only look at photos. IAM keeps that list.',
    'More than one person uses the same account.',
  ],
  policy: [
    '',
    'AmazonS3ReadOnlyAccess means: you may look at files, and not change them.',
    'You want to give somebody exactly enough rights for their job.',
  ],
  'access key': [
    '',
    'A backup program uses a key to sign in, because it cannot type a password.',
    'A program needs your account. Keep the key out of your code, and out of GitHub.',
  ],
  'aws iam update-access-key': [
    'aws iam update-access-key --user-name sam --access-key-id AKIAIOSFODNN7EXAMPLE --status Inactive',
    'Switches that key off. With Active, it works again.',
    'A key may have leaked. Do this first, and look for the reason later.',
  ],
  'aws iam attach-user-policy': [
    'aws iam attach-user-policy --user-name sam --policy-arn arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess',
    'From now on, sam may look at all the files in S3.',
    'Somebody new needs rights. Give the smallest policy that works.',
  ],
  'pay for what you use': [
    '',
    'A computer for one hour can cost a few cents. A big one, forgotten for a month, can cost thousands.',
    'You are planning a project. Set an alarm for the bill before you do anything else.',
  ],
  'aws ec2 terminate-instances': [
    'aws ec2 terminate-instances --instance-ids i-0abc12345def67890',
    'Deletes that computer for good. You cannot get it back.',
    'A test is over, and you do not want to pay for it any more.',
  ],
  'security group': [
    '',
    'Port 443 is open for everybody. Port 22 is only open for the office.',
    'You put a computer online, and decide who may knock.',
  ],
  '0.0.0.0/0': [
    '',
    'A rule for 0.0.0.0/0 on port 443 is a shop with an open door. On port 22, it is an open back door.',
    'You read a security group, and want to know if the whole world may come in.',
  ],
  'aws ec2 revoke-security-group-ingress': [
    'aws ec2 revoke-security-group-ingress --group-id sg-0abc12345def67890 --protocol tcp --port 22 --cidr 0.0.0.0/0',
    'The world can no longer reach port 22.',
    'You find a door that should not be open.',
  ],
  'load balancer': [
    '',
    'Three tills in a supermarket, and somebody who sends you to the shortest line.',
    'One computer is not enough for all of your visitors.',
  ],
  'auto scaling group': [
    '',
    'You say: at least 2, at most 8. At night one of them breaks, and a new one starts by itself.',
    'You want to sleep, even when a computer does not.',
  ],
  'availability zone': [
    '',
    'us-east-1a and us-east-1b are different buildings. If one loses power, the other goes on.',
    'Your website should survive a fire, a flood or a broken cable.',
  ],
  'scale out and in': [
    '',
    'Eight computers on the day of the concert, and two on the day after.',
    'You have busy days and quiet days, and only want to pay for what you need.',
  ],
};
