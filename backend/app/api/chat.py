from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.agent.graph import prep_graph, chat_graph

router = APIRouter()

class ChatBody(BaseModel):
    session_id: str
    question: str

@router.post("/chat")
def chat(body: ChatBody):
    config = {"configurable": {"thread_id": body.session_id}}
    snapshot = prep_graph.get_state(config)
    if not snapshot.values:
        raise HTTPException(404, "Session not found")
    if snapshot.next:
        raise HTTPException(409, "Approve or reject cleaning first")

    try:
        out = chat_graph.invoke({
            "file_path": snapshot.values["file_path"],
            "schema": snapshot.values["schema"],
            "issues": snapshot.values.get("issues", []),
            "question": body.question,
        })
    except RuntimeError as e:
        raise HTTPException(503, str(e))
    
    return {
        "answer": out["answer"],
        "code": out.get("code"),
        "chart": out.get("chart"),
        "table": out.get("table"),
        "error": out.get("error") or None,
    }