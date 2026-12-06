import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Fan,
  Lightbulb,
  Power,
  Projector,
  Search,
  Users,
} from 'lucide-react';
import { Classroom } from '../types';

interface ClassroomsPageProps {
  classrooms: Classroom[];
  tariffPerKwh: number;
  onToggleAppliance: (id: string, appliance: 'lightsOn' | 'fansOn' | 'projectorOn') => void;
  onToggleOccupancy: (id: string) => void;
  onPowerOffRoom: (id: string) => void;
}

type RoomFilter = 'all' | 'occupied' | 'unoccupied' | 'wastage';

export const ClassroomsPage: React.FC<ClassroomsPageProps> = ({
  classrooms,
  tariffPerKwh,
  onToggleAppliance,
  onToggleOccupancy,
  onPowerOffRoom,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<RoomFilter>('all');

  const filteredRooms = useMemo(() => {
    return classrooms.filter((room) => {
      const matchesSearch =
        room.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        room.block.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      const hasActiveLoad = room.lightsOn || room.fansOn || room.projectorOn || room.currentKw > 0;
      const isWasting = (!room.occupied && hasActiveLoad) || room.currentKw > room.maxLimitKw;

      if (filter === 'occupied') return room.occupied;
      if (filter === 'unoccupied') return !room.occupied;
      if (filter === 'wastage') return isWasting;
      return true;
    });
  }, [classrooms, filter, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Toolbar: Search & Segmented Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search classroom or block..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-2 text-sm text-navy-900 placeholder:text-slate-400 focus:bg-white focus:border-electric-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          {(
            [
              { id: 'all', label: 'All Rooms' },
              { id: 'occupied', label: 'Occupied' },
              { id: 'unoccupied', label: 'Unoccupied' },
              { id: 'wastage', label: 'Wastage Detected' },
            ] as { id: RoomFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filter === tab.id
                  ? 'bg-white text-navy-900 shadow-xs'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Classroom Grid */}
      {filteredRooms.length === 0 ? (
        <div className="rounded-xl bg-white border border-slate-200 p-12 text-center">
          <p className="font-display text-base font-semibold text-navy-900">
            No classrooms match your current filter
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Clear your search query or select All Rooms to view every monitored space.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setFilter('all');
            }}
            className="mt-4 rounded-lg bg-electric-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            Show All Classrooms
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredRooms.map((room) => {
            const hasAppliancesOn = room.lightsOn || room.fansOn || room.projectorOn;
            const isUnoccupiedWastage = !room.occupied && hasAppliancesOn && room.currentKw > 0;
            const isOverLimit = room.currentKw > room.maxLimitKw;
            const hasWarning = isUnoccupiedWastage || isOverLimit;
            const loadPct = Math.min(100, (room.currentKw / room.maxLimitKw) * 100);

            return (
              <article
                key={room.id}
                className={`rounded-xl bg-white border p-5 flex flex-col justify-between transition-colors ${
                  hasWarning ? 'border-amber-300' : 'border-slate-200'
                }`}
              >
                <div>
                  {/* Room Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-display text-base font-bold text-navy-900 truncate">
                        {room.name}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {room.block} · {room.floor} · {room.capacity} seats
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleOccupancy(room.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        room.occupied
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                      title="Click to toggle simulated occupancy"
                    >
                      <Users className="h-3.5 w-3.5" />
                      <span>{room.occupied ? 'Occupied' : 'Unoccupied'}</span>
                    </button>
                  </div>

                  {/* Warning strip if wastage detected */}
                  {hasWarning && (
                    <div className="mt-3.5 flex items-center justify-between gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                      <span className="flex items-center gap-2 font-medium">
                        <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                        <span>
                          {isOverLimit
                            ? 'Exceeded power limit'
                            : 'Power ON while unoccupied'}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => onPowerOffRoom(room.id)}
                        className="font-semibold text-amber-900 underline hover:text-navy-900 whitespace-nowrap shrink-0"
                      >
                        Turn Off All
                      </button>
                    </div>
                  )}

                  {/* Power Load Readout */}
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <div className="text-xs text-slate-500">Current Consumption</div>
                        <div className="mt-0.5 flex items-baseline gap-1.5">
                          <span
                            className={`font-mono text-2xl font-bold tabular-nums ${
                              hasWarning
                                ? 'text-amber-600'
                                : room.currentKw > 0
                                ? 'text-electric-500'
                                : 'text-slate-400'
                            }`}
                          >
                            {room.currentKw.toFixed(2)}
                          </span>
                          <span className="text-xs font-medium text-slate-500">kW</span>
                        </div>
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <div className="text-xs text-slate-500">Today · Cost</div>
                        <div className="mt-0.5 text-sm font-semibold text-navy-900">
                          {room.dailyKwh.toFixed(1)} kWh · ₹
                          {Math.round(room.dailyKwh * tariffPerKwh)}
                        </div>
                      </div>
                    </div>

                    {/* Load vs Limit bar */}
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                        <span>Load vs. {room.maxLimitKw.toFixed(1)} kW limit</span>
                        <span className="font-mono tabular-nums">{Math.round(loadPct)}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            isOverLimit
                              ? 'bg-red-600'
                              : hasWarning
                              ? 'bg-amber-500'
                              : 'bg-electric-500'
                          }`}
                          style={{ width: `${loadPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Appliance Status Controls */}
                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                    <div className="text-xs font-medium text-slate-500 mb-2">
                      Simulated Appliance Controls
                    </div>

                    {(
                      [
                        {
                          key: 'lightsOn',
                          label: 'Lights',
                          icon: Lightbulb,
                          active: room.lightsOn,
                        },
                        {
                          key: 'fansOn',
                          label: 'Fans',
                          icon: Fan,
                          active: room.fansOn,
                        },
                        {
                          key: 'projectorOn',
                          label: 'Projector',
                          icon: Projector,
                          active: room.projectorOn,
                        },
                      ] as const
                    ).map((item) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.key}
                          className="flex items-center justify-between rounded-lg bg-slate-50/80 px-3 py-2"
                        >
                          <span className="flex items-center gap-2.5 text-sm font-medium text-navy-900">
                            <Icon
                              className={`h-4 w-4 ${
                                item.active ? 'text-electric-500' : 'text-slate-400'
                              }`}
                            />
                            <span>{item.label}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => onToggleAppliance(room.id, item.key)}
                            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                              item.active
                                ? 'bg-navy-900 text-white hover:bg-navy-800'
                                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            <Power className="h-3 w-3" />
                            <span>{item.active ? 'ON' : 'OFF'}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Card Footer: Schedule & Last Updated */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1.5 font-mono tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    <span>
                      {room.scheduleStart} – {room.scheduleEnd}
                    </span>
                  </span>
                  <span>Updated: {room.lastUpdated}</span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
