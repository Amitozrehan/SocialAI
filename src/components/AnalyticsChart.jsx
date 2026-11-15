import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

export const AnalyticsChart = ({ monthlyData, toneData, platformData }) => {
  const textColor = '#7A6E65';
  const gridColor = 'rgba(114, 56, 61, 0.15)';
  const tooltipBg = '#FFFFFF';
  const tooltipBorder = 'rgba(114, 56, 61, 0.25)';

  const customToneColors = ['#72383D', '#D1C7BD', '#AC9C8D', '#D1C7BD', '#322D29'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
      
      {/* Bar Chart - Monthly Trends */}
      <div className="lg:col-span-2 p-6 rounded-[18px] bg-white border border-[#72383D]/15 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-serif font-bold text-[#322D29]">Content Generation Volume</h3>
            <p className="text-xs text-[#7A6E65] font-sans">Monthly breakdown across top social channels</p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#D1C7BD]/50 text-[#322D29]">
            2026 YTD
          </span>
        </div>

        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="month" stroke={textColor} fontSize={12} tickLine={false} />
              <YAxis stroke={textColor} fontSize={12} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: tooltipBg,
                  borderColor: tooltipBorder,
                  borderRadius: '14px',
                  color: '#322D29',
                  fontSize: '12px',
                  boxShadow: '0 10px 25px -5px rgba(114, 56, 61,0.18)'
                }}
              />
              <Bar dataKey="instagram" fill="#72383D" name="Instagram" radius={[6, 6, 0, 0]} />
              <Bar dataKey="facebook" fill="#AC9C8D" name="Facebook" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pie Chart - Tone Distribution */}
      <div className="p-6 rounded-[18px] bg-white border border-[#72383D]/15 shadow-sm flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-serif font-bold text-[#322D29] mb-1">Tone Share</h3>
          <p className="text-xs text-[#7A6E65] font-sans mb-4">Distribution of selected AI tones</p>
        </div>

        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={toneData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={85}
                paddingAngle={4}
                dataKey="value"
              >
                {toneData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={customToneColors[index % customToneColors.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: tooltipBg,
                  borderColor: tooltipBorder,
                  borderRadius: '14px',
                  color: '#322D29',
                  fontSize: '12px'
                }}
              />
              <Legend
                verticalAlign="bottom"
                height={36}
                formatter={(val) => <span style={{ color: textColor, fontSize: '11px', fontWeight: 600 }}>{val}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};
