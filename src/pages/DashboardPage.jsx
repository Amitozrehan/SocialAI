import React from 'react';
import { DashboardCard } from '../components/DashboardCard';
import { AnalyticsChart } from '../components/AnalyticsChart';
import { dashboardMetrics } from '../data/dummyData';
import { useContent } from '../context/ContentContext';
import { LayoutDashboard, Zap, Mail, Smile, Target, Clock, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const DashboardPage = () => {
  const { history } = useContent();
  const navigate = useNavigate();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#72383D]/15 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D1C7BD]/50 text-[#322D29] text-xs font-bold uppercase tracking-wider mb-2">
            <LayoutDashboard className="w-3.5 h-3.5 text-[#72383D]" />
            <span>Overview & Analytics</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#322D29] tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-[#7A6E65] mt-1 font-sans">
            Track your social media content creation performance, tone trends, and platform reach.
          </p>
        </div>

        <button
          onClick={() => navigate('/generator')}
          className="flex items-center gap-2 px-5 py-2.5 rounded-[18px] bg-[#72383D] hover:bg-[#5F2E32] text-white text-sm font-bold shadow-soft hover:shadow-soft-lg transition-all duration-300"
        >
          <Zap className="w-4 h-4 fill-current text-white" />
          <span>New Generation</span>
        </button>
      </div>

      {/* Analytics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard
          title="Total Generations"
          value={dashboardMetrics.totalGenerations.toLocaleString()}
          subtitle="+18% increase this month"
          icon={Zap}
          trend="+18%"
        />

        <DashboardCard
          title="Emails Sent"
          value={dashboardMetrics.emailsSent.toLocaleString()}
          subtitle="Direct n8n email dispatches"
          icon={Mail}
          trend="+12%"
        />

        <DashboardCard
          title="Most Used Tone"
          value={dashboardMetrics.mostUsedTone}
          subtitle="45% of total generations"
          icon={Smile}
        />

        <DashboardCard
          title="Most Used Audience"
          value={dashboardMetrics.mostUsedAudience}
          subtitle="High engagement category"
          icon={Target}
        />
      </div>

      {/* Charts Section */}
      <AnalyticsChart
        monthlyData={dashboardMetrics.monthlyGenerations}
        toneData={dashboardMetrics.toneDistribution}
        platformData={dashboardMetrics.platformDistribution}
      />

      {/* Recent Activity List */}
      <div className="p-6 rounded-[18px] bg-white border border-[#72383D]/15 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-serif font-bold text-[#322D29]">Recent Activity Feed</h3>
            <p className="text-xs text-[#7A6E65] font-sans">Latest AI content executions</p>
          </div>

          <button
            onClick={() => navigate('/history')}
            className="flex items-center gap-1 text-xs font-bold text-[#72383D] hover:text-[#5F2E32] hover:underline transition-colors"
          >
            <span>View Full History</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-3">
          {history.slice(0, 4).map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-[18px] bg-[#EFE9E1] border border-[#72383D]/15 gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-[12px] bg-[#D1C7BD]/50 text-[#72383D]">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#322D29]">{item.topic}</h4>
                  <p className="text-xs text-[#7A6E65]">
                    Tone: {item.tone} • Target: {item.audience}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 text-xs">
                <span className="flex items-center gap-1 font-mono text-[#7A6E65]">
                  <Clock className="w-3.5 h-3.5" />
                  {item.date}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#AC9C8D]/20 text-[#322D29] font-bold border border-[#AC9C8D]/30">
                  Completed
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
