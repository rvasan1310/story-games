"""Runs small programs in real Python 3 and writes down what they did, in python-answers.json.

    python3 tests/unit/real-python.py < programs.json

`programs.json` is a list of {"code": ..., "input": [...], "files": {...}}. Only new ones are added.
"""
import json, pathlib, subprocess, sys, tempfile

ANSWERS = pathlib.Path(__file__).with_name("python-answers.json")


def run(program):
    with tempfile.TemporaryDirectory() as folder:
        for name, text in program.get("files", {}).items():
            pathlib.Path(folder, name).write_text(text)
        result = subprocess.run(
            [sys.executable, "-I", "-c", program["code"]],
            cwd=folder,
            input="".join(line + "\n" for line in program.get("input", [])),
            capture_output=True,
            text=True,
        )
        error = result.stderr.strip().split("\n")[-1] if result.returncode else ""
        answer = {**program, "out": result.stdout, "error": error.split(". Did you mean")[0]}
        if "files" in program or "open(" in program["code"]:
            answer["after"] = {p.name: p.read_text() for p in sorted(pathlib.Path(folder).iterdir())}
        return answer


if __name__ == "__main__":
    answers = json.loads(ANSWERS.read_text())
    known = {answer["code"] for answer in answers}
    answers += [run(p) for p in json.load(sys.stdin) if p["code"] not in known]
    ANSWERS.write_text(json.dumps(answers, indent=2, ensure_ascii=False) + "\n")
