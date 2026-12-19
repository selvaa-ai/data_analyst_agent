import json
import pandas as pd
import plotly.io as pio
from app.services.charts import result_to_table, build_chart

s = pd.Series({"South": 112500, "East": 55000, "North": 41000}, name="total_sales").rename_axis("region")
chart = build_chart(result_to_table(s))
print("chart is None:", chart is None)
pio.from_json(json.dumps(chart)).write_html("chart_test.html", include_plotlyjs=True)