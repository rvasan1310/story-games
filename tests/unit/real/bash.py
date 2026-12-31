"""Runs every line of bash-lines.json in the real bash, as a normal user in an empty folder.

    sudo useradd -m you && sudo python3 tests/unit/real/bash.py

It writes bash-answers.json. bash.test.ts then compares our own small bash with it.
"""
import json, os, pathlib, subprocess

here = pathlib.Path(__file__).parent
groups = json.loads((here / "bash-lines.json").read_text())
MARK = "@@@next@@@"
answers = []
for lines in groups:
    subprocess.run("find /home/you -mindepth 1 -delete", shell=True, check=True)
    # Each line runs on its own, like in a terminal, but always in the same bash.
    script = f"cd ~; PS4='+ '; echo '{MARK}'\n" + "".join(
        f"{line}\n__c=$?; printf '\\n{MARK}%s\\n' $__c; (exit $__c)\n"
        for line in lines
    )
    run = subprocess.run(
        ["su", "you", "-s", "/bin/bash", "-c", "exec bash --norc -s 2>&1"],
        input=script, capture_output=True, text=True, cwd="/home/you",
        env={"HOME": "/home/you", "USER": "you", "PATH": "/usr/bin:/bin", "LC_ALL": "C", "SHELL": "/bin/bash"},
    )
    parts = run.stdout.split(MARK)[1:]
    out = []
    first = parts[0].lstrip("\n")
    texts = [first] + [part.split("\n", 1)[1] if "\n" in part else "" for part in parts[1:]]
    codes = [part.split("\n", 1)[0] for part in parts[1:]]
    for text, code in zip(texts, codes):
        out.append([text[:-1] if text.endswith("\n") else text, int(code)])
    assert len(out) == len(lines), (len(out), len(lines), run.stdout[-500:])
    answers.append(out)
(here / "bash-answers.json").write_text(json.dumps(answers, indent=1) + "\n")
print(sum(map(len, answers)), "lines")
