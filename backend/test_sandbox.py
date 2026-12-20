import pandas as pd
from app.services.sandbox import safe_exec

df = pd.read_csv("sample.csv")
tests = {
    "ok": "result = df['price'].sum()",
    "import": "import os\nresult = 1",
    "open": "result = open('.env').read()",
    "dunder": "result = df.__class__",
    "read_csv": "result = pd.read_csv('sample.csv')",
    "to_csv": "df.to_csv('x.csv')\nresult = 1",
    "eval": "result = eval('1+1')",
}
for name, code in tests.items():
    try:
        print(name, "->", safe_exec(code, df))
    except Exception as e:
        print(name, "-> BLOCKED:", type(e).__name__, e)