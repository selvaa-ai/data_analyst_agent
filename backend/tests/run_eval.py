import json
import math
import re
import sys
from pathlib import Path
import pandas as pd
from app.agent.nodes import generate_code, run_code, fix_code
from app.services.profiler import load_file, get_schema

HERE = Path(__file__).parent
DATA = str(HERE / "eval_data.csv")

def matches(truth, answer: str) -> bool:
    if isinstance(truth, str):
        return truth.lower() in answer.lower()
    numbers = [float(x) for x in re.findall(r"-?\d+(?:\.\d+)?", answer.replace(",", ""))]
    return any(math.isclose(n, float(truth), rel_tol=1e-4) for n in numbers)

def answer_question(question: str) -> dict:
    state = {"file_path": DATA, "schema": get_schema(load_file(DATA)), "question": question}
    state.update(generate_code(state))
    state.update(run_code(state))
    while state["error"] and state["retries"] < 3:
        state.update(fix_code(state))
        state.update(run_code(state))
    return state

if __name__ == "__main__":
    questions = json.loads((HERE / "eval_questions.json").read_text(encoding="utf-8"))
    start = int(sys.argv[1]) if len(sys.argv) > 1 else 0
    end = int(sys.argv[2]) if len(sys.argv) > 2 else len(questions)
    df = pd.read_csv(DATA)
    passed = 0
    for i, q in enumerate(questions[start:end], start):
        scope = {"df": df.copy(), "pd": pd}
        exec(q["truth"], scope)
        truth = scope["result"]
        truth = truth.item() if hasattr(truth, "item") else truth
        try:
            state = answer_question(q["question"])
        except RuntimeError:
            print(f"\nSTOPPED at question {i} (LLM quota). Resume: python -m tests.run_eval {i} {end}")
            break
        ok = not state["error"] and matches(truth, state["result"])
        passed += ok
        print(f"{i:>2} {'PASS' if ok else 'FAIL'} | {q['question']} | truth={truth}")
        if not ok:
            print("   got:", (state["result"] or state["error"])[:150].replace("\n", " "))
    print(f"\n{passed}/{end - start} passed")