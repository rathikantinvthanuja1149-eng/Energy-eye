import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Check,
  CheckCheck,
  Info,
  RotateCcw,
  Search,
} from 'lucide-react';
import { AlertCategory, AlertItem, AlertSeverity } from '../types';

interface AlertsPageProps {
  alerts: AlertItem[];
  tariffPerKwh: number;
  onResolveAlert: (id: string) => void;
  onReopenAlert: (id: string) => void;
  onResolveAll: () => void;
}

const CATEGORY_LABELS: Record<AlertCategory, string> = {
  after_hours: 'After College Hours',
  unoccupied_load: 'Unoccupied Classroom',
  unusual_consumption: 'Unusual Consumption',
  limit_exceeded: 'Limit Exceeded',
};

export const AlertsPage: React.FC<AlertsPageProps> = ({
  alerts,
  tariffPerKwh,
  onResolveAlert,
  onReopenAlert,
  onResolveAll,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'resolved'>('all');
  const [severityFilter, setSeverityFilter] = useState<'all' | AlertSeverity>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const activeCount = useMemo(
    () => alerts.filter((a) => !a.resolved).length,
    [alerts]
  );

  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      if (statusFilter === 'active' && alert.resolved) return false;
      if (statusFilter === 'resolved' && !alert.resolved) return false;
      if (severityFilter !== 'all' && alert.severity !== severityFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          alert.title.toLowerCase().includes(q) ||
          alert.description.toLowerCase().includes(q) ||
          alert.classroomName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [alerts, searchQuery, severityFilter, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Filter & Action Toolbar */}
      <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search alerts by classroom or issue..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-2 text-sm text-navy-900 placeholder:text-slate-400 focus:bg-white focus:border-electric-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'all', label: `All (${alerts.length})` },
                  { id: 'active', label: `Active (${activeCount})` },
                  { id: 'resolved', label: `Resolved (${alerts.length - activeCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    statusFilter === tab.id
                      ? 'bg-white text-navy-900 shadow-xs'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as 'all' | AlertSeverity)}
              aria-label="Filter by alert severity"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-navy-900 focus:border-electric-500 focus:outline-none"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical Only</option>
              <option value="warning">Warning Only</option>
              <option value="info">Info Only</option>
            </select>

            {activeCount > 0 && (
              <button
                type="button"
                onClick={onResolveAll}
                className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800 transition-colors whitespace-nowrap shrink-0"
              >
                <CheckCheck className="h-4 w-4 text-emerald-400" />
                <span>Mark All Resolved</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Alerts List */}
      <section className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        {filteredAlerts.length === 0 ? (
          <div className="p-12 text-center">
            <Bell className="h-8 w-8 text-slate-300 mx-auto mb-2" />
            <p className="font-display text-base font-semibold text-navy-900">
              No notifications match this view
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Adjust your filter or use Simulate Wastage to generate a sample alert.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredAlerts.map((alert) => {
              const Icon =
                alert.severity === 'critical' || alert.severity === 'warning'
                  ? AlertTriangle
                  : Info;

              const iconColor = alert.resolved
                ? 'text-slate-400'
                : alert.severity === 'critical'
                ? 'text-red-600'
                : alert.severity === 'warning'
                ? 'text-amber-600'
                : 'text-electric-500';

              const severityLabel =
                alert.severity === 'critical'
                  ? 'Critical'
                  : alert.severity === 'warning'
                  ? 'Warning'
                  : 'Notice';

              const severityTextClass = alert.resolved
                ? 'text-slate-500'
                : alert.severity === 'critical'
                ? 'text-red-700 font-semibold'
                : alert.severity === 'warning'
                ? 'text-amber-700 font-semibold'
                : 'text-electric-500 font-semibold';

              return (
                <article
                  key={alert.id}
                  className={`p-5 transition-colors ${
                    alert.resolved ? 'bg-slate-50/40' : 'bg-white'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${iconColor}`} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs mb-1">
                          <span className={severityTextClass}>{severityLabel}</span>
                          <span className="text-slate-300" aria-hidden="true">·</span>
                          <span className="font-medium text-navy-900">
                            {alert.classroomName}
                          </span>
                          <span className="text-slate-300" aria-hidden="true">·</span>
                          <span className="text-slate-500">
                            {CATEGORY_LABELS[alert.category]}
                          </span>
                          <span className="text-slate-300" aria-hidden="true">·</span>
                          <span className="font-mono text-slate-500 tabular-nums">
                            {alert.timestamp}
                          </span>
                        </div>

                        <h2
                          className={`font-display text-sm sm:text-base font-semibold ${
                            alert.resolved ? 'text-slate-500 line-through' : 'text-navy-900'
                          }`}
                        >
                          {alert.title}
                        </h2>
                        <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                          {alert.description}
                        </p>
                        <div className="mt-2 text-xs text-slate-500 font-mono tabular-nums">
                          Estimated impact: {alert.estimatedImpactKwh.toFixed(1)} kWh (₹
                          {Math.round(alert.estimatedImpactKwh * tariffPerKwh)})
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 sm:pl-4">
                      {!alert.resolved ? (
                        <button
                          type="button"
                          onClick={() => onResolveAlert(alert.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Mark as Resolved</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onReopenAlert(alert.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Resolved · Reopen</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
