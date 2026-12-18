import pandas as pd

def clean_data(df: pd.DataFrame, issues: list[dict]) -> pd.DataFrame:
    df = df.copy()
    for issue in issues:
        col = issue["column"]
        if issue["type"] == "missing_values":
            if pd.api.types.is_numeric_dtype(df[col]):
                df[col] = df[col].fillna(df[col].median())
            else:
                df[col] = df[col].fillna(df[col].mode().iloc[0])
        elif issue["type"] == "date_as_text":
            df[col] = pd.to_datetime(df[col], errors="coerce")
    if any(i["type"] == "duplicate_rows" for i in issues):
        df = df.drop_duplicates()
    return df