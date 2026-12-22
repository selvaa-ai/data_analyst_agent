import Plotly from "plotly.js-dist-min";
import createPlotlyComponent from "react-plotly.js/factory";

const Plot = createPlotlyComponent(Plotly);

export default function ChartView({ chart }) {
  if (!chart) return null;
  return (
    <div className="chart-card">
      <Plot
        data={chart.data}
        layout={{
          ...chart.layout,
          autosize: true,
          paper_bgcolor: "rgba(0,0,0,0)",
          font: { family: "Inter, system-ui, sans-serif" },
        }}
        useResizeHandler
        style={{ width: "100%", height: "380px" }}
        config={{ displaylogo: false, responsive: true }}
      />
    </div>
  );
}