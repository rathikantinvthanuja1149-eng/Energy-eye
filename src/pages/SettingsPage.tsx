import React, { useEffect, useState } from 'react';
import { Check, Save } from 'lucide-react';
import { AppSettings, Classroom } from '../types';

interface SettingsPageProps {
  settings: AppSettings;
  classrooms: Classroom[];
  onSaveSettings: (next: AppSettings) => void;
  onUpdateClassroomConfig: (
    id: string,
    patch: Partial<Pick<Classroom, 'scheduleStart' | 'scheduleEnd' | 'maxLimitKw'>>
  ) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  classrooms,
  onSaveSettings,
  onUpdateClassroomConfig,
}) => {
  const [draft, setDraft] = useState<AppSettings>(settings);
  const [savedJustNow, setSavedJustNow] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(draft);
    setSavedJustNow(true);
    window.setTimeout(() => setSavedJustNow(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* College Working Hours & Tariff */}
        <section className="rounded-xl bg-white border border-slate-200 p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-navy-900">
              College Working Hours & Tariff
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Used by the wastage detector to flag after-hours consumption and calculate ₹ costs
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Building / Campus Name
              </label>
              <input
                type="text"
                value={draft.buildingName}
                onChange={(e) => setDraft({ ...draft, buildingName: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-navy-900 focus:border-electric-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Opening Time
              </label>
              <input
                type="time"
                value={draft.workingHoursStart}
                onChange={(e) => setDraft({ ...draft, workingHoursStart: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono text-navy-900 focus:border-electric-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Closing Time
              </label>
              <input
                type="time"
                value={draft.workingHoursEnd}
                onChange={(e) => setDraft({ ...draft, workingHoursEnd: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono text-navy-900 focus:border-electric-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Working Days
              </label>
              <select
                value={draft.workingDays}
                onChange={(e) => setDraft({ ...draft, workingDays: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-navy-900 focus:border-electric-500 focus:outline-none"
              >
                <option value="Monday – Friday">Monday – Friday</option>
                <option value="Monday – Saturday">Monday – Saturday</option>
                <option value="All Days (7 Days)">All Days (7 Days)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Electricity Tariff (₹ per kWh)
              </label>
              <input
                type="number"
                step="0.25"
                min="1"
                max="30"
                value={draft.tariffPerKwh}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    tariffPerKwh: Math.max(1, Number(e.target.value) || 8.5),
                  })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono text-navy-900 focus:border-electric-500 focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Notification Preferences */}
        <section className="rounded-xl bg-white border border-slate-200 p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-navy-900">
              In-App Notification Preferences
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Alerts appear inside this web application prototype (no external SMS or phone push services are connected)
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {(
              [
                {
                  key: 'unoccupiedDetection',
                  title: 'Unoccupied Classroom Consumption',
                  desc: 'Generate an alert when lights, fans, or projectors run in an unoccupied room.',
                },
                {
                  key: 'afterHoursAlert',
                  title: 'After College Hours Usage',
                  desc: 'Flag electricity consumption detected outside configured college working hours.',
                },
                {
                  key: 'limitExceededAlert',
                  title: 'Power Limit Threshold Warnings',
                  desc: 'Notify when any room exceeds its maximum expected kW load limit.',
                },
                {
                  key: 'inAppBanner',
                  title: 'Popup Toast Notifications',
                  desc: 'Display live alert banners in the bottom-right corner during wastage events.',
                },
              ] as const
            ).map((item) => {
              const checked = draft.notifications[item.key];
              return (
                <div
                  key={item.key}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-sm font-medium text-navy-900">{item.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        notifications: {
                          ...draft.notifications,
                          [item.key]: !checked,
                        },
                      })
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-500 ${
                      checked ? 'bg-electric-500' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                        checked ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-electric-500 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
            >
              {savedJustNow ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>Save Preferences</span>
                </>
              )}
            </button>
          </div>
        </section>
      </form>

      {/* Classroom Schedules & Power Limits */}
      <section className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200">
          <h2 className="font-display text-base font-semibold text-navy-900">
            Classroom Schedules & Consumption Limits
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Changes apply immediately to simulated wastage checks
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-2.5 px-5">Classroom</th>
                <th className="py-2.5 px-4">Schedule Start</th>
                <th className="py-2.5 px-4">Schedule End</th>
                <th className="py-2.5 px-5 text-right">Max Load Limit (kW)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {classrooms.map((room) => (
                <tr key={room.id} className="hover:bg-slate-50/60">
                  <td className="py-3 px-5">
                    <div className="font-medium text-navy-900">{room.name}</div>
                    <div className="text-xs text-slate-500">{room.block}</div>
                  </td>
                  <td className="py-3 px-4">
                    <input
                      type="time"
                      value={room.scheduleStart}
                      onChange={(e) =>
                        onUpdateClassroomConfig(room.id, { scheduleStart: e.target.value })
                      }
                      className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-mono text-navy-900 focus:border-electric-500 focus:outline-none"
                    />
                  </td>
                  <td className="py-3 px-4">
                    <input
                      type="time"
                      value={room.scheduleEnd}
                      onChange={(e) =>
                        onUpdateClassroomConfig(room.id, { scheduleEnd: e.target.value })
                      }
                      className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-mono text-navy-900 focus:border-electric-500 focus:outline-none"
                    />
                  </td>
                  <td className="py-3 px-5 text-right">
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      max="25"
                      value={room.maxLimitKw}
                      onChange={(e) =>
                        onUpdateClassroomConfig(room.id, {
                          maxLimitKw: Math.max(0.5, Number(e.target.value) || 1),
                        })
                      }
                      className="w-24 rounded-md border border-slate-200 px-2.5 py-1 text-right text-xs font-mono text-navy-900 focus:border-electric-500 focus:outline-none"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
