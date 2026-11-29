
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

// Illustrative data until historical customer data is connected.
const trendData = [
  { month: "Jan", retained: 580, churned: 380, newCustomers: 110 },
  { month: "Feb", retained: 610, churned: 360, newCustomers: 135 },
  { month: "Mar", retained: 590, churned: 390, newCustomers: 120 },
  { month: "Apr", retained: 640, churned: 350, newCustomers: 155 },
  { month: "May", retained: 670, churned: 330, newCustomers: 175 },
  { month: "Jun", retained: 689, churned: 511, newCustomers: 160 },
];

function CustomerTrends() {
  return (
    <section className="customer-trends-section">
      <div className="customer-trends-header">
        <div>
          <h2>Customer Trends</h2>
          <p>Explore customer retention, churn, and growth over time.</p>
        </div>
        <span className="trends-label">Demo Data</span>
      </div>

      <div className="customer-trends-chart">
        <ResponsiveContainer width="100%" height={340}>
          <LineChart
            data={trendData}
            margin={{ top: 20, right: 25, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="4 4" stroke="#e9e5f5" />

            <XAxis dataKey="month" stroke="#7b7891" />
            <YAxis stroke="#7b7891" />

            <Tooltip />
            <Legend />

            <Line
              type="monotone"
              dataKey="retained"
              name="Retained Customers"
              stroke="#8b5cf6"
              strokeWidth={4}
              dot={{ r: 5 }}
              activeDot={{ r: 8 }}
              animationDuration={1800}
            />

            <Line
              type="monotone"
              dataKey="churned"
              name="Churned Customers"
              stroke="#f472b6"
              strokeWidth={4}
              dot={{ r: 5 }}
              activeDot={{ r: 8 }}
              animationDuration={2200}
            />

            <Line
              type="monotone"
              dataKey="newCustomers"
              name="New Customers"
              stroke="#2dd4bf"
              strokeWidth={4}
              dot={{ r: 5 }}
              activeDot={{ r: 8 }}
              animationDuration={2600}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="trends-disclaimer">
        Illustrative monthly values for design demonstration only.
        These are not measured customer trends or forecasts.
      </p>
    </section>
  );
}

export default CustomerTrends;
