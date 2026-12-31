"""Runs every line of git-lines.json with the real Git, in a folder that is thrown away.

    sudo useradd -m you && sudo python3 tests/unit/real/git.py

It writes git-answers.json. git-real.test.ts then compares our own small Git with it.
"""
import json, os, pathlib, re, shutil, subprocess

here = pathlib.Path(__file__).parent
groups = json.loads((here / "git-lines.json").read_text())
MARK = "@@@next@@@"
CONFIG = """[user]
\tname = you
\temail = you@tower.example
[init]
\tdefaultBranch = main
[core]
\teditor = true
\tpager = cat
"""
# Every group starts with the same shared projects.
HUB = """
rm -rf /srv/hub; mkdir -p /srv/hub; git init -q --bare /srv/hub/empty.git; git init -q --bare /srv/hub/case.git
cd /tmp; rm -rf seed; git init -q seed; cd seed
printf 'first\\nsecond\\nthird\\n' > notes.txt; echo hello > README.md; git add .; git commit -qm 'Open the case'
echo clue >> README.md; git commit -qam 'Add a clue'; git push -q /srv/hub/case.git main
cd ~; rm -rf /tmp/seed
"""
os.makedirs("/srv", exist_ok=True); os.chmod("/srv", 0o777)
answers = []
for lines in groups:
    subprocess.run("find /home/you -mindepth 1 -delete; rm -rf /srv/hub", shell=True, check=True)
    pathlib.Path("/home/you/.gitconfig").write_text(CONFIG)
    script = "cd ~\n" + HUB + f"echo '{MARK}'\n"
    for i, line in enumerate(lines):
        # The clock goes on one minute for every line, so that the order of the commits is certain.
        script += f"export GIT_COMMITTER_DATE='2027-04-12T09:{i:02}:00+0000'\n{line}\n__c=$?; printf '\\n{MARK}%s\\n' $__c\n"
    run = subprocess.run(
        ["su", "you", "-s", "/bin/bash", "-c", "exec bash --norc -s 2>&1"],
        input=script, capture_output=True, text=True, cwd="/home/you",
        env={"HOME": "/home/you", "USER": "you", "PATH": "/usr/bin:/bin", "LC_ALL": "C",
             "GIT_COMMITTER_DATE": "2027-04-01T09:00:00+0000"},
    )
    parts = run.stdout.split(MARK)[1:]
    texts = [parts[0].lstrip("\n")] + [p.split("\n", 1)[1] if "\n" in p else "" for p in parts[1:]]
    codes = [int(p.split("\n", 1)[0]) for p in parts[1:]]
    assert len(codes) == len(lines), (len(codes), len(lines), run.stdout[-800:])
    answers.append([[t[:-1] if t.endswith("\n") else t, c] for t, c in zip(texts, codes)])
(here / "git-answers.json").write_text(json.dumps(answers, indent=1) + "\n")
print(sum(map(len, answers)), "lines")
