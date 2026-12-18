import pandas as pd
from app.agent.prompts import CODE_PROMPT, FIX_PROMPT
from app.services.llm import call_llm, clean_code
from langgraph.types import interrupt
from app.agent.state import AgentState
from app.services.profiler import load_file, get_schema, detect_issues
from app.services.cleaner import clean_data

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
    scope = {"df": df.copy(), "pd": pd}
    try:
        exec(state["code"], scope)
        result = scope.get("result")
        if result is None:
            raise ValueError("Code did not set the `result` variable.")
        return {"result": str(result), "error": ""}
    except Exception as e:
        return {"error": f"{type(e).__name__}: {e}"}

def fix_code(state: AgentState) -> dict:
    prompt = FIX_PROMPT.format(
        schema=state["schema"],
        question=state["question"],
        code=state["code"],
        error=state["error"],
    )
    return {"code": clean_code(call_llm(prompt)), "retries": state["retries"] + 1}    