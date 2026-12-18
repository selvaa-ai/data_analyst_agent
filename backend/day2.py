import os
import re
import pandas as pd
from dotenv import load_dotenv
from google import genai
from prompts_day2 import CODE_PROMPT, FIX_PROMPT

load_dotenv()
from google.genai import types

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY"),
    http_options=types.HttpOptions(timeout=30000),  # milliseconds
)
MODELS = ["gemini-flash-latest", "gemini-flash-lite-latest"]  # fallback order; check AI Studio for current names 

def load_file(path: str) -> pd.DataFrame:
    if path.endswith(".csv"):
        return pd.read_csv(path)
    if path.endswith((".xlsx", ".xls")):
        return pd.read_excel(path)
    raise ValueError("Only CSV/Excel supported")

def get_schema(df: pd.DataFrame, sample_rows: int = 3) -> str:
    lines = [f"Rows: {len(df)}, Columns: {len(df.columns)}"]
    for col in df.columns:
        lines.append(f"- {col} | {df[col].dtype} | nulls: {df[col].isna().sum()}")
    lines.append("\nSample:\n" + df.head(sample_rows).to_string())
    return "\n".join(lines)

def clean_code(text: str) -> str:
    return re.sub(r"^```(?:python)?\s*|\s*```$", "", text.strip())

import time
import httpx

def call_llm(prompt: str, retries: int = 3) -> str:
    for model in MODELS:
        for attempt in range(retries):
            try:
                response = client.models.generate_content(model=model, contents=prompt)
                return clean_code(response.text)
            except (genai.errors.ServerError, httpx.TransportError) as e:
                print(f"{model} failed (attempt {attempt + 1}): {type(e).__name__}")
                time.sleep(2 ** attempt)
    raise RuntimeError("All models failed. Try again later.")

def generate_code(schema: str, question: str) -> str:
    return call_llm(CODE_PROMPT.format(schema=schema, question=question))

def fix_code(schema: str, question: str, code: str, error: str) -> str:
    return call_llm(FIX_PROMPT.format(schema=schema, question=question, code=code, error=error))
def run_code(code: str, df: pd.DataFrame):
    scope = {"df": df, "pd": pd}
    exec(code, scope)
    return scope.get("result")

def answer_question(df: pd.DataFrame, question: str, max_retries: int = 3):
    schema = get_schema(df)
    code = generate_code(schema, question)
    for attempt in range(max_retries + 1):
        try:
            result = run_code(code, df)
            if result is None:
                raise ValueError("Code did not set the `result` variable.")
            return result, code
        except Exception as e:
            error = f"{type(e).__name__}: {e}"
            print(f"Attempt {attempt + 1} failed: {error}")
            if attempt == max_retries:
                raise RuntimeError(f"Failed after {max_retries} fixes. Last error: {error}")
            code = fix_code(schema, question, code, error)

if __name__ == "__main__":
    df = load_file("sample.csv")
    for q in [
        "Which region has the highest total sales?",
        "What is the average price per product?",
        "How many orders have missing quantity?",
    ]:
        result, code = answer_question(df, q)
        print("Q:", q)
        print("CODE:", code)
        print("RESULT:", result, "\n")