import json
import warnings
import pandas as pd
import plotly.express as px

def result_to_table(result) -> dict | None:
    """Convert a pandas Series/DataFrame into a JSON-safe table."""
    if isinstance(result, pd.Series):
        df = result.rename(result.name or "value").reset_index()
    elif isinstance(result, pd.DataFrame):
        df = result.reset_index() if result.index.name else result
    else:
        return None
    df.columns = [str(c) for c in df.columns]
    return json.loads(df.head(50).to_json(orient="split", index=False, date_format="iso"))

def build_chart(table: dict | None) -> dict | None:
    """Rule-based chart: dates -> line, otherwise bar."""
    if not table:
        return None
    df = pd.DataFrame(table["data"], columns=table["columns"])
    if len(df) < 2 or df.shape[1] < 2:
        return None
    x = df.columns[0]
    y_cols = [c for c in df.columns[1:] if pd.api.types.is_numeric_dtype(df[c])]
    if not y_cols:
        return None
    y = y_cols[0]
    if (df[y].fillna(0) == 0).all():
        return None

    is_date = False
    if df[x].dtype == object:
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            parsed = pd.to_datetime(df[x], errors="coerce")
        if parsed.notna().all():
            df[x], is_date = parsed, True

    fig = px.line(df, x=x, y=y, markers=True) if is_date else px.bar(df, x=x, y=y)
    fig.update_layout(template="plotly_white", title=f"{y} by {x}")
    fig.update_xaxes(showgrid=True)
    fig.update_yaxes(showgrid=True, gridcolor="#d0d0d0")
    return json.loads(fig.to_json())