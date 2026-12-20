import ast
import builtins
import pandas as pd

class UnsafeCodeError(Exception):
    pass

BLOCKED_NAMES = {
    "open", "exec", "eval", "compile", "__import__", "input", "globals",
    "locals", "vars", "getattr", "setattr", "delattr", "breakpoint", "exit", "quit",
}
BLOCKED_ATTRS = {
    "to_csv", "to_excel", "to_pickle", "to_sql", "to_parquet", "to_json",
    "to_html", "to_clipboard", "to_hdf", "to_feather", "to_stata",
    "to_markdown", "to_latex", "to_xml", "to_orc",
}
SAFE_BUILTINS = {
    name: getattr(builtins, name)
    for name in [
        "abs", "all", "any", "bool", "dict", "enumerate", "filter", "float",
        "int", "isinstance", "len", "list", "map", "max", "min", "range",
        "reversed", "round", "set", "sorted", "str", "sum", "tuple", "zip",
    ]
}

def validate_code(code: str) -> None:
    tree = ast.parse(code)
    for node in ast.walk(tree):
        if isinstance(node, (ast.Import, ast.ImportFrom)):
            raise UnsafeCodeError("Imports are not allowed")
        if isinstance(node, ast.Name) and (node.id in BLOCKED_NAMES or node.id.startswith("__")):
            raise UnsafeCodeError(f"'{node.id}' is not allowed")
        if isinstance(node, ast.Attribute) and (
            node.attr.startswith("_")
            or node.attr.startswith("read_")
            or node.attr in BLOCKED_ATTRS
        ):
            raise UnsafeCodeError(f"'.{node.attr}' is not allowed")

def safe_exec(code: str, df: pd.DataFrame):
    validate_code(code)
    scope = {"__builtins__": SAFE_BUILTINS, "df": df.copy(), "pd": pd}
    exec(code, scope)
    return scope.get("result")