CODE_PROMPT = """
You are a Python data analyst.

Schema:
{schema}

Question:
{question}

Rules:
- A pandas DataFrame named `df` is already loaded. Do not load any file.
- Use only pandas. Do not import anything.
- Use only column names that exist in the schema.
- Store the final answer in a variable named `result`.
- Do not print anything. Do not read or write files.

Output: only Python code. No markdown, no explanation.
"""

FIX_PROMPT = """
You are a Python data analyst. The code below failed. Fix it.

Schema:
{schema}

Question:
{question}

Failed code:
{code}

Error:
{error}

Rules:
- A pandas DataFrame named `df` is already loaded. Do not load any file.
- Use only pandas. Do not import anything.
- Use only column names that exist in the schema.
- Store the final answer in a variable named `result`.
- Do not print anything. Do not read or write files.
- Fix the error and return the full corrected code.

Output: only Python code. No markdown, no explanation.
"""