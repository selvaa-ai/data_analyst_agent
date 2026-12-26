import pandas as pd
from app.agent.prompts import CODE_PROMPT, FIX_PROMPT, EXPLAIN_PROMPT, ROUTER_PROMPT
from app.services.llm import call_llm, clean_code
from langgraph.types import interrupt
from app.agent.state import AgentState
from app.services.profiler import load_file, get_schema, detect_issues
from app.services.cleaner import clean_data
from app.services.charts import result_to_table, build_chart
from app.services.sandbox import safe_exec

def load_and_profile(state: AgentState) -> dict:
    df = load_file(state["file_path"])
    return {"schema": get_schema(df)}

from app.services.profiler import load_file, get_schema, detect_issues

def find_issues(state: AgentState) -> dict:
    df = load_file(state["file_path"])
    return {"issues": detect_issues(df)}

def ask_permission(state: AgentState) -> dict:
    approved = interrupt({"issues": state["issues"], "message": "Clean these issues?"})
    return {"approved": approved}

def clean(state: AgentState) -> dict:
    df = load_file(state["file_path"])
    cleaned = clean_data(df, state["issues"])
    new_path = state["file_path"].rsplit(".", 1)[0] + "_clean.csv"
    cleaned.to_csv(new_path, index=False)
    return {"file_path": new_path, "schema": get_schema(load_file(new_path))}

def generate_code(state: AgentState) -> dict:
    prompt = CODE_PROMPT.format(schema=state["schema"], question=state["question"])
    return {"code": clean_code(call_llm(prompt)), "retries": 0, "error": ""}

def run_code(state: AgentState) -> dict:
    df = load_file(state["file_path"])
    try:
        result = safe_exec(state["code"], df)
        if result is None:
            raise ValueError("Code did not set the `result` variable.")
        return {"result": str(result), "table": result_to_table(result), "error": ""}
    except Exception as e:
        return {"table": None, "error": f"{type(e).__name__}: {e}"}
    
def fix_code(state: AgentState) -> dict:
    prompt = FIX_PROMPT.format(
        schema=state["schema"],
        question=state["question"],
        code=state["code"],
        error=state["error"],
    )
    return {"code": clean_code(call_llm(prompt)), "retries": state["retries"] + 1}    
def explain(state: AgentState) -> dict:
    if state.get("error"):
        return {"answer": "Sorry, I could not answer this after 3 attempts. Please rephrase the question."}
    prompt = EXPLAIN_PROMPT.format(question=state["question"], result=state["result"])
    return {"answer": call_llm(prompt).strip()}

def make_chart(state: AgentState) -> dict:
    return {"chart": build_chart(state.get("table"))}

ISSUE_WORDS = ("what are the issues", "data issues", "data quality", "list all problems")

def route_question(state: AgentState) -> dict:
    try:
        label = call_llm(ROUTER_PROMPT.format(question=state["question"])).strip().lower()
        return {"route": "issues" if "issues" in label else "data"}
    except RuntimeError:  # LLM unavailable: fall back to keywords
        q = state["question"].lower()
        return {"route": "issues" if any(w in q for w in ISSUE_WORDS) else "data"}

def answer_issues(state: AgentState) -> dict:
    issues = state.get("issues") or []
    if not issues:
        return {"answer": "No data issues were found in this file."}
    lines = [
        f"- {i['type'].replace('_', ' ')}"
        + (f" in {i['column']}" if i["column"] else "")
        + f" ({i['count']})"
        for i in issues
    ]
    cleaned = "_clean" in state["file_path"]
    title = "Data issues found and fixed:" if cleaned else "Data issues found (not cleaned):"
    return {"answer": title + "\n" + "\n".join(lines)}