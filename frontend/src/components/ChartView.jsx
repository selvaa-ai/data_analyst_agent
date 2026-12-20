import Plotly from "plotly.js-dist-min";
import createPlotlyComponent from "react-plotly.js/factory";

const Plot = createPlotlyComponent(Plotly);

export default function ChartView({ chart }) {
  if (!chart) return null;
  return (
    <Plot
      data={chart.data}
      layout={{ ...chart.layout, autosize: true }}
      useResizeHandler
      style={{ width: "100%", height: "380px" }}
      config={{ displaylogo: false, responsive: true }}
    />
  );
}