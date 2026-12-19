from langgraph.types import Command
from app.agent.graph import build_graph

graph = build_graph()
config = {"configurable": {"thread_id": "t1"}}

graph.invoke(
    {"file_path": "sample.csv", "question": "எந்த region-ல அதிக விற்பனை?"},
    config,
)
out = graph.invoke(Command(resume=False), config)

print("code:", out["code"])
print("chart:", "yes" if out.get("chart") else "no")
print("answer:", out["answer"])