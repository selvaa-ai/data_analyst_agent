from typing import TypedDict, Any

class AgentState(TypedDict, total=False):
    file_path: str          # uploaded file path
    schema: str             # get_schema() output
    issues: list            # detected data issues
    approved: bool          # user permission for cleaning
    question: str           # user question
    code: str               # generated code
    error: str              # last error message
    retries: int            # fix attempts used
    result: Any             # code output
    answer: str             # final explanation
    table: dict
    chart: dict
    route: str