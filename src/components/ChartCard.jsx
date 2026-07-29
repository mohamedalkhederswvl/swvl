// Auto-generated - ChartCard.jsx
import { ResponsiveContainer } from 'recharts';

function ChartCard({ title, children }) {
  return (
    <div className="surface-card p-5">
      <h3 className="mb-4 font-bold">{title}</h3>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer>
      </div>
    </div>
  );
}

export default ChartCard;
