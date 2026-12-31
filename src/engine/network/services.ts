/** Wi-Fi and the web server: iw, hostapd.conf, nginx and nginx.conf. */
import { state } from '../state';
import { look } from '../bash/files';
import { tools } from '../bash/run';
import { stop } from '../bash/text';

export interface Radio {
  name: string;
  channel: number;
  /** dBm: -40 is very loud, and -90 can hardly be heard. */
  signal: number;
  lock: 'WPA2' | 'WPA3' | 'none';
}
const frequency = (channel: number) => (channel > 14 ? 5000 + channel * 5 : 2407 + channel * 5);
tools.iw = (args, io) => {
  if (!/^dev \w+ scan$/.test(args.join(' '))) return stop('Usage: iw dev <devname> scan', 1);
  if (state.user !== 'root') return stop('command failed: Operation not permitted (-1)', 255);
  if (!state.air) return stop('command failed: No such device (-19)', 237);
  for (const { name, channel, signal, lock } of state.air as Radio[])
    io.out(
      `BSS on wlan0\n\tfreq: ${frequency(channel)}\n\tsignal: ${signal.toFixed(2)} dBm\n\tSSID: ${name}\n\tDS Parameter set: channel ${channel}\n\tAuthentication suites: ${lock === 'WPA3' ? 'SAE' : lock === 'WPA2' ? 'PSK' : 'none'}\n`,
    );
  state.looked = 'air';
};
/** Reads "channel=6" and the like. */
export const readRadio = (text: string): Record<string, string> =>
  Object.fromEntries(
    text
      .split('\n')
      .map((line) => line.match(/^\s*(\w+)\s*=\s*(.*?)\s*$/))
      .filter((m) => !!m)
      .map((m) => [m![1], m![2]]),
  );

/* ---------- nginx ---------- */

export interface Balance {
  servers: { address: string; down: boolean }[];
}
/** The part of nginx.conf that we need: braces, semicolons, and the servers in "upstream". */
export function readNginx(text: string): Balance | string {
  const clean = text.replace(/#.*/g, '');
  const lines = clean.split('\n');
  let depth = 0;
  for (const [i, line] of lines.entries()) {
    const row = line.trim();
    if (row && !/[;{}]$/.test(row))
      return `nginx: [emerg] directive "${row.split(/\s+/)[0]}" is not terminated by ";" in /etc/nginx/nginx.conf:${i + 1}`;
    depth += (row.match(/{/g) || []).length - (row.match(/}/g) || []).length;
    if (depth < 0) return `nginx: [emerg] unexpected "}" in /etc/nginx/nginx.conf:${i + 1}`;
  }
  if (depth)
    return `nginx: [emerg] unexpected end of file, expecting "}" in /etc/nginx/nginx.conf:${lines.length}`;
  const name = clean.match(/proxy_pass\s+http:\/\/([\w.]+)/)?.[1];
  const block = clean.match(new RegExp(`upstream\\s+${name}\\s*{([^}]*)}`))?.[1];
  if (block === undefined)
    return `nginx: [emerg] host not found in upstream "${name || ''}" in /etc/nginx/nginx.conf`;
  const servers = [...block.matchAll(/server\s+([\d.]+)(?::\d+)?([^;]*);/g)].map((m) => ({
    address: m[1],
    down: /\bdown\b/.test(m[2]),
  }));
  if (!servers.length)
    return `nginx: [emerg] no servers are inside upstream in /etc/nginx/nginx.conf`;
  return { servers };
}
export const nginxFile = () => look('/etc/nginx/nginx.conf').node?.t || '';
tools.nginx = (args, io) => {
  if (args[0] !== '-t')
    return stop('nginx: it is running already. Check the settings with nginx -t', 1);
  if (state.user !== 'root')
    return stop(
      'nginx: [alert] could not open error log file: open() "/var/log/nginx/error.log" failed (13: Permission denied)',
      1,
    );
  const found = readNginx(nginxFile());
  if (typeof found === 'string')
    return stop(`${found}\nnginx: configuration file /etc/nginx/nginx.conf test failed`, 1);
  io.err(
    'nginx: the configuration file /etc/nginx/nginx.conf syntax is ok\nnginx: configuration file /etc/nginx/nginx.conf test is successful\n',
  );
  state.looked = 'nginx';
};
