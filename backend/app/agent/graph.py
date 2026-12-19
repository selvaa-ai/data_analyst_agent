from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import MemorySaver
from app.agent.state import AgentState

from app.agent.nodes import (
    load_and_profile, find_issues, ask_permission, clean,
    generate_code, make_chart, run_code, fix_code,explain
)

def route_after_permission(state: AgentState) -> str:
    return "clean" if state.get("approved") else "skip"

def route_after_run(state: AgentState) -> str:
    if not state.get("error"):
        return "done"
    return "fix" if state["retries"] < 3 else "done"

def build_graph():
    g = StateGraph(AgentState)

    g.add_node("load_and_profile", load_and_profile)
    g.add_node("find_issues", find_issues)
    g.add_node("ask_permission", ask_permission)
    g.add_node("clean", clean)
    g.add_node("generate_code", generate_code)
    g.add_node("run_code", run_code)
    g.add_node("fix_code", fix_code)
    g.add_node("explain", explain)
    g.add_node("make_chart", make_chart)

    g.add_edge(START, "load_and_profile")
    g.add_edge("load_and_profile", "find_issues")
    g.add_edge("find_issues", "ask_permission")
    g.add_conditional_edges(
        "ask_permission",
        route_after_permission,
        {"clean": "clean", "skip": "generate_code"},
    )
    g.add_edge("clean", "generate_code")
    g.add_edge("generate_code", "run_code")
    g.add_edge("explain", END)
    g.add_conditional_edges(
        "run_code",
        route_after_run,
            {"fix": "fix_code", "done": "make_chart"},
    )
    g.add_edge("make_chart", "explain")

    return g.compile(checkpointer=MemorySaver())