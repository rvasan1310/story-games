/** Short versions of the real manual pages: only what people use every day. */
interface Page {
  is: string;
  use: string;
  options: [string, string][];
  more?: string;
}
export const MANUAL: Record<string, Page> = {
  ls: {
    is: 'list directory contents',
    use: 'ls [OPTION]... [FILE]...',
    options: [
      ['-a, --all', 'do not ignore entries starting with .'],
      ['-l', 'use a long listing format'],
      ['-h, --human-readable', 'with -l, print sizes like 1K 234M 2G etc.'],
      ['-S', 'sort by file size, largest first'],
      ['-t', 'sort by time, newest first'],
      ['-r, --reverse', 'reverse order while sorting'],
      ['-R, --recursive', 'list subdirectories recursively'],
    ],
  },
  cp: {
    is: 'copy files and directories',
    use: 'cp [OPTION]... SOURCE... DIRECTORY',
    options: [
      ['-r, -R, --recursive', 'copy directories recursively'],
      ['-i, --interactive', 'prompt before overwrite'],
      ['-v, --verbose', 'explain what is being done'],
      ['-p', 'keep the mode, the owner and the time'],
    ],
  },
  mv: {
    is: 'move (rename) files',
    use: 'mv [OPTION]... SOURCE... DIRECTORY',
    options: [
      ['-i, --interactive', 'prompt before overwrite'],
      ['-n, --no-clobber', 'do not overwrite an existing file'],
    ],
  },
  rm: {
    is: 'remove files or directories',
    use: 'rm [OPTION]... [FILE]...',
    options: [
      ['-f, --force', 'ignore nonexistent files, never prompt'],
      ['-i', 'prompt before every removal'],
      ['-r, -R, --recursive', 'remove directories and their contents recursively'],
    ],
    more: 'NOTE\n       There is no trash can. What you remove is gone.',
  },
  mkdir: {
    is: 'make directories',
    use: 'mkdir [OPTION]... DIRECTORY...',
    options: [['-p, --parents', 'no error if existing, make parent directories as needed']],
  },
  sort: {
    is: 'sort lines of text files',
    use: 'sort [OPTION]... [FILE]...',
    options: [
      ['-n, --numeric-sort', 'compare according to numerical value'],
      ['-r, --reverse', 'reverse the result of comparisons'],
      ['-k, --key=KEYDEF', 'sort by this column'],
      ['-u, --unique', 'print every line only once'],
      ['-h', 'compare sizes such as 2K and 1G'],
    ],
  },
  grep: {
    is: 'print lines that match patterns',
    use: 'grep [OPTION]... PATTERNS [FILE]...',
    options: [
      ['-i, --ignore-case', 'ignore case distinctions'],
      ['-v, --invert-match', 'select non-matching lines'],
      ['-c, --count', 'print only a count of the lines'],
      ['-n, --line-number', 'print the line number, too'],
      ['-r, --recursive', 'read all files under each directory'],
      ['-l', 'print only the names of the files'],
      ['-E, --extended-regexp', 'patterns are extended regular expressions'],
      ['-A NUM, -B NUM', 'print NUM lines after or before the match'],
    ],
  },
  head: {
    is: 'output the first part of files',
    use: 'head [OPTION]... [FILE]...',
    options: [['-n, --lines=NUM', 'print the first NUM lines instead of the first 10']],
  },
  tail: {
    is: 'output the last part of files',
    use: 'tail [OPTION]... [FILE]...',
    options: [
      ['-n, --lines=NUM', 'print the last NUM lines instead of the last 10'],
      ['-f, --follow', 'output appended data as the file grows'],
    ],
  },
  wc: {
    is: 'print line, word, and byte counts',
    use: 'wc [OPTION]... [FILE]...',
    options: [
      ['-l, --lines', 'print the newline counts'],
      ['-w, --words', 'print the word counts'],
      ['-c, --bytes', 'print the byte counts'],
    ],
  },
  cut: {
    is: 'remove sections from each line of files',
    use: 'cut OPTION... [FILE]...',
    options: [
      ['-d, --delimiter=DELIM', 'use DELIM instead of TAB'],
      ['-f, --fields=LIST', 'select only these fields, such as 1 or 1,3'],
      ['-c LIST', 'select only these characters'],
    ],
  },
  uniq: {
    is: 'report or omit repeated lines',
    use: 'uniq [OPTION]... [INPUT]',
    options: [
      ['-c, --count', 'prefix lines by the number of occurrences'],
      ['-d, --repeated', 'only print duplicate lines'],
    ],
    more: "NOTE\n       'uniq' does not detect repeated lines unless they are adjacent.\n       You may want to sort the input first.",
  },
  tr: {
    is: 'translate or delete characters',
    use: 'tr [OPTION]... STRING1 [STRING2]',
    options: [
      ['-d', 'delete characters in STRING1'],
      ['-s', 'replace repeated characters with one'],
    ],
  },
  sed: {
    is: 'stream editor for filtering and transforming text',
    use: "sed [OPTION]... 's/old/new/g' [FILE]...",
    options: [
      ['-i', 'edit files in place'],
      ['-n', 'print only what p asks for'],
      ['-E', 'use extended regular expressions'],
    ],
  },
  awk: {
    is: 'pattern scanning and processing language',
    use: "awk [-F fs] 'pattern { action }' [FILE]...",
    options: [['-F fs', 'use fs between the fields instead of spaces']],
    more: 'FIELDS\n       $1 is the first word of the line, $2 the second, $0 the whole line.\n       NR is the number of the line, and NF the number of fields.',
  },
  find: {
    is: 'search for files in a directory hierarchy',
    use: 'find [START]... [TESTS] [ACTIONS]',
    options: [
      ['-name PATTERN', 'the name fits the pattern'],
      ['-type f, -type d', 'only files, or only directories'],
      ['-size +10M', 'bigger than 10 megabytes'],
      ['-mtime -7', 'changed less than 7 days ago'],
      ['-exec COMMAND {} \\;', 'run COMMAND for every file'],
      ['-delete', 'delete what was found'],
    ],
  },
  tar: {
    is: 'an archiving utility',
    use: 'tar [OPTION...] [FILE]...',
    options: [
      ['-c', 'create a new archive'],
      ['-x', 'extract files from an archive'],
      ['-t', 'list the contents of an archive'],
      ['-z', 'filter the archive through gzip'],
      ['-f ARCHIVE', 'use this archive file'],
      ['-v', 'verbosely list files processed'],
      ['-C DIR', 'change to directory DIR first'],
    ],
  },
  chmod: {
    is: 'change file mode bits',
    use: 'chmod [OPTION]... MODE FILE...',
    options: [['-R', 'change files and directories recursively']],
  },
  kill: {
    is: 'send a signal to a process',
    use: 'kill [-signal] PID...',
    options: [
      ['-15, -TERM', 'ask the program to stop. This is the normal one'],
      ['-9, -KILL', 'stop it at once. It cannot say no, and it cannot tidy up'],
    ],
  },
  ps: {
    is: 'report a snapshot of the current processes',
    use: 'ps [OPTIONS]',
    options: [
      ['aux', 'every process, with its user'],
      ['--sort=-%mem', 'the one that uses most memory first'],
    ],
  },
  df: {
    is: 'report file system space usage',
    use: 'df [OPTION]... [FILE]...',
    options: [['-h', 'print sizes in powers of 1024 (e.g., 1023M)']],
  },
  du: {
    is: 'estimate file space usage',
    use: 'du [OPTION]... [FILE]...',
    options: [
      ['-h', 'print sizes in human readable format'],
      ['-s', 'display only a total for each argument'],
      ['-a', 'write counts for all files, not just directories'],
    ],
  },
  ssh: {
    is: 'OpenSSH remote login client',
    use: 'ssh [user@]hostname [command]',
    options: [
      ['-p port', 'port to connect to on the remote host'],
      ['-i file', 'use this private key'],
    ],
  },
  scp: {
    is: 'OpenSSH secure file copy',
    use: 'scp [-r] source ... target',
    options: [['-r', 'recursively copy entire directories']],
  },
  rsync: {
    is: 'a fast, versatile file-copying tool',
    use: 'rsync [OPTION]... SRC... DEST',
    options: [
      ['-a', 'archive mode: directories, times and permissions, too'],
      ['-v', 'increase verbosity'],
      ['-n, --dry-run', 'only show what would be done'],
      ['--delete', 'delete files that are not in SRC'],
    ],
  },
  curl: {
    is: 'transfer a URL',
    use: 'curl [options...] <url>',
    options: [
      ['-O', 'write output to a file named as the remote file'],
      ['-o FILE', 'write to FILE'],
      ['-s', 'silent mode'],
      ['-I', 'show document info only'],
      ['-L', 'follow redirects'],
    ],
  },
  man: {
    is: 'an interface to the system reference manuals',
    use: 'man [COMMAND]',
    options: [['-k WORD', 'search the short descriptions for WORD']],
  },
  chown: {
    is: 'change file owner and group',
    use: 'chown [OPTION]... [OWNER][:[GROUP]] FILE...',
    options: [['-R', 'operate on files and directories recursively']],
  },
  ln: {
    is: 'make links between files',
    use: 'ln [OPTION]... TARGET LINK_NAME',
    options: [['-s', 'make symbolic links instead of hard links']],
  },
  touch: {
    is: 'change file timestamps',
    use: 'touch [OPTION]... FILE...',
    options: [['-c', 'do not create any files']],
    more: 'NOTE\n       A file that does not exist is created empty.',
  },
  xargs: {
    is: 'build and execute command lines from standard input',
    use: 'xargs [options] [command]',
    options: [
      ['-n MAX', 'use at most MAX words per command'],
      ['-I NAME', 'put every line in the place of NAME'],
    ],
  },
  tee: {
    is: 'read from standard input and write to standard output and files',
    use: 'tee [OPTION]... [FILE]...',
    options: [['-a', 'append to the given FILEs, do not overwrite']],
  },
  less: {
    is: 'opposite of more: shows a file one page at a time',
    use: 'less [FILE]',
    options: [
      ['SPACE', 'one page forward'],
      ['b', 'one page back'],
      ['/word', 'search for word, and n for the next one'],
      ['q', 'quit'],
    ],
  },
};
