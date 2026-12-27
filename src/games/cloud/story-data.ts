/** What the bakery has in the cloud at the start of each chapter. All of it is made up. */
import type { Account } from './account';

export const SHOP = 'i-0cafe1e5';
export const WALL = 'sg-0f00d5ea';
/** These two are the example keys from Amazon's own manual, so they never opened anything. */
export const LEAKED = 'AKIAIOSFODNN7EXAMPLE';
export const OVEN = 'AKIAI44QH8DHBEXAMPLE';
export const MINERS = ['i-0bad0001', 'i-0bad0002', 'i-0bad0003'];

export const account = (changes: Partial<Account> = {}): Account => ({
  region: 'us-east-1',
  machines: [{ id: SHOP, name: 'shop', type: 't3.small', region: 'us-east-1', status: 'running' }],
  buckets: {
    'odile-cake-photos': { files: ['bread.jpg', 'cake.jpg'], public: true },
    'odile-recipes': { files: ['lemon-cake-SECRET.txt'], public: false },
  },
  users: { bo: { policies: [], keys: [] }, you: { policies: ['AdministratorAccess'], keys: [] } },
  walls: { [WALL]: { name: 'shop-wall', rules: [{ port: 443, from: '0.0.0.0/0' }] } },
  ...changes,
});

export const WARNING = `From: Trust and Safety
Subject: Your access key is public
We found one of your keys in a public project on the internet:
  user  bo
  key   ${LEAKED}
Anybody who has seen it can sign in as bo.`;

export const BILL = `4.10 storage us-east-1
0.90 traffic us-east-1
15.18 machines us-east-1
2914.40 machines ap-southeast-2
1.75 storage eu-west-1
0.52 names all-regions`;
