/** What the commands of The Lemon Cake Incident do. See engine/draw.ts. */
import {
  after,
  cards,
  common,
  flow,
  node,
  page,
  paper,
  row,
  rowsOf,
  shut,
} from '../../engine/draw';
import { arrow, b } from '../../engine/show';
import type { Draw } from '../../types';

const list = (args: string[], name: string) => {
  const from = args.indexOf(name) + 1;
  const end = args.findIndex((arg, i) => i >= from && arg.startsWith('--'));
  return from ? args.slice(from, end < 0 ? undefined : end) : [];
};
const values = (text = '', name: string) =>
  [...text.matchAll(new RegExp(`${name}: (.*)`, 'g'))].map((m) => m[1]);
const short = (policy: string) => policy.replace(/^.*\//, '');

/** The names are the service and the operation, the way you type them. */
const operations: Record<string, Draw> = {
  'sts get-caller-identity': ({ text }) => [
    'Asks the cloud: who am I, and in which account?',
    flow(values(text, 'Account')[0]?.replace(/'/g, '') || '', short(values(text, 'Arn')[0] || '')),
  ],
  'ec2 describe-instances': ({ args, text }) => {
    const ids = values(text, 'InstanceId');
    const names = values(text, 'Name');
    const region = after(args, '--region');
    return [
      `Lists the computers that you rent in ${b(args.includes('--region') ? region : 'your normal region')}: ${b(String(ids.length))}.`,
      ids.length
        ? cards(ids.map((id, i) => `${names[i]}: ${values(text, 'State')[i]}`))
        : row(node('none here', 'stopped')),
    ];
  },
  'configure set': ({ args }) => [
    `Remembers ${b(args[3])} as your normal region, so that you do not have to type it every time.`,
    flow('every command', args[3]),
  ],
  'ec2 start-instances': ({ args }) => [
    'Switches a rented computer <b>on</b>. From now on, it costs money.',
    flow('stopped', `${after(args, '--instance-ids')}: running`),
  ],
  'ec2 stop-instances': () => [
    'Switches it <b>off</b>. It is still there.',
    flow('running', 'stopped'),
  ],
  'ec2 terminate-instances': ({ args }) => [
    '<b>Deletes</b> these computers for ever. They stop costing money.',
    row(...list(args, '--instance-ids').map((id) => node(id, 'stopped'))),
  ],
  's3 ls': ({ args, text }) => [
    args[2] ? `Shows what is inside ${b(args[2])}.` : 'Shows your buckets.',
    cards(rowsOf(text).map((line) => line.trim().split(/\s+/).at(-1) || '')),
  ],
  's3 mb': ({ args }) => [
    `Makes a new, empty bucket. Its name must be the only one <b>in the whole world</b>.`,
    flow('nothing', args[2]),
  ],
  's3 cp': ({ args }) => [
    `Copies ${b(args[2])} into the cloud. The first one stays where it is.`,
    row(paper(args[2]), arrow, node(args[3], 'here arrives')),
  ],
  's3api get-bucket-policy-status': ({ args, text = '' }) => [
    `Asks if strangers can see into ${b(after(args, '--bucket'))}. ${/true/.test(text) ? '<b>They can.</b>' : 'They cannot.'}`,
    row(
      node('anybody'),
      arrow,
      /true/.test(text) ? '' : shut,
      node(after(args, '--bucket'), 'here'),
    ),
  ],
  's3api delete-bucket-policy': ({ args }) => [
    'Takes away the rule that let strangers in.',
    row(node('anybody', 'stopped'), arrow, shut, node(after(args, '--bucket'), 'here')),
  ],
  'iam list-access-keys': ({ args, text }) => [
    `Shows the keys of ${b(after(args, '--user-name'))}, and if they still work.`,
    page(values(text, 'AccessKeyId').map((id, i) => `${id}  ${values(text, 'Status')[i]}`)),
  ],
  'iam update-access-key': ({ args }) => [
    `Makes one key ${b(after(args, '--status'))}. The other keys still work.`,
    row(node(after(args, '--access-key-id'), 'stopped'), shut, node('the cloud')),
  ],
  'iam list-attached-user-policies': ({ args, text }) => [
    `Shows what ${b(after(args, '--user-name'))} is allowed to do.`,
    cards(values(text, 'PolicyName')),
  ],
  'iam attach-user-policy': ({ args }) => [
    `<b>Gives</b> ${b(after(args, '--user-name'))} a right.`,
    flow(short(after(args, '--policy-arn')), after(args, '--user-name')),
  ],
  'iam detach-user-policy': ({ args }) => [
    `<b>Takes</b> a right away from ${b(after(args, '--user-name'))}.`,
    row(
      node(short(after(args, '--policy-arn')), 'stopped'),
      shut,
      node(after(args, '--user-name')),
    ),
  ],
  'ec2 describe-security-groups': ({ text }) => [
    'Shows the firewall of your computers: which <b>ports</b> are open, and for whom. 0.0.0.0/0 is everybody.',
    page(values(text, 'Port').map((port, i) => `${values(text, 'From')[i]} -> port ${port}`)),
  ],
  'ec2 revoke-security-group-ingress': ({ args }) => [
    `Closes port ${b(after(args, '--port'))} for ${b(after(args, '--cidr'))}.`,
    row(node(after(args, '--cidr'), 'stopped'), arrow, shut, node(`port ${after(args, '--port')}`)),
  ],
  'autoscaling describe-auto-scaling-groups': ({ text }) => [
    'Shows how many copies there may be, and how many it wants <b>now</b>.',
    row(
      ...['MinSize', 'DesiredCapacity', 'MaxSize'].map(
        (name, i) =>
          `<span class="named">${node(values(text, name)[0] || '?', i === 1 ? 'here' : '')}<small>${['at least', 'now', 'at most'][i]}</small></span>`,
      ),
    ),
  ],
  'autoscaling update-auto-scaling-group': ({ args }) =>
    args.includes('--availability-zones')
      ? [
          'Spreads the copies over <b>different buildings</b>.',
          cards(list(args, '--availability-zones')),
        ]
      : [
          `Allows between ${b(after(args, '--min-size'))} and ${b(after(args, '--max-size'))} copies. When it gets busy, more of them start.`,
          row(
            ...[...Array(Math.min(8, +after(args, '--max-size') || 1))].map((_, i) =>
              node(String(i + 1), i < +after(args, '--min-size') ? 'here' : 'arrives', i),
            ),
          ),
        ],
  'autoscaling set-desired-capacity': ({ args }) => [
    `Asks for ${b(after(args, '--desired-capacity'))} copies, now.`,
    row(
      ...[...Array(Math.min(8, +after(args, '--desired-capacity') || 0))].map((_, i) =>
        node(`shop ${i + 1}`, 'arrives', i),
      ),
    ),
  ],
};

export const drawings: Record<string, Draw> = {
  ...common,
  $aws: (shown, data) => operations[shown.args.slice(0, 2).join(' ')]?.(shown, data),
};
