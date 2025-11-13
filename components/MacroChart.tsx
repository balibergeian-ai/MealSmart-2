
import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { type Macronutrients } from '../types';

interface MacroChartProps {
  data: Macronutrients;
}

const RADIAN = Math.PI / 180;

const renderCustomizedLabel = <T extends { cx: number, cy: number, midAngle: number, innerRadius: number, outerRadius: number, percent: number }>({ cx, cy, midAngle, innerRadius, outerRadius, percent }: T): React.ReactElement => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  if (percent < 0.05) return <></>;

  return (
    <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" className="font-bold text-xs">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};


export const MacroChart: React.FC<MacroChartProps> = ({ data }) => {
  const chartData = [
    { name: 'Protein', value: data.protein, color: '#0ea5e9' }, // sky-500
    { name: 'Carbs', value: data.carbs, color: '#f97316' },   // orange-500
    { name: 'Fat', value: data.fat, color: '#ef4444' },      // red-500
  ];
  
  const totalMacros = data.protein + data.carbs + data.fat;
  if(totalMacros === 0) return <div className="text-center text-gray-500">Not enough data for chart.</div>;


  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={renderCustomizedLabel}
          outerRadius="80%"
          fill="#8884d8"
          dataKey="value"
          stroke="none"
        >
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
            formatter={(value: number, name: string) => [`${value.toFixed(1)}g`, name]}
            contentStyle={{
                backgroundColor: 'rgba(31, 41, 55, 0.8)', // bg-gray-800 with opacity
                border: '1px solid #4b5563', // border-gray-600
                borderRadius: '0.5rem', // rounded-lg
                color: '#f9fafb' // text-gray-50
            }}
            cursor={{ fill: 'rgba(255, 255, 255, 0.1)' }}
        />
        <Legend
          iconType="circle"
          formatter={(value, entry) => <span className="text-gray-700 dark:text-gray-300 ml-2">{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
};
