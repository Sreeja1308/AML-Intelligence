import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

export default function RiskChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={350}>
  <BarChart data={data}>
    
    <CartesianGrid 
      strokeDasharray="3 3" 
      stroke="rgba(255,255,255,0.2)" 
    />

    <XAxis
  dataKey="user_id"
  stroke="#ffffff"
  tick={{ fill: "#ffffff" }}
  label={{ 
    value: "User ID", 
    position: "insideBottom", 
    offset: -5, 
    fill: "#ffffff" 
  }}
/>

<YAxis
  stroke="#ffffff"
  tick={{ fill: "#ffffff" }}
  label={{ 
    value: "Risk Score", 
    angle: -90, 
    position: "insideLeft", 
    fill: "#ffffff" 
  }}
/>

    <Tooltip 
      contentStyle={{
        backgroundColor: "#1e1e2f",
        border: "none",
        borderRadius: "10px",
        color: "white"
      }}
    />

    <Bar 
      dataKey="risk_score" 
      fill="#00f5a0" 
      radius={[10, 10, 0, 0]} 
    />

  </BarChart>
</ResponsiveContainer>
  );
}