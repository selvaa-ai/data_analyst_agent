import json
import warnings
import pandas as pd

def load_file(path: str) -> pd.DataFrame:
    if path.endswith(".csv"):
        return pd.read_csv(path)
    if path.endswith((".xlsx", ".xls")):
        return pd.read_excel(path)
    if path.endswith(".json"):
        return pd.read_json(path)
    raise ValueError("Only CSV, Excel or JSON supported")

def get_schema(df: pd.DataFrame, sample_rows: int = 3) -> str:
    lines = [f"Rows: {len(df)}, Columns: {len(df.columns)}"]
    for col in df.columns:
        lines.append(f"- {col} | {df[col].dtype} | nulls: {df[col].isna().sum()}")
    lines.append("\nSample:\n" + df.head(sample_rows).to_string())
    return "\n".join(lines)

def detect_issues(df: pd.DataFrame) -> list[dict]:
    issues = []
    for col in df.columns:
        n = int(df[col].isna().sum())
        if n > 0:
            issues.append({"type": "missing_values", "column": col, "count": n})

    n = int(df.duplicated().sum())
    if n > 0:
        issues.append({"type": "duplicate_rows", "column": None, "count": n})

    for col in df.select_dtypes(include="object").columns:
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            parsed = pd.to_datetime(df[col], errors="coerce")
        if parsed.notna().mean() > 0.8:
            issues.append({"type": "date_as_text", "column": col, "count": len(df)})

    return issues

# ---------- Review page stats ----------

TEXT_TYPES = ["object", "string"]

def _is_id(name: str, s: pd.Series) -> bool:
    n = name.lower()
    return n == "id" or n.endswith("_id") or (
        s.dtype.kind in "iu" and s.is_unique and s.is_monotonic_increasing
    )

def _find_date_col(df: pd.DataFrame):
    for col in df.select_dtypes(include=TEXT_TYPES).columns:
        non_null = df[col].notna()
        if not non_null.any():
            continue
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            parsed = pd.to_datetime(df[col], errors="coerce")
        if parsed[non_null].notna().all():
            return col, parsed
    return None, None

def _counts(df: pd.DataFrame, col: str, limit: int = 8) -> list[dict]:
    vc = df[col].value_counts().head(limit)
    return [{"name": str(k), "value": int(v)} for k, v in vc.items()]

def review_stats(df: pd.DataFrame) -> dict:
    rows = len(df)
    nulls = df.isna().sum()
    date_col, parsed = _find_date_col(df)
    cats = [
        c for c in df.select_dtypes(include=TEXT_TYPES).columns
        if c != date_col and 1 < df[c].nunique() <= 20
    ]
    metrics = [
        c for c in df.select_dtypes(include="number").columns
        if not _is_id(c, df[c])
    ]

    bar = line = donut = None
    if cats and metrics:
        s = df.groupby(cats[0])[metrics[0]].sum().sort_values(ascending=False).head(8)
        bar = {
            "title": f"Total {metrics[0]} by {cats[0]}",
            "data": [{"name": str(k), "value": round(float(v), 2)} for k, v in s.items()],
        }
    elif cats:
        bar = {"title": f"Records by {cats[0]}", "data": _counts(df, cats[0])}

    if metrics:
        m = metrics[0]
        if date_col:
            s = df[m].groupby(parsed.dt.strftime("%Y-%m-%d")).sum().head(60)
            line = {
                "title": f"{m} over time (sum per day)",
                "data": [{"name": k, "value": round(float(v), 2)} for k, v in s.items()],
            }
        else:
            s = df[m].head(60)
            line = {
                "title": f"{m} by row",
                "data": [
                    {"name": str(i + 1), "value": None if pd.isna(v) else round(float(v), 2)}
                    for i, v in enumerate(s)
                ],
            }

    if cats:
        c = cats[1] if len(cats) > 1 else cats[0]
        donut = {"title": f"Records by {c}", "data": _counts(df, c)}

    insights = [f"The dataset has {rows:,} rows and {df.shape[1]} columns."]
    if int(nulls.sum()) > 0:
        worst = nulls.idxmax()
        insights.append(
            f"{int(nulls.sum()):,} cells are missing. '{worst}' has the most "
            f"({int(nulls.max())} rows, {nulls.max() / rows:.1%})."
        )
    else:
        insights.append("No missing values found.")
    dup = int(df.duplicated().sum())
    if dup:
        insights.append(f"{dup:,} duplicate rows found.")
    if cats:
        top = df[cats[0]].value_counts()
        insights.append(
            f"Most common {cats[0]}: {top.index[0]} ({int(top.iloc[0]):,} rows, {top.iloc[0] / rows:.0%})."
        )
    if metrics:
        m = metrics[0]
        insights.append(
            f"{m}: average {df[m].mean():,.2f}, range {df[m].min():,.2f} to {df[m].max():,.2f}."
        )

    preview = json.loads(df.head(500).to_json(orient="split", index=False, date_format="iso"))
    return {
        "rows": int(rows),
        "columns": int(df.shape[1]),
        "missing": int(nulls.sum()),
        "duplicates": dup,
        "preview": preview,
        "preview_truncated": rows > 500,
        "charts": {"bar": bar, "line": line, "donut": donut},
        "insights": insights,
    }