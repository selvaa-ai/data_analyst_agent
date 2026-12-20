from pathlib import Path
import numpy as np
import pandas as pd

rng = np.random.default_rng(42)
n = 200
prices = {"Laptop": 55000, "Mouse": 500, "Keyboard": 1200, "Monitor": 12000}
product = rng.choice(list(prices), n)

df = pd.DataFrame({
    "order_id": range(1, n + 1),
    "date": pd.date_range("2024-01-01", periods=n, freq="D").strftime("%Y-%m-%d"),
    "region": rng.choice(["South", "North", "East", "West"], n),
    "product": product,
    "quantity": rng.integers(1, 10, n),
    "price": [prices[p] for p in product],
})
df.to_csv(Path(__file__).parent / "eval_data.csv", index=False)
print("rows:", len(df))