import os
import re
import time
import httpx
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()
client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY"),
    http_options=types.HttpOptions(timeout=30000),  # milliseconds
)
MODELS = ["gemini-flash-latest", "gemini-flash-lite-latest"]
exhausted: set[str] = set()

def clean_code(text: str) -> str:
    return re.sub(r"^```(?:python)?\s*|\s*```$", "", text.strip())
def call_llm(prompt: str, retries: int = 3) -> str:
       for model in MODELS:
        if model in exhausted:
            continue
        for attempt in range(retries):
            try:
                response = client.models.generate_content(model=model, contents=prompt)
                if not response.text:  # empty response: treat as a failed attempt
                    print(f"{model} returned an empty response (attempt {attempt + 1})")
                    time.sleep(2 ** attempt)
                    continue
                return response.text
            except genai.errors.ClientError as e:
                if e.code == 429:
                    print(f"{model} quota exhausted, switching model")
                    exhausted.add(model) 
                    break
                raise
            except (genai.errors.ServerError, httpx.TransportError) as e:
                print(f"{model} failed (attempt {attempt + 1}): {type(e).__name__}")
                time.sleep(2 ** attempt)
            raise RuntimeError("All models failed or quota exhausted. Try again later.")