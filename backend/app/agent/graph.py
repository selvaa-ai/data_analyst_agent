from langgraph.graph import StateGraph, START, END
from app.agent.state import AgentState
from app.agent.nodes import (
    load_and_profile, find_issues, ask_permission, clean,
    generate_code, run_code, fix_code, make_chart, explain,
    route_question, answer_issues,
)
from langgraph.checkpoint.memory import MemorySaver



def route_after_permission(state: AgentState) -> str:
    return "clean" if state.get("approved") else "skip"

def route_after_run(state: AgentState) -> str:
    if not state.get("error"):
        return "done"
    return "fix" if state["retries"] < 3 else "done"

def route_by_type(state: AgentState) -> str:
    return state["route"]

def build_prep_graph(checkpointer):
    g = StateGraph(AgentState)
    g.add_node("load_and_profile", load_and_profile)
    g.add_node("find_issues", find_issues)
    g.add_node("ask_permission", ask_permission)
    g.add_node("clean", clean)

    g.add_edge(START, "load_and_profile")
    g.add_edge("load_and_profile", "find_issues")
    g.add_edge("find_issues", "ask_permission")
    g.add_conditional_edges(
        "ask_permission", route_after_permission, {"clean": "clean", "skip": END}
    )
    g.add_edge("clean", END)
    return g.compile(checkpointer=checkpointer)

def build_chat_graph():
    g = StateGraph(AgentState)
    g.add_node("generate_code", generate_code)
    g.add_node("run_code", run_code)
    g.add_node("fix_code", fix_code)
    g.add_node("make_chart", make_chart)
    g.add_node("explain", explain)

    g.add_node("route_question", route_question)
    g.add_node("answer_issues", answer_issues)

    g.add_edge(START, "route_question")
    g.add_conditional_edges(
        "route_question", route_by_type, {"data": "generate_code", "issues": "answer_issues"}
    )
    g.add_edge("answer_issues", END)
    g.add_edge("generate_code", "run_code")
    g.add_conditional_edges(
        "run_code", route_after_run, {"fix": "fix_code", "done": "make_chart"}
    )
    g.add_edge("fix_code", "run_code")
    g.add_edge("make_chart", "explain")
    g.add_edge("explain", END)

    return g.compile()
checkpointer = MemorySaver()
prep_graph = build_prep_graph(checkpointer)
chat_graph = build_chat_graph()