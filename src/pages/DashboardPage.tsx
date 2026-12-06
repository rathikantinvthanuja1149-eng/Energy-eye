import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCircle2,
  Gauge,
  IndianRupee,
  Pause,
  Play,
  Zap,
} from 'lucide-react';
import { ConsumptionAreaChart } from '../components/Charts';
import {
  ActivityItem,
  AppSettings,
  Classroom,
  PageId,
  TimeSeriesPoint,
  Timeframe,
} from '../types';

interface DashboardPageProps {
  metrics: {
    totalCurrentKw: number;
    totalDailyKwh: number;
    totalWeeklyKwh: number;
    totalMonthlyKwh: number;
    totalWastedTodayKwh: number;
    estimatedDailyCostInr: number;
    estimatedMonthlyCostInr: number;
    estimatedWastedCostInr: number;
    activeAlertsCount: number;
    activeWastageCount: number;
    efficiencyPct: number;
  };
  classrooms: Classroom[];
  activities: ActivityItem[];
  settings: AppSettings;
  isLiveSimRunning: boolean;
  onToggleLiveSim: () => void;
  getChartSeries: (tf: Timeframe) => TimeSeriesPoint[];
  onNavigate: (page: PageId) => void;
  onPowerOffRoom: (id: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  metrics,
  classrooms,
  activities,
  settings,
  isLiveSimRunning,
  onToggleLiveSim,
  getChartSeries,
  onNavigate,
  onPowerOffRoom,
}) => {
  const [timeframe, setTimeframe] = useState<Timeframe>('daily');
  const chartData = getChartSeries(timeframe);

  const displayTotalKwh =
    timeframe === 'daily'
      ? metrics.totalDailyKwh
      : timeframe === 'weekly'
      ? metrics.totalWeeklyKwh
      : metrics.totalMonthlyKwh;

  const displayCostInr =
    timeframe === 'daily'
      ? metrics.estimatedDailyCostInr
      : timeframe === 'weekly'
      ? Math.round(metrics.totalWeeklyKwh * settings.tariffPerKwh)
      : metrics.estimatedMonthlyCostInr;

  const timeframeLabel =
    timeframe === 'daily' ? 'Today' : timeframe === 'weekly' ? 'This Week' : 'This Month';

  return (
    <div className="space-y-6">
      {/* Top 6 KPI Metric Grid */}
      <section aria-label="Key electricity metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {/* Total Electricity Consumption */}
        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
            <span>Total Electricity Consumption · {timeframeLabel}</span>
            <Zap className="h-4 w-4 text-electric-500 shrink-0" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="font-mono text-2xl sm:text-3xl font-semibold text-navy-900 tabular-nums">
              {displayTotalKwh.toLocaleString('en-IN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
            </span>
            <span className="text-sm font-medium text-slate-500">kWh</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            Across {classrooms.length} monitored rooms at ₹{settings.tariffPerKwh.toFixed(2)}/kWh
          </p>
        </div>

        {/* Estimated Electricity Cost */}
        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
            <span>Estimated Electricity Cost · {timeframeLabel}</span>
            <IndianRupee className="h-4 w-4 text-navy-700 shrink-0" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="font-mono text-2xl sm:text-3xl font-semibold text-navy-900 tabular-nums">
              ₹{displayCostInr.toLocaleString('en-IN')}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            Monthly projection: ₹{metrics.estimatedMonthlyCostInr.toLocaleString('en-IN')}
          </p>
        </div>

        {/* Current Power Load */}
        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
            <span>Current Live Power Draw</span>
            <Activity className="h-4 w-4 text-electric-500 shrink-0" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="font-mono text-2xl sm:text-3xl font-semibold text-electric-500 tabular-nums">
              {metrics.totalCurrentKw.toFixed(2)}
            </span>
            <span className="text-sm font-medium text-slate-500">kW</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            {classrooms.filter((c) => c.currentKw > 0).length} of {classrooms.length} zones currently drawing power
          </p>
        </div>

        {/* Electricity Wastage Detected */}
        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
            <span>Electricity Wastage Detected · Today</span>
            <AlertTriangle
              className={`h-4 w-4 shrink-0 ${
                metrics.totalWastedTodayKwh > 0 ? 'text-amber-600' : 'text-emerald-600'
              }`}
            />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span
              className={`font-mono text-2xl sm:text-3xl font-semibold tabular-nums ${
                metrics.totalWastedTodayKwh > 0 ? 'text-amber-600' : 'text-emerald-600'
              }`}
            >
              {metrics.totalWastedTodayKwh.toFixed(1)}
            </span>
            <span className="text-sm font-medium text-slate-500">kWh</span>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              (₹{metrics.estimatedWastedCostInr})
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              {metrics.activeWastageCount} active wastage issue{metrics.activeWastageCount === 1 ? '' : 's'}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('wastage')}
              className="font-medium text-electric-500 hover:underline whitespace-nowrap"
            >
              Inspect
            </button>
          </div>
        </div>

        {/* Active Alerts */}
        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
            <span>Active Alerts</span>
            <Bell
              className={`h-4 w-4 shrink-0 ${
                metrics.activeAlertsCount > 0 ? 'text-red-600' : 'text-emerald-600'
              }`}
            />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span
              className={`font-mono text-2xl sm:text-3xl font-semibold tabular-nums ${
                metrics.activeAlertsCount > 0 ? 'text-red-600' : 'text-emerald-600'
              }`}
            >
              {metrics.activeAlertsCount}
            </span>
            <span className="text-sm font-medium text-slate-500">
              {metrics.activeAlertsCount === 1 ? 'unresolved alert' : 'unresolved alerts'}
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              {metrics.activeAlertsCount > 0 ? 'Attention needed' : 'All clear'}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('alerts')}
              className="font-medium text-electric-500 hover:underline whitespace-nowrap"
            >
              Manage Alerts
            </button>
          </div>
        </div>

        {/* Overall Energy Efficiency */}
        <div className="rounded-xl bg-navy-900 border border-navy-800 p-5 text-white">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-300">
            <span>Overall Energy Efficiency</span>
            <Gauge className="h-4 w-4 text-emerald-400 shrink-0" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="font-mono text-2xl sm:text-3xl font-semibold text-emerald-400 tabular-nums">
              {metrics.efficiencyPct.toFixed(1)}%
            </span>
            <span className="text-xs text-slate-300">
              {metrics.efficiencyPct >= 92
                ? 'Optimal'
                : metrics.efficiencyPct >= 82
                ? 'Moderate'
                : 'Needs Action'}
            </span>
          </div>
          <div className="mt-3 h-2 w-full rounded-full bg-navy-800 overflow-hidden">
            <div
              className="h-full bg-emerald-400 transition-all duration-300"
              style={{ width: `${metrics.efficiencyPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Main Chart + Recent Activities Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Energy Consumption Graph */}
        <section className="xl:col-span-2 rounded-xl bg-white border border-slate-200 p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-base sm:text-lg font-semibold text-navy-900">
                Energy Consumption Trend
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Actual electricity consumed vs. expected schedule baseline (kWh)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Live simulation toggle */}
              <button
                type="button"
                onClick={onToggleLiveSim}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-navy-900 transition-colors whitespace-nowrap shrink-0"
              >
                {isLiveSimRunning ? (
                  <>
                    <Pause className="h-3.5 w-3.5 text-electric-500" />
                    <span>Pause Updates</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Resume Updates</span>
                  </>
                )}
              </button>

              {/* Timeframe Segmented Control */}
              <div className="inline-flex items-center rounded-lg bg-slate-100 p-1">
                {(['daily', 'weekly', 'monthly'] as Timeframe[]).map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTimeframe(tf)}
                    className={`px-3 py-1 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 ${
                      timeframe === tf
                        ? 'bg-white text-navy-900 shadow-xs'
                        : 'text-slate-600 hover:text-navy-900'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <ConsumptionAreaChart
            data={chartData}
            tariffPerKwh={settings.tariffPerKwh}
          />

          {/* Legend */}
          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-5 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <span className="inline-block h-0.5 w-4 bg-electric-500" />
              <span>Actual Consumption (kWh)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-emerald-500" />
              <span>Expected Baseline (kWh)</span>
            </div>
            <span className="text-slate-400 ml-auto">
              Hover chart points for ₹ cost breakdown
            </span>
          </div>
        </section>

        {/* Recent Activities */}
        <section className="rounded-xl bg-white border border-slate-200 p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-base sm:text-lg font-semibold text-navy-900">
              Recent Activities
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('alerts')}
              className="text-xs font-medium text-electric-500 hover:underline whitespace-nowrap"
            >
              View Alerts
            </button>
          </div>

          <div className="flex-1 divide-y divide-slate-100 overflow-y-auto max-h-[340px] pr-1">
            {activities.slice(0, 7).map((act) => {
              const Icon =
                act.type === 'wastage'
                  ? AlertTriangle
                  : act.type === 'resolved'
                  ? CheckCircle2
                  : Zap;
              const iconColor =
                act.type === 'wastage'
                  ? 'text-amber-600'
                  : act.type === 'resolved'
                  ? 'text-emerald-600'
                  : 'text-electric-500';

              return (
                <div key={act.id} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                  <Icon className={`h-4 w-4 shrink-0 mt-0.5 ${iconColor}`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-navy-900 leading-snug">
                      {act.message}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-slate-600">{act.classroomName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{act.timestamp}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Live Classroom Snapshot Table */}
      <section className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-navy-900">
              Live Zone Power Summary
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Real-time simulated load and occupancy status across classrooms
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('classrooms')}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-electric-500 hover:text-blue-700 whitespace-nowrap shrink-0"
          >
            <span>Open Classroom Monitor</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-2.5 px-5">Room</th>
                <th className="py-2.5 px-4">Occupancy</th>
                <th className="py-2.5 px-4">Active Appliances</th>
                <th className="py-2.5 px-4 text-right">Current Load</th>
                <th className="py-2.5 px-4 text-right">Today</th>
                <th className="py-2.5 px-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {classrooms.map((room) => {
                const activeDevices = [
                  room.lightsOn ? 'Lights' : null,
                  room.fansOn ? 'Fans' : null,
                  room.projectorOn ? 'Projector' : null,
                ].filter(Boolean);

                const isWasting =
                  (!room.occupied && activeDevices.length > 0 && room.currentKw > 0) ||
                  room.currentKw > room.maxLimitKw;

                return (
                  <tr key={room.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-5">
                      <div className="font-medium text-navy-900">{room.name}</div>
                      <div className="text-xs text-slate-500">
                        {room.block} · {room.floor}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs font-medium">
                      <span className={room.occupied ? 'text-emerald-700' : 'text-slate-500'}>
                        {room.occupied ? 'Occupied' : 'Unoccupied'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {activeDevices.length > 0 ? activeDevices.join(', ') : 'All OFF'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-navy-900">
                      {room.currentKw.toFixed(2)} kW
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                      {room.dailyKwh.toFixed(1)} kWh
                    </td>
                    <td className="py-3 px-5 text-right">
                      {isWasting ? (
                        <button
                          type="button"
                          onClick={() => onPowerOffRoom(room.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-900 whitespace-nowrap"
                          title="Click to power off unnecessary appliances"
                        >
                          <AlertTriangle className="h-3.5 w-3.5" />
                          <span>Wastage · Turn Off</span>
                        </button>
                      ) : (
                        <span className="text-xs font-medium text-emerald-700">
                          Normal
                        </span>
                      )}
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
