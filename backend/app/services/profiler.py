import pandas as pd
import warnings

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

def detect_issues(df: pd.DataFrame) -> list[dict]:
    issues = []

    # Missing values
    for col in df.columns:
        n = int(df[col].isna().sum())
        if n > 0:
            issues.append({"type": "missing_values", "column": col, "count": n})

    # Duplicate rows
    n = int(df.duplicated().sum())
    if n > 0:
        issues.append({"type": "duplicate_rows", "column": None, "count": n})

    # Text columns that look like dates
    for col in df.select_dtypes(include="object").columns:
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            parsed = pd.to_datetime(df[col], errors="coerce")
        if parsed.notna().mean() > 0.8:
            issues.append({"type": "date_as_text", "column": col, "count": len(df)})

    return issues