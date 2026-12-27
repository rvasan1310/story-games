/** The commands of First Winter. They follow the real ones, with shorter answers. */
import { builtins, fail, find } from '../../engine/shell';
import { state } from '../../engine/state';
import { changeMode, fileFor, groupsOf, letters, may } from './access';
import { readJob } from './schedule';
import { runLoop } from './script';

const needsRoot = (what: string) => {
  if (state.user !== 'root')
    fail(
      `${what}: Permission denied`,
      'That changes the whole base, so it needs more than you usually have. Put <code>sudo</code> in front.',
    );
};
const known = (command: string, user: string) => {
  if (!Object.hasOwn(state.people, user))
    fail(
      `${command}: user '${user}' does not exist`,
      `The people here are ${Object.keys(state.people).join(', ')}.`,
    );
};
const knownGroup = (command: string, group: string) => {
  if (!state.groups.includes(group))
    fail(
      `${command}: group '${group}' does not exist`,
      `The groups are ${state.groups.join(', ')}.`,
    );
};

/** Whether the heater program is able to start: it has to read its own settings. */
export const heaterCanRead = () => {
  const config = state.root.d.boiler?.d['heater.conf'];
  return !!config && may('heater', 4, config);
};

const ROOMS = ['kitchen', 'lab', 'bunks', 'clinic'];
const room = (command: string, name?: string) => {
  if (!name) fail(`${command}: which room?`, `For example: <code>${command} kitchen</code>`);
  if (!ROOMS.includes(name!))
    fail(`${command}: no room called '${name}'`, `The rooms are ${ROOMS.join(', ')}.`);
  return name!;
};

export const commands: Record<string, (args: string[], piped?: string) => string> = {
  ls(args) {
    const flags = args.filter((arg) => arg[0] === '-').join('');
    const path = args.find((arg) => arg[0] !== '-') || '.';
    const found = find(path);
    if (!flags.includes('l') || found.err) return builtins.ls(args);
    const names = found.n.d ? Object.keys(found.n.d).sort() : [path];
    const node = (name: string) => (found.n.d ? found.n.d[name] : found.n);
    const width = (pick: (n: any) => string) =>
      Math.max(...names.map((name) => (pick(node(name)) || 'you').length));
    const [owners, groups] = [width((n) => n.own), width((n) => n.group)];
    state.seen.push(...names);
    return names
      .map((name) => {
        const n = node(name);
        const kind = n.d ? 'drwxr-xr-x' : '-' + letters(n.mode);
        return `${kind} ${(n.own || 'you').padEnd(owners)} ${(n.group || 'you').padEnd(groups)} ${name}`;
      })
      .join('\n');
  },
  chmod(args) {
    const [change, ...paths] = args;
    if (!change || !paths.length)
      fail(
        'chmod: missing operand',
        'First what to allow, then the file: <code>chmod 640 pantry.txt</code>',
      );
    for (const path of paths) {
      const file = fileFor('chmod', path);
      const mode = changeMode(file.mode, change);
      if (mode == null)
        fail(
          `chmod: invalid mode: '${change}'`,
          'Use three numbers, like <code>640</code>, or letters, like <code>o-r</code>.',
        );
      if (state.user !== 'root' && file.own !== state.user)
        fail(
          `chmod: changing permissions of '${path}': Operation not permitted`,
          `Only the owner can do that, and the owner is <b>${file.own}</b>. Or you borrow root's hands for a moment, with <code>sudo</code>.`,
        );
      file.mode = mode!;
    }
    return '';
  },
  chown([who, path]) {
    if (!who || !path)
      fail(
        'chown: missing operand',
        'First the new owner, then the file: <code>sudo chown osk tools.txt</code>. To change the group too: <code>osk:heat</code>.',
      );
    const file = fileFor('chown', path);
    const [user, group] = who.split(':');
    if (user) known('chown', user);
    if (group) knownGroup('chown', group);
    needsRoot(`chown: changing ownership of '${path}'`);
    if (user) file.own = user;
    if (group) file.group = group;
    return '';
  },
  chgrp([group, path]) {
    if (!group || !path)
      fail(
        'chgrp: missing operand',
        'First the group, then the file: <code>chgrp heat manual.txt</code>',
      );
    const file = fileFor('chgrp', path);
    knownGroup('chgrp', group);
    if (file.own !== state.user || !groupsOf(state.user).includes(group))
      needsRoot(`chgrp: changing group of '${path}'`);
    file.group = group;
    return '';
  },
  groups([user = state.user]) {
    known('groups', user);
    return `${user} : ${groupsOf(user).join(' ')}`;
  },
  whoami: () => state.user,
  usermod(args) {
    const user = args.at(-1)!;
    const flags = args.filter((arg) => arg[0] === '-').join('');
    const list = args.find((arg, i) => i > 0 && /G/.test(args[i - 1]) && args[i - 1][0] === '-');
    if (!/G/.test(flags) || !list || args.length < 3)
      fail(
        'usermod: what should change?',
        'To add somebody to a group: <code>sudo usermod -aG heat osk</code>',
      );
    known('usermod', user);
    const names = list!.split(',');
    names.forEach((name) => knownGroup('usermod', name));
    needsRoot('usermod');
    const before = groupsOf(user);
    // Without -a, the list replaces every group the person had. The real one does this too.
    state.people[user] = [...new Set([user, ...(/a/.test(flags) ? before : []), ...names])];
    return '';
  },
  sudo(args, piped) {
    if (!args.length)
      fail(
        'usage: sudo COMMAND',
        'It runs <b>one</b> command as root: <code>sudo systemctl restart heater</code>',
      );
    const [name, ...rest] = args;
    const all = { ...builtins, ...commands } as Record<string, any>;
    if (/^(su|bash|sh|-i|-s)$/.test(name))
      fail(
        'You stop yourself.',
        'That would make you root until you remember to stop. One command at a time is safer.',
      );
    if (!Object.hasOwn(all, name)) fail(`sudo: ${name}: command not found`);
    const me = state.user;
    state.user = 'root';
    try {
      return all[name](rest, piped);
    } finally {
      state.user = me;
      state.usedSudo = true;
    }
  },
  systemctl(args) {
    const [action, given] = args;
    const name = given?.replace(/\.service$/, '');
    if (!/^(status|start|stop|restart|enable|disable)$/.test(action || '') || !name)
      fail(
        'systemctl: do what, to which service?',
        'For example: <code>systemctl status heater</code>',
      );
    const service = state.services?.[name];
    if (!service)
      fail(
        `Unit ${name}.service could not be found.`,
        `The services here are ${Object.keys(state.services || {}).join(', ')}.`,
      );
    if (action === 'status')
      return `${name}.service - ${service.about}\n   Loaded: ${service.enabled ? 'enabled (starts by itself)' : 'disabled (does not start by itself)'}\n   Active: ${service.active ? 'active (running)' : service.failed ? 'failed' : 'inactive (dead)'}\n     User: ${service.user}`;
    needsRoot(`Failed to ${action} ${name}.service`);
    if (action === 'enable' || action === 'disable') {
      service.enabled = action === 'enable';
      return `${service.enabled ? 'Created' : 'Removed'} symlink for ${name}.service.`;
    }
    if (action === 'stop') {
      service.active = service.failed = false;
      return '';
    }
    if (name === 'heater' && !heaterCanRead()) {
      service.active = false;
      service.failed = true;
      service.log.push('05:31 heater: cannot open heater.conf: Permission denied');
      fail(
        'Job for heater.service failed.',
        'It still cannot start, and it has written down why: <code>journalctl -u heater</code>',
      );
    }
    service.active = true;
    service.failed = false;
    service.log.push(`05:32 ${name}: ready`);
    return '';
  },
  journalctl(args) {
    const name = args[args.indexOf('-u') + 1]?.replace(/\.service$/, '');
    if (!args.includes('-u') || !name)
      fail(
        'journalctl: that would be the whole base, four million lines',
        'Ask about one service: <code>journalctl -u heater</code>',
      );
    const service = state.services?.[name];
    if (!service) return '-- No entries --';
    return service.log.join('\n');
  },
  crontab(args, piped) {
    if (args[0] === '-l') return state.cron.join('\n') || 'no crontab for you';
    if (args[0] === '-r')
      fail('You stop yourself.', '<code>-r</code> deletes the whole schedule without asking.');
    if (args[0] !== '-' || piped == null)
      fail(
        'crontab: it opens an editor here, and there is no editor',
        'Send it a line instead: <code>echo "0 3 * * * /base/check.sh" | crontab -</code>',
      );
    const lines = piped!.split('\n').filter(Boolean);
    for (const line of lines) {
      const job = readJob(line);
      if (typeof job === 'string') fail("crontab: errors in crontab file, can't install.", job);
    }
    state.cron = lines;
    return '';
  },
  for(args) {
    return runLoop('for ' + args.join(' '), {});
  },
  /** The base's own two programs. */
  heat(args) {
    const name = room('heat', args[0]);
    state.warm = { ...state.warm, [name]: true };
    return `heating ${name}`;
  },
  temp(args) {
    const name = room('temp', args[0]);
    return `${name.padEnd(8)} ${state.warm?.[name] ? 19 : -4} C`;
  },
};
