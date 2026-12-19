import uuid
from pathlib import Path
from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from langgraph.types import Command
from app.core.config import settings
from app.agent.graph import prep_graph

router = APIRouter()
ALLOWED = (".csv", ".xlsx", ".xls")

class ApproveBody(BaseModel):
    session_id: str
    approved: bool

@router.post("/upload")
def upload(file: UploadFile = File(...)):
    suffix = Path(file.filename or "").suffix.lower()
    if suffix not in ALLOWED:
        raise HTTPException(400, "Only CSV/Excel supported")

    session_id = uuid.uuid4().hex
    path = settings.upload_dir / f"{session_id}{suffix}"
    path.write_bytes(file.file.read())

    config = {"configurable": {"thread_id": session_id}}
    out = prep_graph.invoke({"file_path": str(path)}, config)
    return {"session_id": session_id, "schema": out["schema"], "issues": out["issues"]}

@router.post("/approve")
def approve(body: ApproveBody):
    config = {"configurable": {"thread_id": body.session_id}}
    if not prep_graph.get_state(config).values:
        raise HTTPException(404, "Session not found")
    out = prep_graph.invoke(Command(resume=body.approved), config)
    return {"cleaned": body.approved, "schema": out["schema"]}