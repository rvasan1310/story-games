/**
 * The bakery's cloud account, and a pretend `aws` command that works on it.
 *
 * The commands, their options and most error messages are the real ones. The answers are written as
 * YAML (a setting the real tool has too) and are shortened. Nothing here talks to Amazon.
 */
import { fail, find } from '../../engine/shell';
import { state } from '../../engine/state';

export interface Machine {
  id: string;
  name: string;
  type: string;
  region: string;
  status: 'running' | 'stopped' | 'terminated';
}
export interface Account {
  region: string;
  machines: Machine[];
  buckets: Record<string, { files: string[]; public: boolean }>;
  users: Record<string, { policies: string[]; keys: { id: string; active: boolean }[] }>;
  walls: Record<string, { name: string; rules: { port: number; from: string }[] }>;
  scaling?: { min: number; max: number; desired: number; zones: string[] };
}

export const REGIONS = ['us-east-1', 'eu-west-1', 'ap-southeast-2'];
export const POLICIES = ['AdministratorAccess', 'AmazonS3FullAccess', 'AmazonS3ReadOnlyAccess'];
const ARN = 'arn:aws:iam::aws:policy/';
export const NUMBER = '111122223333';

type Options = Record<string, string[]>;
interface Operation {
  needs?: string[];
  may?: string[];
  run: (options: Options, words: string[], account: Account) => string;
}

/** Splits "--bucket photos --force" into options and other words. */
function readOptions(args: string[]): { options: Options; words: string[] } {
  const options: Options = {};
  const words: string[] = [];
  let current: string[] | null = null;
  for (const arg of args) {
    if (arg.startsWith('--')) {
      const [name, value] = arg.split('=');
      current = options[name] = value == null ? [] : [value];
    } else (current || words).push(arg);
  }
  return { options, words };
}

const error = (code: string, operation: string, message: string, help: string) =>
  fail(`An error occurred (${code}) when calling the ${operation} operation: ${message}`, help);

const machinesOf = (
  operation: string,
  { options, account }: { options: Options; account: Account },
) => {
  const region = options['--region']?.[0] || account.region;
  return options['--instance-ids'].map((id) => {
    const machine = account.machines.find((m) => m.id === id && m.region === region);
    return (
      machine ||
      error(
        'InvalidInstanceID.NotFound',
        operation,
        `The instance ID '${id}' does not exist`,
        `You are looking in <b>${region}</b>. Check the ID, or add the right <code>--region</code>.`,
      )
    );
  }) as Machine[];
};
const change =
  (operation: string, title: string, to: Machine['status'], shown: string): Operation['run'] =>
  (options, _words, account) => {
    const machines = machinesOf(operation, { options, account });
    for (const machine of machines) {
      if (machine.status === 'terminated')
        error(
          'IncorrectInstanceState',
          operation,
          `The instance '${machine.id}' is not in a state from which it can be changed.`,
          'It is gone for good.',
        );
      if (to === 'terminated' && machine.name === 'shop')
        fail(
          'You stop yourself just in time.',
          'That is the shop. <b>Terminate</b> does not mean stop. It means delete.',
        );
      machine.status = to;
    }
    return `${title}:\n${machines.map((m) => `- InstanceId: ${m.id}\n  CurrentState: ${shown}`).join('\n')}`;
  };

const userOf = (operation: string, options: Options, account: Account) => {
  const [name] = options['--user-name'];
  return (
    account.users[name] ||
    (error(
      'NoSuchEntity',
      operation,
      `The user with name ${name} cannot be found.`,
      `The users are ${Object.keys(account.users).join(', ')}.`,
    ) as never)
  );
};
const policyOf = (operation: string, options: Options) => {
  const [arn] = options['--policy-arn'];
  const name = arn.replace(ARN, '');
  if (!arn.startsWith(ARN) || !POLICIES.includes(name))
    error(
      'NoSuchEntity',
      operation,
      `Policy ${arn} does not exist or is not attachable.`,
      `It is the whole address: <code>${ARN}AmazonS3ReadOnlyAccess</code>`,
    );
  return name;
};

/** Reads s3://photos/cake.jpg */
const readPlace = (text = '') =>
  text.match(/^s3:\/\/([^/]+)\/?(.*)$/)?.slice(1) as [string, string];
const bucketOf = (operation: string, name: string, account: Account) =>
  account.buckets[name] ||
  (error(
    'NoSuchBucket',
    operation,
    'The specified bucket does not exist',
    'See your buckets with <code>aws s3 ls</code>.',
  ) as never);

const GROUP = '--auto-scaling-group-name';
const scalingOf = (operation: string, options: Options, account: Account) => {
  if (options[GROUP][0] !== 'shop' || !account.scaling)
    error(
      'ValidationError',
      operation,
      'AutoScalingGroup name not found',
      'The group is called <b>shop</b>.',
    );
  return account.scaling!;
};
const whole = (options: Options, name: string) => {
  const value = options[name]?.[0];
  if (value == null) return undefined;
  if (!/^\d+$/.test(value))
    fail(`aws: error: argument ${name}: invalid literal: '${value}'`, 'It has to be a number.');
  return Number(value);
};
const rule = (options: Options) => ({
  port: Number(options['--port'][0]),
  from: options['--cidr'][0],
});
const INGRESS = ['--group-id', '--protocol', '--port', '--cidr'];
const wallOf = (operation: string, options: Options, account: Account) =>
  account.walls[options['--group-id'][0]] ||
  (error(
    'InvalidGroup.NotFound',
    operation,
    `The security group '${options['--group-id'][0]}' does not exist`,
    'Copy the GroupId from <code>aws ec2 describe-security-groups</code>.',
  ) as never);

export const operations: Record<string, Operation> = {
  'configure set': {
    run(_options, [name, value], account) {
      if (name !== 'region' || !value)
        fail(
          'aws configure set: which setting?',
          'For example: <code>aws configure set region us-east-1</code>',
        );
      if (!REGIONS.includes(value))
        fail(
          `aws: there is no region called ${value}`,
          `The bakery uses one of these: ${REGIONS.join(', ')}.`,
        );
      account.region = value;
      return '';
    },
  },
  'configure get': { run: (_options, _words, account) => account.region },
  'sts get-caller-identity': {
    run: () =>
      `Account: '${NUMBER}'\nArn: arn:aws:iam::${NUMBER}:user/you\nUserId: AIDACKCEVSQ6C2EXAMPLE`,
  },
  'ec2 describe-instances': {
    may: ['--instance-ids'],
    run(options, _words, account) {
      const region = options['--region']?.[0] || account.region;
      const found = account.machines.filter(
        (m) =>
          m.region === region &&
          (!options['--instance-ids'] || options['--instance-ids'].includes(m.id)),
      );
      if (!found.length) return 'Reservations: []';
      return found
        .map(
          (m) =>
            `- InstanceId: ${m.id}\n  Name: ${m.name}\n  InstanceType: ${m.type}\n  State: ${m.status}${m.status === 'running' ? '\n  PublicIpAddress: 203.0.113.' + (80 + account.machines.indexOf(m)) : ''}`,
        )
        .join('\n');
    },
  },
  'ec2 start-instances': {
    needs: ['--instance-ids'],
    run: change('StartInstances', 'StartingInstances', 'running', 'pending'),
  },
  'ec2 stop-instances': {
    needs: ['--instance-ids'],
    run: change('StopInstances', 'StoppingInstances', 'stopped', 'stopping'),
  },
  'ec2 terminate-instances': {
    needs: ['--instance-ids'],
    run: change('TerminateInstances', 'TerminatingInstances', 'terminated', 'shutting-down'),
  },
  's3 ls': {
    run(_options, [place], account) {
      if (!place)
        return Object.keys(account.buckets)
          .sort()
          .map((name) => `2026-05-04 07:12:40 ${name}`)
          .join('\n');
      const [name] =
        readPlace(place) ||
        (fail(
          'aws: that is not an S3 address',
          'It begins with <code>s3://</code>, like <code>s3://odile-recipes</code>',
        ) as never);
      return bucketOf('ListObjectsV2', name, account)
        .files.map((file) => `2026-05-04 07:15:02     ${1000 + file.length * 317} ${file}`)
        .join('\n');
    },
  },
  's3 mb': {
    run(_options, [place], account) {
      const [name] = readPlace(place) || [];
      if (!name)
        fail(
          'usage: aws s3 mb <S3Uri>',
          'The name begins with <code>s3://</code>, like <code>aws s3 mb s3://odile-cake-photos</code>',
        );
      if (!/^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/.test(name!))
        fail(
          `make_bucket failed: s3://${name} An error occurred (InvalidBucketName) when calling the CreateBucket operation: The specified bucket is not valid.`,
          'Small letters, numbers and dashes only. Three letters or more.',
        );
      if (account.buckets[name!] || !/odile/.test(name!) || name === 'odile')
        fail(
          `make_bucket failed: s3://${name} An error occurred (BucketAlreadyExists) when calling the CreateBucket operation: The requested bucket name is not available.`,
          'Bucket names are shared by <b>everybody in the world</b>, and that one is taken. Make it more yours, like <code>s3://odile-cake-photos</code>.',
        );
      account.buckets[name!] = { files: [], public: false };
      return `make_bucket: ${name}`;
    },
  },
  's3 cp': {
    run(_options, [from, to], account) {
      const [bucket, path] = readPlace(to) || [];
      if (!from || !bucket)
        fail(
          'usage: aws s3 cp <LocalPath> <S3Uri>',
          'First the file, then where it goes: <code>aws s3 cp cake.jpg s3://odile-cake-photos/</code>',
        );
      const file = find(from);
      if (file.err || file.n.d)
        fail(
          `The user-provided path ${from} does not exist.`,
          'See your files with <code>ls</code>.',
        );
      const target = bucketOf('PutObject', bucket!, account);
      const slash = /\/$/.test(to);
      const name = !path || slash ? (path || '') + file.parts.at(-1) : path;
      if (!target.files.includes(name)) target.files.push(name);
      return `upload: ./${file.parts.at(-1)} to s3://${bucket}/${name}`;
    },
  },
  's3api get-bucket-policy-status': {
    needs: ['--bucket'],
    run(options, _words, account) {
      const bucket = bucketOf('GetBucketPolicyStatus', options['--bucket'][0], account);
      if (!bucket.public)
        error(
          'NoSuchBucketPolicy',
          'GetBucketPolicyStatus',
          'The bucket policy does not exist',
          'That is good news. No policy means that nobody from outside was let in.',
        );
      return 'PolicyStatus:\n  IsPublic: true';
    },
  },
  's3api delete-bucket-policy': {
    needs: ['--bucket'],
    run(options, _words, account) {
      const [name] = options['--bucket'];
      const bucket = bucketOf('DeleteBucketPolicy', name, account);
      if (/photo/.test(name))
        fail(
          'You stop yourself just in time.',
          'Those are the pictures on the website. Everybody is supposed to see them.',
        );
      bucket.public = false;
      return '';
    },
  },
  'iam list-users': {
    run: (_options, _words, account) =>
      `Users:\n${Object.keys(account.users)
        .map((name) => `- UserName: ${name}`)
        .join('\n')}`,
  },
  'iam list-attached-user-policies': {
    needs: ['--user-name'],
    run(options, _words, account) {
      const { policies } = userOf('ListAttachedUserPolicies', options, account);
      return policies.length
        ? `AttachedPolicies:\n${policies.map((name) => `- PolicyName: ${name}\n  PolicyArn: ${ARN}${name}`).join('\n')}`
        : 'AttachedPolicies: []';
    },
  },
  'iam attach-user-policy': {
    needs: ['--user-name', '--policy-arn'],
    run(options, _words, account) {
      const user = userOf('AttachUserPolicy', options, account);
      const name = policyOf('AttachUserPolicy', options);
      if (!user.policies.includes(name)) user.policies.push(name);
      return '';
    },
  },
  'iam detach-user-policy': {
    needs: ['--user-name', '--policy-arn'],
    run(options, _words, account) {
      const user = userOf('DetachUserPolicy', options, account);
      const name = policyOf('DetachUserPolicy', options);
      if (!user.policies.includes(name))
        error(
          'NoSuchEntity',
          'DetachUserPolicy',
          `Policy ${ARN}${name} was not found.`,
          'That user does not have that one.',
        );
      user.policies = user.policies.filter((x) => x !== name);
      return '';
    },
  },
  'iam list-access-keys': {
    needs: ['--user-name'],
    run(options, _words, account) {
      const { keys } = userOf('ListAccessKeys', options, account);
      return `AccessKeyMetadata:\n${keys.map((key) => `- AccessKeyId: ${key.id}\n  Status: ${key.active ? 'Active' : 'Inactive'}`).join('\n')}`;
    },
  },
  'iam update-access-key': {
    needs: ['--access-key-id', '--status', '--user-name'],
    run(options, _words, account) {
      const { keys } = userOf('UpdateAccessKey', options, account);
      const [id] = options['--access-key-id'];
      const [status] = options['--status'];
      if (!/^(Active|Inactive)$/.test(status || ''))
        fail(
          `aws: error: argument --status: Invalid choice, valid choices are: Active | Inactive`,
          'With a capital letter: <code>--status Inactive</code>',
        );
      const key = keys.find((x) => x.id === id);
      if (!key)
        error(
          'NoSuchEntity',
          'UpdateAccessKey',
          `The Access Key with id ${id} cannot be found.`,
          'Copy it from the list, letter by letter.',
        );
      key!.active = status === 'Active';
      return '';
    },
  },
  'ec2 describe-security-groups': {
    may: ['--group-ids'],
    run: (_options, _words, account) =>
      Object.entries(account.walls)
        .map(
          ([id, { name, rules }]) =>
            `- GroupId: ${id}\n  GroupName: ${name}\n  IpPermissions:\n${rules.map(({ port, from }) => `  - Port: ${port}\n    From: ${from}`).join('\n') || '  []'}`,
        )
        .join('\n'),
  },
  'ec2 revoke-security-group-ingress': {
    needs: INGRESS,
    run(options, _words, account) {
      const wall = wallOf('RevokeSecurityGroupIngress', options, account);
      const { port, from } = rule(options);
      if (!wall.rules.some((x) => x.port === port && x.from === from))
        error(
          'InvalidPermission.NotFound',
          'RevokeSecurityGroupIngress',
          'The specified rule does not exist in this security group.',
          'The port and the address have to be exactly the same as in the rule.',
        );
      if (port === 443)
        fail(
          'You stop yourself just in time.',
          'Port 443 is the front door of the shop. Customers come in there.',
        );
      wall.rules = wall.rules.filter((x) => x.port !== port || x.from !== from);
      return 'Return: true';
    },
  },
  'ec2 authorize-security-group-ingress': {
    needs: INGRESS,
    run(options, _words, account) {
      wallOf('AuthorizeSecurityGroupIngress', options, account).rules.push(rule(options));
      return 'Return: true';
    },
  },
  'autoscaling describe-auto-scaling-groups': {
    may: ['--auto-scaling-group-names'],
    run(_options, _words, { scaling }) {
      if (!scaling) return 'AutoScalingGroups: []';
      return `- AutoScalingGroupName: shop\n  MinSize: ${scaling.min}\n  MaxSize: ${scaling.max}\n  DesiredCapacity: ${scaling.desired}\n  AvailabilityZones:\n${scaling.zones.map((zone) => `  - ${zone}`).join('\n')}`;
    },
  },
  'autoscaling update-auto-scaling-group': {
    needs: [GROUP],
    may: ['--min-size', '--max-size', '--desired-capacity', '--availability-zones'],
    run(options, _words, account) {
      const scaling = scalingOf('UpdateAutoScalingGroup', options, account);
      const min = whole(options, '--min-size') ?? scaling.min;
      const max = whole(options, '--max-size') ?? scaling.max;
      const zones = (options['--availability-zones'] || scaling.zones).flatMap((x) => x.split(','));
      if (min > max)
        error(
          'ValidationError',
          'UpdateAutoScalingGroup',
          'Max bound, ' + max + ', must be greater than or equal to min bound, ' + min,
          'Change both at once: <code>--min-size 2 --max-size 8</code>',
        );
      const strange = zones.find((zone) => !/^us-east-1[a-f]$/.test(zone));
      if (strange || !zones.length)
        error(
          'ValidationError',
          'UpdateAutoScalingGroup',
          `The availability zones of the specified subnets and the Auto Scaling group do not match`,
          'The zones here are called <b>us-east-1a</b>, <b>us-east-1b</b>, and so on.',
        );
      if (max > 20)
        fail(
          'You stop yourself.',
          `${max} machines? Nana would like to keep the bakery. Eight is plenty.`,
        );
      const wanted = whole(options, '--desired-capacity') ?? scaling.desired;
      Object.assign(scaling, { min, max, zones, desired: Math.min(max, Math.max(min, wanted)) });
      return '';
    },
  },
  'autoscaling set-desired-capacity': {
    needs: [GROUP, '--desired-capacity'],
    run(options, _words, account) {
      const scaling = scalingOf('SetDesiredCapacity', options, account);
      const wanted = whole(options, '--desired-capacity')!;
      const side = wanted > scaling.max ? 'above max' : wanted < scaling.min ? 'below min' : '';
      if (side)
        error(
          'ValidationError',
          'SetDesiredCapacity',
          `New SetDesiredCapacity value ${wanted} is ${side} value ${side === 'above max' ? scaling.max : scaling.min} for the AutoScalingGroup.`,
          'The group has limits. Look at them with <code>aws autoscaling describe-auto-scaling-groups</code>.',
        );
      scaling.desired = wanted;
      return '';
    },
  },
};

const GLOBAL = ['--region', '--output', '--no-cli-pager', '--profile'];
const services = [...new Set(Object.keys(operations).map((name) => name.split(' ')[0]))];

export function aws(args: string[]): string {
  const start = args.findIndex((arg) => !arg.startsWith('--'));
  const [service, name, ...rest] = args.slice(Math.max(0, start));
  if (!service || start < 0)
    fail(
      'usage: aws <command> <subcommand> [parameters]',
      'First which service, and then what to do. For example: <code>aws s3 ls</code>',
    );
  if (!services.includes(service))
    fail(
      `aws: error: argument command: Invalid choice: '${service}'`,
      `In this story you can use: ${services.map((x) => `<code>${x}</code>`).join(', ')}.`,
    );
  const known = Object.keys(operations)
    .filter((x) => x.startsWith(service + ' '))
    .map((x) => x.split(' ')[1]);
  const operation = operations[`${service} ${name}`];
  if (!operation)
    fail(
      `aws: error: argument operation: Invalid choice${name ? `: '${name}'` : ''}`,
      `<b>aws ${service}</b> can do these here: ${known.map((x) => `<code>${x}</code>`).join(', ')}`,
    );
  const { options, words } = readOptions(rest);
  const { needs = [], may = [], run } = operation;
  const strange = Object.keys(options).find((x) => ![...needs, ...may, ...GLOBAL].includes(x));
  if (strange)
    fail(
      `Unknown options: ${strange}`,
      needs.length || may.length
        ? `This one takes ${[...needs, ...may].map((x) => `<code>${x}</code>`).join(', ')}.`
        : 'This one does not need any options.',
    );
  const missing = needs.filter((x) => !options[x]?.length);
  if (missing.length)
    fail(
      `aws: error: the following arguments are required: ${missing.join(', ')}`,
      'Everything with two dashes needs a value after it.',
    );
  const region = options['--region']?.[0];
  if (region && !REGIONS.includes(region))
    fail(
      `Could not connect to the endpoint URL for ${region}`,
      `The bakery uses one of these: ${REGIONS.join(', ')}.`,
    );
  return run(options, words, state.account);
}
