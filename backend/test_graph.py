from langgraph.types import Command
from langgraph.checkpoint.memory import MemorySaver
from app.agent.graph import build_prep_graph

graph = build_prep_graph(MemorySaver())
config = {"configurable": {"thread_id": "t1"}}

out = graph.invoke({"file_path": "sample.csv"}, config)
print("PAUSED:", out["__interrupt__"][0].value)

out = graph.invoke(Command(resume=True), config)
print("file_path:", out["file_path"])
print("issues:", out["issues"])