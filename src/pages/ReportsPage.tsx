import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { ClassroomComparisonChart, ConsumptionAreaChart } from '../components/Charts';
import { AppSettings, Classroom, TimeSeriesPoint, Timeframe } from '../types';

interface ReportsPageProps {
  classrooms: Classroom[];
  settings: AppSettings;
  metrics: {
    totalDailyKwh: number;
    totalWeeklyKwh: number;
    totalMonthlyKwh: number;
    totalWastedTodayKwh: number;
    estimatedDailyCostInr: number;
    estimatedMonthlyCostInr: number;
    efficiencyPct: number;
  };
  getChartSeries: (tf: Timeframe) => TimeSeriesPoint[];
}

export const ReportsPage: React.FC<ReportsPageProps> = ({
  classrooms,
  settings,
  metrics,
  getChartSeries,
}) => {
  const [timeframe, setTimeframe] = useState<Timeframe>('weekly');
  const [sortBy, setSortBy] = useState<'dailyKwh' | 'weeklyKwh' | 'monthlyKwh' | 'wasted'>('monthlyKwh');

  const chartSeries = getChartSeries(timeframe);

  const weeklyCost = Math.round(metrics.totalWeeklyKwh * settings.tariffPerKwh);
  const estimatedMonthlyWastedKwh = Number((metrics.totalWastedTodayKwh * 22).toFixed(1));
  const estimatedMonthlyWastedInr = Math.round(estimatedMonthlyWastedKwh * settings.tariffPerKwh);

  const sortedClassrooms = useMemo(() => {
    return [...classrooms].sort((a, b) => {
      if (sortBy === 'wasted') return b.wastedKwhToday - a.wastedKwhToday;
      return b[sortBy] - a[sortBy];
    });
  }, [classrooms, sortBy]);

  const handleExportCsv = () => {
    const headers = [
      'Room',
      'Block',
      'Occupied',
      'Current Load (kW)',
      'Daily (kWh)',
      'Weekly (kWh)',
      'Monthly (kWh)',
      'Wasted Today (kWh)',
      'Estimated Monthly Cost (INR)',
    ];
    const rows = classrooms.map((r) => [
      r.name,
      r.block,
      r.occupied ? 'Yes' : 'No',
      r.currentKw.toFixed(2),
      r.dailyKwh.toFixed(1),
      r.weeklyKwh.toFixed(1),
      r.monthlyKwh.toFixed(1),
      r.wastedKwhToday.toFixed(1),
      Math.round(r.monthlyKwh * settings.tariffPerKwh).toString(),
    ]);

    const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `energy-eye-report-${timeframe}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top Report Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4">
        <div className="inline-flex items-center rounded-lg bg-slate-100 p-1 self-start sm:self-auto">
          {(['daily', 'weekly', 'monthly'] as Timeframe[]).map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => setTimeframe(tf)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 ${
                timeframe === tf
                  ? 'bg-white text-navy-900 shadow-xs'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              {tf} Report
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4 text-electric-500" />
          <span>Download CSV Report</span>
        </button>
      </div>

      {/* Summary Statistics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Daily Consumption</div>
          <div className="mt-2 font-mono text-2xl font-bold text-navy-900 tabular-nums">
            {metrics.totalDailyKwh.toFixed(1)} kWh
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            Est. ₹{metrics.estimatedDailyCostInr.toLocaleString('en-IN')} / day
          </div>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Weekly Consumption</div>
          <div className="mt-2 font-mono text-2xl font-bold text-navy-900 tabular-nums">
            {metrics.totalWeeklyKwh.toFixed(1)} kWh
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            Est. ₹{weeklyCost.toLocaleString('en-IN')} / week
          </div>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Monthly Consumption</div>
          <div className="mt-2 font-mono text-2xl font-bold text-electric-500 tabular-nums">
            {metrics.totalMonthlyKwh.toLocaleString('en-IN', { maximumFractionDigits: 1 })} kWh
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            Est. ₹{metrics.estimatedMonthlyCostInr.toLocaleString('en-IN')} / month
          </div>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Monthly Wastage Projection</div>
          <div className="mt-2 font-mono text-2xl font-bold text-amber-600 tabular-nums">
            {estimatedMonthlyWastedKwh.toFixed(1)} kWh
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            Potential savings: ₹{estimatedMonthlyWastedInr.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Time-series trend */}
        <section className="rounded-xl bg-white border border-slate-200 p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-navy-900 capitalize">
              {timeframe} Consumption & Baseline Analysis
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Hover data points to inspect kWh consumption, wastage, and estimated ₹ cost
            </p>
          </div>
          <ConsumptionAreaChart
            data={chartSeries}
            tariffPerKwh={settings.tariffPerKwh}
          />
        </section>

        {/* Classroom Comparison Bar Chart */}
        <section className="rounded-xl bg-white border border-slate-200 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-navy-900">
                Classroom Energy Comparison
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Useful consumption (blue) vs. estimated wastage (amber)
              </p>
            </div>
          </div>

          <ClassroomComparisonChart
            classrooms={sortedClassrooms}
            metric={
              timeframe === 'daily'
                ? 'dailyKwh'
                : timeframe === 'weekly'
                ? 'weeklyKwh'
                : 'monthlyKwh'
            }
          />
        </section>
      </div>

      {/* Detailed Classroom Analytics Table */}
      <section className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-navy-900">
              Classroom Breakdown Table
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Tariff calculation based on ₹{settings.tariffPerKwh.toFixed(2)} per kWh
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'dailyKwh' | 'weeklyKwh' | 'monthlyKwh' | 'wasted')
              }
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-navy-900 focus:border-electric-500 focus:outline-none"
            >
              <option value="monthlyKwh">Monthly kWh</option>
              <option value="weeklyKwh">Weekly kWh</option>
              <option value="dailyKwh">Daily kWh</option>
              <option value="wasted">Wastage Today</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-2.5 px-5">Classroom</th>
                <th className="py-2.5 px-4 text-right">Daily (kWh)</th>
                <th className="py-2.5 px-4 text-right">Weekly (kWh)</th>
                <th className="py-2.5 px-4 text-right">Monthly (kWh)</th>
                <th className="py-2.5 px-4 text-right">Wasted Today</th>
                <th className="py-2.5 px-4 text-right">Efficiency</th>
                <th className="py-2.5 px-5 text-right">Est. Monthly Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {sortedClassrooms.map((room) => {
                const eff =
                  room.dailyKwh > 0
                    ? Math.max(50, ((room.dailyKwh - room.wastedKwhToday) / room.dailyKwh) * 100)
                    : 100;
                const monthlyCost = Math.round(room.monthlyKwh * settings.tariffPerKwh);

                return (
                  <tr key={room.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-5">
                      <div className="font-medium text-navy-900">{room.name}</div>
                      <div className="text-xs text-slate-500">{room.roomType}</div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-navy-900">
                      {room.dailyKwh.toFixed(1)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                      {room.weeklyKwh.toFixed(1)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-navy-900">
                      {room.monthlyKwh.toFixed(1)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      <span className={room.wastedKwhToday > 0 ? 'text-amber-700 font-semibold' : 'text-slate-400'}>
                        {room.wastedKwhToday.toFixed(1)} kWh
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      <span className={eff >= 90 ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'}>
                        {eff.toFixed(1)}%
                      </span>
                    </td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums font-semibold text-navy-900">
                      ₹{monthlyCost.toLocaleString('en-IN')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
