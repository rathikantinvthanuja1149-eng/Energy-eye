import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  PowerOff,
  Zap,
} from 'lucide-react';
import { Classroom, WastageIncident } from '../types';

interface WastagePageProps {
  incidents: WastageIncident[];
  classrooms: Classroom[];
  tariffPerKwh: number;
  onPowerOffRoom: (classroomId: string) => void;
  onSimulateWastage: () => void;
}

export const WastagePage: React.FC<WastagePageProps> = ({
  incidents,
  classrooms,
  tariffPerKwh,
  onPowerOffRoom,
  onSimulateWastage,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'resolved'>('all');

  const activeIncidents = incidents.filter((i) => i.status === 'active');
  const filteredIncidents = incidents.filter((i) =>
    statusFilter === 'all' ? true : i.status === statusFilter
  );

  const totalActiveLoadKw = Number(
    activeIncidents.reduce((sum, i) => sum + i.detectedLoadKw, 0).toFixed(2)
  );
  const totalEstimatedWastedKwh = Number(
    activeIncidents.reduce((sum, i) => sum + i.estimatedWastedKwh, 0).toFixed(2)
  );

  return (
    <div className="space-y-6">
      {/* Clear Prototype & Detection Methodology Notice */}
      <div className="rounded-xl bg-navy-900 text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-electric-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-sm sm:text-base font-semibold text-white">
              Simulated Schedule & Occupancy Wastage Engine
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed">
              This prototype compares simulated classroom electricity draw against scheduled class hours, occupancy status, and power limits. No physical sensors are attached.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onSimulateWastage}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-electric-500 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
        >
          <Zap className="h-4 w-4" />
          <span>Simulate Wastage</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">
            Active Wastage Warnings
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`font-mono text-2xl font-bold tabular-nums ${
                activeIncidents.length > 0 ? 'text-amber-600' : 'text-emerald-600'
              }`}
            >
              {activeIncidents.length}
            </span>
            <span className="text-xs text-slate-500">
              {activeIncidents.length === 1 ? 'room flagged' : 'rooms flagged'}
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">
            Unnecessary Live Power Draw
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold text-navy-900 tabular-nums">
              {totalActiveLoadKw.toFixed(2)}
            </span>
            <span className="text-xs text-slate-500">kW currently wasted</span>
          </div>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">
            Estimated Avoidable Cost
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold text-navy-900 tabular-nums">
              ₹{Math.round(totalEstimatedWastedKwh * tariffPerKwh).toLocaleString('en-IN')}
            </span>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              ({totalEstimatedWastedKwh.toFixed(1)} kWh)
            </span>
          </div>
        </div>
      </div>

      {/* Incident List */}
      <section className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-navy-900">
              Detected Wastage Events
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Review unnecessary consumption and apply suggested corrective actions
            </p>
          </div>

          <div className="inline-flex items-center rounded-lg bg-slate-100 p-1 self-start sm:self-auto">
            {(['all', 'active', 'resolved'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === tab
                    ? 'bg-white text-navy-900 shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {filteredIncidents.length === 0 ? (
          <div className="p-10 text-center">
            <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto mb-2" />
            <p className="font-display text-base font-semibold text-navy-900">
              No {statusFilter === 'all' ? '' : statusFilter} wastage detections
            </p>
            <p className="mt-1 text-sm text-slate-500">
              All monitored classrooms are operating within their expected schedules. Click Simulate Wastage to test detection.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredIncidents.map((incident) => {
              const isActive = incident.status === 'active';
              const estCost = Math.round(incident.estimatedWastedKwh * tariffPerKwh);

              return (
                <div
                  key={incident.id}
                  className={`p-5 transition-colors ${
                    isActive ? 'bg-amber-50/35' : 'bg-white'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        {isActive ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
                            <AlertTriangle className="h-4 w-4 text-red-600 shrink-0" />
                            <span>Wastage Warning</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                            <span>Resolved</span>
                          </span>
                        )}
                        <span className="text-slate-300" aria-hidden="true">·</span>
                        <h4 className="font-display text-base font-bold text-navy-900">
                          {incident.classroomName}
                        </h4>
                        <span className="text-slate-300" aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-mono tabular-nums">
                          <Clock className="h-3.5 w-3.5" />
                          <span>Detected at {incident.timeDetected}</span>
                        </span>
                      </div>

                      <p className="text-sm text-slate-700">
                        {incident.reason}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
                        <div>
                          <span className="text-slate-500">Unnecessary Load: </span>
                          <span className="font-mono font-semibold text-navy-900 tabular-nums">
                            {incident.detectedLoadKw.toFixed(2)} kW ({incident.appliancesOn.join(', ')})
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500">Estimated Wasted Energy: </span>
                          <span className="font-mono font-semibold text-amber-700 tabular-nums">
                            {incident.estimatedWastedKwh.toFixed(2)} kWh (₹{estCost})
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500">Suggested Action: </span>
                          <span className="font-medium text-navy-900">
                            {incident.suggestedAction}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {isActive ? (
                        <button
                          type="button"
                          onClick={() => onPowerOffRoom(incident.classroomId)}
                          className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 transition-colors whitespace-nowrap shrink-0"
                        >
                          <PowerOff className="h-3.5 w-3.5 text-emerald-400" />
                          <span>Turn Off Appliances</span>
                        </button>
                      ) : (
                        <span className="text-xs font-medium text-slate-400 whitespace-nowrap">
                          Action Completed
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Schedule vs Occupancy Audit Table */}
      <section className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="font-display text-base font-semibold text-navy-900">
            Schedule & Occupancy Rule Check
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Live comparison of classroom schedule, occupancy flag, and current load
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-2.5 px-5">Classroom</th>
                <th className="py-2.5 px-4">Scheduled Hours</th>
                <th className="py-2.5 px-4">Occupancy</th>
                <th className="py-2.5 px-4 text-right">Live Load</th>
                <th className="py-2.5 px-4 text-right">Limit</th>
                <th className="py-2.5 px-5 text-right">Rule Assessment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {classrooms.map((room) => {
                const isUnoccupiedDraw =
                  !room.occupied &&
                  (room.lightsOn || room.fansOn || room.projectorOn) &&
                  room.currentKw > 0;
                const isOverLimit = room.currentKw > room.maxLimitKw;

                return (
                  <tr key={room.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-5 font-medium text-navy-900">{room.name}</td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 tabular-nums">
                      {room.scheduleStart} – {room.scheduleEnd}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <span className={room.occupied ? 'text-emerald-700 font-medium' : 'text-slate-500'}>
                        {room.occupied ? 'Occupied' : 'Unoccupied'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-navy-900">
                      {room.currentKw.toFixed(2)} kW
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-500">
                      {room.maxLimitKw.toFixed(1)} kW
                    </td>
                    <td className="py-3 px-5 text-right text-xs font-medium">
                      {isUnoccupiedDraw ? (
                        <span className="text-red-700">Wastage: Idle load in empty room</span>
                      ) : isOverLimit ? (
                        <span className="text-amber-700">Warning: Exceeded kW limit</span>
                      ) : (
                        <span className="text-emerald-700">Compliant</span>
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
