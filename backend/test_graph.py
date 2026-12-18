from langgraph.types import Command
from app.agent.graph import build_graph

graph = build_graph()

for approve, tid in [(True, "t1"), (False, "t2")]:
    config = {"configurable": {"thread_id": tid}}
    graph.invoke(
        {"file_path": "sample.csv", "question": "Which region has the highest total sales?"},
        config,
    )
    out = graph.invoke(Command(resume=approve), config)
    print(f"approved={approve} | result={out['result']} | retries={out['retries']} | error={out['error']!r}")