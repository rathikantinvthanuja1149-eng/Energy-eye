import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BASE_DAILY_SERIES,
  BASE_MONTHLY_SERIES,
  BASE_WEEKLY_SERIES,
  INITIAL_ACTIVITIES,
  INITIAL_ALERTS,
  INITIAL_CLASSROOMS,
  INITIAL_SETTINGS,
  INITIAL_WASTAGE_INCIDENTS,
  calculateClassroomKw,
  formatCurrentTime,
  formatShortTime,
} from '../data/initialData';
import {
  ActivityItem,
  AlertItem,
  AppSettings,
  Classroom,
  PageId,
  TimeSeriesPoint,
  Timeframe,
  ToastNotification,
  WastageIncident,
} from '../types';

const STORAGE_KEY = 'power_guard_state_v1';

interface PersistedState {
  classrooms: Classroom[];
  wastageIncidents: WastageIncident[];
  alerts: AlertItem[];
  activities: ActivityItem[];
  settings: AppSettings;
  extraWastedToday: number;
  extraConsumedToday: number;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed && Array.isArray(parsed.classrooms) && parsed.settings) {
        return parsed;
      }
    }
  } catch {
    // Fallback to defaults if storage is unavailable
  }
  return {
    classrooms: INITIAL_CLASSROOMS,
    wastageIncidents: INITIAL_WASTAGE_INCIDENTS,
    alerts: INITIAL_ALERTS,
    activities: INITIAL_ACTIVITIES,
    settings: INITIAL_SETTINGS,
    extraWastedToday: 0,
    extraConsumedToday: 0,
  };
}

export function usePowerGuard() {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [isLiveSimRunning, setIsLiveSimRunning] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const pushToast = useCallback(
    (toast: Omit<ToastNotification, 'id'>, respectBannerSetting = true) => {
      if (respectBannerSetting && !state.settings.notifications.inAppBanner) {
        return;
      }
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [{ ...toast, id }, ...prev].slice(0, 4));
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 6500);
    },
    [state.settings.notifications.inAppBanner]
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Gentle dynamic simulation tick every 4 seconds for realistic live kW updates
  useEffect(() => {
    if (!isLiveSimRunning) return;
    const interval = window.setInterval(() => {
      setState((prev) => {
        const nowShort = formatShortTime();
        let addedKwh = 0;
        let addedWastedKwh = 0;

        const nextClassrooms = prev.classrooms.map((room) => {
          const base = calculateClassroomKw(room);
          if (base <= 0) {
            return { ...room, currentKw: 0 };
          }
          // Subtle realistic variance around calculated load
          const jitter = Number(((Math.random() - 0.48) * 0.08).toFixed(2));
          const nextKw = Math.max(0.15, Number((base + jitter).toFixed(2)));
          const tickHours = 4 / 3600;
          const kwhIncrement = Number((nextKw * tickHours * 18).toFixed(3)); // scaled smoothly for visible demo movement
          addedKwh += kwhIncrement;

          const isWasting =
            (!room.occupied && (room.lightsOn || room.fansOn || room.projectorOn)) ||
            nextKw > room.maxLimitKw;
          if (isWasting) {
            addedWastedKwh += kwhIncrement;
          }

          return {
            ...room,
            currentKw: nextKw,
            dailyKwh: Number((room.dailyKwh + kwhIncrement).toFixed(2)),
            weeklyKwh: Number((room.weeklyKwh + kwhIncrement).toFixed(2)),
            monthlyKwh: Number((room.monthlyKwh + kwhIncrement).toFixed(2)),
            wastedKwhToday: isWasting
              ? Number((room.wastedKwhToday + kwhIncrement).toFixed(2))
              : room.wastedKwhToday,
            lastUpdated: nowShort,
          };
        });

        return {
          ...prev,
          classrooms: nextClassrooms,
          extraConsumedToday: Number((prev.extraConsumedToday + addedKwh).toFixed(2)),
          extraWastedToday: Number((prev.extraWastedToday + addedWastedKwh).toFixed(2)),
        };
      });
    }, 4000);

    return () => window.clearInterval(interval);
  }, [isLiveSimRunning]);

  // Helper to evaluate and synchronize wastage state when a classroom changes manually
  const syncRoomWastage = (
    room: Classroom,
    prevWastage: WastageIncident[],
    prevAlerts: AlertItem[],
    settings: AppSettings
  ): {
    wastageIncidents: WastageIncident[];
    alerts: AlertItem[];
    newWastageDetected: boolean;
  } => {
    const appliancesOn: string[] = [];
    if (room.lightsOn) appliancesOn.push('Lights');
    if (room.fansOn) appliancesOn.push('Fans');
    if (room.projectorOn) appliancesOn.push('Projector');

    const isUnoccupiedWastage = !room.occupied && appliancesOn.length > 0 && room.currentKw > 0;
    const isOverLimit = room.currentKw > room.maxLimitKw;

    const existingActive = prevWastage.find(
      (w) => w.classroomId === room.id && w.status === 'active'
    );

    if (!isUnoccupiedWastage && !isOverLimit) {
      // Automatically mark active wastage in this room as resolved if corrected
      const updatedWastage = prevWastage.map((w) =>
        w.classroomId === room.id && w.status === 'active'
          ? { ...w, status: 'resolved' as const }
          : w
      );
      return {
        wastageIncidents: updatedWastage,
        alerts: prevAlerts,
        newWastageDetected: false,
      };
    }

    if (existingActive) {
      const updatedWastage = prevWastage.map((w) =>
        w.id === existingActive.id
          ? {
              ...w,
              detectedLoadKw: room.currentKw,
              appliancesOn,
            }
          : w
      );
      return {
        wastageIncidents: updatedWastage,
        alerts: prevAlerts,
        newWastageDetected: false,
      };
    }

    const nowLabel = formatShortTime();
    const reason = isUnoccupiedWastage
      ? `${room.name} is marked unoccupied, but ${appliancesOn.join(' & ')} remain ON.`
      : `${room.name} load (${room.currentKw.toFixed(2)} kW) exceeded configured limit (${room.maxLimitKw.toFixed(2)} kW).`;

    const suggestedAction = isUnoccupiedWastage
      ? `Turn off ${appliancesOn.join(', ').toLowerCase()} in ${room.name} to stop idle draw.`
      : `Reduce heavy equipment load in ${room.name} below ${room.maxLimitKw.toFixed(1)} kW.`;

    const newIncident: WastageIncident = {
      id: `wst-${Date.now()}`,
      classroomId: room.id,
      classroomName: room.name,
      detectedLoadKw: room.currentKw,
      timeDetected: nowLabel,
      estimatedWastedKwh: Number(Math.max(0.8, room.currentKw * 1.5).toFixed(2)),
      reason,
      suggestedAction,
      severity: room.currentKw >= 1.5 || isOverLimit ? 'high' : 'medium',
      status: 'active',
      appliancesOn,
    };

    const shouldCreateAlert =
      (isUnoccupiedWastage && settings.notifications.unoccupiedDetection) ||
      (isOverLimit && settings.notifications.limitExceededAlert);

    const nextAlerts = shouldCreateAlert
      ? [
          {
            id: `alt-${Date.now()}`,
            title: isUnoccupiedWastage
              ? `${appliancesOn.join(' and ')} ON in unoccupied ${room.name}`
              : `Energy consumption exceeded expected limit in ${room.name}`,
            description: reason,
            classroomId: room.id,
            classroomName: room.name,
            category: isUnoccupiedWastage ? ('unoccupied_load' as const) : ('limit_exceeded' as const),
            severity: isOverLimit || room.currentKw >= 1.5 ? ('critical' as const) : ('warning' as const),
            timestamp: `Today, ${nowLabel}`,
            estimatedImpactKwh: newIncident.estimatedWastedKwh,
            resolved: false,
          },
          ...prevAlerts,
        ]
      : prevAlerts;

    return {
      wastageIncidents: [newIncident, ...prevWastage],
      alerts: nextAlerts,
      newWastageDetected: true,
    };
  };

  const toggleAppliance = useCallback(
    (classroomId: string, appliance: 'lightsOn' | 'fansOn' | 'projectorOn') => {
      setState((prev) => {
        const nowTime = formatShortTime();
        let targetRoomName = '';
        let nextApplianceState = false;

        const updatedRooms = prev.classrooms.map((room) => {
          if (room.id !== classroomId) return room;
          nextApplianceState = !room[appliance];
          targetRoomName = room.name;
          const draft = {
            ...room,
            [appliance]: nextApplianceState,
            lastUpdated: nowTime,
          };
          draft.currentKw = calculateClassroomKw(draft);
          return draft;
        });

        const changedRoom = updatedRooms.find((r) => r.id === classroomId);
        if (!changedRoom) return prev;

        const applianceLabel =
          appliance === 'lightsOn' ? 'Lights' : appliance === 'fansOn' ? 'Fans' : 'Projector';

        const synced = syncRoomWastage(
          changedRoom,
          prev.wastageIncidents,
          prev.alerts,
          prev.settings
        );

        const newActivity: ActivityItem = {
          id: `act-${Date.now()}`,
          message: `${applianceLabel} switched ${nextApplianceState ? 'ON' : 'OFF'} manually`,
          classroomName: targetRoomName,
          type: synced.newWastageDetected ? 'wastage' : 'appliance',
          timestamp: nowTime,
        };

        return {
          ...prev,
          classrooms: updatedRooms,
          wastageIncidents: synced.wastageIncidents,
          alerts: synced.alerts,
          activities: [newActivity, ...prev.activities].slice(0, 25),
        };
      });
    },
    []
  );

  const toggleOccupancy = useCallback((classroomId: string) => {
    setState((prev) => {
      const nowTime = formatShortTime();
      let roomName = '';
      let nextOccupied = false;

      const updatedRooms = prev.classrooms.map((room) => {
        if (room.id !== classroomId) return room;
        nextOccupied = !room.occupied;
        roomName = room.name;
        const draft = {
          ...room,
          occupied: nextOccupied,
          lastUpdated: nowTime,
        };
        draft.currentKw = calculateClassroomKw(draft);
        return draft;
      });

      const changedRoom = updatedRooms.find((r) => r.id === classroomId);
      if (!changedRoom) return prev;

      const synced = syncRoomWastage(
        changedRoom,
        prev.wastageIncidents,
        prev.alerts,
        prev.settings
      );

      const newActivity: ActivityItem = {
        id: `act-${Date.now()}`,
        message: `Occupancy status updated to ${nextOccupied ? 'Occupied' : 'Unoccupied'}`,
        classroomName: roomName,
        type: synced.newWastageDetected ? 'wastage' : 'system',
        timestamp: nowTime,
      };

      return {
        ...prev,
        classrooms: updatedRooms,
        wastageIncidents: synced.wastageIncidents,
        alerts: synced.alerts,
        activities: [newActivity, ...prev.activities].slice(0, 25),
      };
    });
  }, []);

  const powerOffRoom = useCallback(
    (classroomId: string) => {
      let roomLabel = '';
      setState((prev) => {
        const nowTime = formatShortTime();
        const updatedRooms = prev.classrooms.map((room) => {
          if (room.id !== classroomId) return room;
          roomLabel = room.name;
          return {
            ...room,
            lightsOn: false,
            fansOn: false,
            projectorOn: false,
            currentKw: 0,
            lastUpdated: nowTime,
          };
        });

        const updatedWastage = prev.wastageIncidents.map((w) =>
          w.classroomId === classroomId && w.status === 'active'
            ? { ...w, status: 'resolved' as const }
            : w
        );

        const updatedAlerts = prev.alerts.map((a) =>
          a.classroomId === classroomId && !a.resolved
            ? { ...a, resolved: true }
            : a
        );

        const newActivity: ActivityItem = {
          id: `act-${Date.now()}`,
          message: `All appliances turned OFF; wastage remediated`,
          classroomName: roomLabel || 'Classroom',
          type: 'resolved',
          timestamp: nowTime,
        };

        return {
          ...prev,
          classrooms: updatedRooms,
          wastageIncidents: updatedWastage,
          alerts: updatedAlerts,
          activities: [newActivity, ...prev.activities].slice(0, 25),
        };
      });

      if (roomLabel) {
        pushToast(
          {
            title: 'Appliances Powered Off',
            message: `${roomLabel} idle load cleared and associated alerts resolved.`,
            tone: 'success',
          },
          false
        );
      }
    },
    [pushToast]
  );

  // IMPORTANT DEMO FEATURE: Simulate Wastage button handler
  const simulateWastage = useCallback(() => {
    let chosenRoomName = '';
    let simulatedKw = 0;
    let simulatedWastedKwh = 0;
    let appliancesList: string[] = [];

    setState((prev) => {
      const nowTime = formatCurrentTime();
      const shortTime = formatShortTime();

      // 1. Prefer an unoccupied classroom currently at 0 load
      let targetRoom = prev.classrooms.find(
        (r) => !r.occupied && r.currentKw === 0
      );

      // 2. Otherwise pick any unoccupied room without an active wastage incident
      if (!targetRoom) {
        const activeWastageIds = new Set(
          prev.wastageIncidents.filter((w) => w.status === 'active').map((w) => w.classroomId)
        );
        targetRoom = prev.classrooms.find(
          (r) => !r.occupied && !activeWastageIds.has(r.id)
        );
      }

      // 3. Otherwise pick a classroom to switch to unoccupied with lights/fans/projector left ON
      if (!targetRoom) {
        targetRoom =
          prev.classrooms.find((r) => r.id === 'seminar-hall') ||
          prev.classrooms.find((r) => r.id === 'room-102') ||
          prev.classrooms[0];
      }

      chosenRoomName = targetRoom.name;
      const turnOnProjector = targetRoom.id === 'seminar-hall' || targetRoom.id === 'comp-lab';
      appliancesList = turnOnProjector ? ['Lights', 'Fans', 'Projector'] : ['Lights', 'Fans'];

      const draftRoom: Classroom = {
        ...targetRoom,
        occupied: false,
        lightsOn: true,
        fansOn: true,
        projectorOn: turnOnProjector,
        lastUpdated: shortTime,
      };
      const baseKw = calculateClassroomKw(draftRoom);
      simulatedKw = Number((baseKw + 0.35).toFixed(2));
      simulatedWastedKwh = Number((simulatedKw * 1.4).toFixed(2));

      const updatedRooms = prev.classrooms.map((room) =>
        room.id === targetRoom!.id
          ? {
              ...draftRoom,
              currentKw: simulatedKw,
              dailyKwh: Number((room.dailyKwh + simulatedWastedKwh).toFixed(2)),
              weeklyKwh: Number((room.weeklyKwh + simulatedWastedKwh).toFixed(2)),
              monthlyKwh: Number((room.monthlyKwh + simulatedWastedKwh).toFixed(2)),
              wastedKwhToday: Number((room.wastedKwhToday + simulatedWastedKwh).toFixed(2)),
            }
          : room
      );

      const reason = `Simulated check: ${targetRoom.name} is unoccupied after schedule, but ${appliancesList.join(', ')} remain ON (${simulatedKw.toFixed(2)} kW).`;

      const newIncident: WastageIncident = {
        id: `wst-sim-${Date.now()}`,
        classroomId: targetRoom.id,
        classroomName: targetRoom.name,
        detectedLoadKw: simulatedKw,
        timeDetected: nowTime,
        estimatedWastedKwh: simulatedWastedKwh,
        reason,
        suggestedAction: `Switch off ${appliancesList.join(' and ').toLowerCase()} in ${targetRoom.name}.`,
        severity: simulatedKw >= 2.0 ? 'high' : 'medium',
        status: 'active',
        appliancesOn: appliancesList,
      };

      const newAlert: AlertItem = {
        id: `alt-sim-${Date.now()}`,
        title: `${appliancesList.join(' & ')} ON in unoccupied ${targetRoom.name}`,
        description: `Unnecessary electricity load of ${simulatedKw.toFixed(2)} kW detected while room occupancy is Unoccupied.`,
        classroomId: targetRoom.id,
        classroomName: targetRoom.name,
        category: 'unoccupied_load',
        severity: 'critical',
        timestamp: `Today, ${shortTime}`,
        estimatedImpactKwh: simulatedWastedKwh,
        resolved: false,
      };

      const newActivity: ActivityItem = {
        id: `act-sim-${Date.now()}`,
        message: `Simulated wastage event: ${appliancesList.join(' + ')} drawing ${simulatedKw.toFixed(2)} kW`,
        classroomName: targetRoom.name,
        type: 'wastage',
        timestamp: shortTime,
      };

      return {
        ...prev,
        classrooms: updatedRooms,
        wastageIncidents: [newIncident, ...prev.wastageIncidents],
        alerts: [newAlert, ...prev.alerts],
        activities: [newActivity, ...prev.activities].slice(0, 25),
        extraConsumedToday: Number((prev.extraConsumedToday + simulatedWastedKwh).toFixed(2)),
        extraWastedToday: Number((prev.extraWastedToday + simulatedWastedKwh).toFixed(2)),
      };
    });

    pushToast({
      title: `Wastage Detected in ${chosenRoomName}`,
      message: `${appliancesList.join(' & ')} drawing ${simulatedKw.toFixed(2)} kW in an unoccupied room. New alert generated.`,
      tone: 'warning',
      targetPage: 'wastage',
    });
  }, [pushToast]);

  const resolveAlert = useCallback((alertId: string) => {
    setState((prev) => {
      const target = prev.alerts.find((a) => a.id === alertId);
      if (!target) return prev;
      const nowTime = formatShortTime();

      const updatedAlerts = prev.alerts.map((a) =>
        a.id === alertId ? { ...a, resolved: true } : a
      );

      const newActivity: ActivityItem = {
        id: `act-${Date.now()}`,
        message: `Alert marked as resolved: ${target.title}`,
        classroomName: target.classroomName,
        type: 'resolved',
        timestamp: nowTime,
      };

      return {
        ...prev,
        alerts: updatedAlerts,
        activities: [newActivity, ...prev.activities].slice(0, 25),
      };
    });
  }, []);

  const reopenAlert = useCallback((alertId: string) => {
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) => (a.id === alertId ? { ...a, resolved: false } : a)),
    }));
  }, []);

  const resolveAllAlerts = useCallback(() => {
    setState((prev) => {
      const openCount = prev.alerts.filter((a) => !a.resolved).length;
      if (openCount === 0) return prev;
      const nowTime = formatShortTime();
      return {
        ...prev,
        alerts: prev.alerts.map((a) => ({ ...a, resolved: true })),
        activities: [
          {
            id: `act-${Date.now()}`,
            message: `Marked ${openCount} active alert${openCount > 1 ? 's' : ''} as resolved`,
            classroomName: 'All Zones',
            type: 'resolved' as const,
            timestamp: nowTime,
          },
          ...prev.activities,
        ].slice(0, 25),
      };
    });
    pushToast(
      {
        title: 'All Alerts Resolved',
        message: 'Every active notification has been marked as resolved.',
        tone: 'success',
      },
      false
    );
  }, [pushToast]);

  const updateSettings = useCallback(
    (nextSettings: AppSettings) => {
      setState((prev) => ({
        ...prev,
        settings: nextSettings,
        activities: [
          {
            id: `act-${Date.now()}`,
            message: 'Updated college working hours, tariff, and notification preferences',
            classroomName: 'System Settings',
            type: 'system' as const,
            timestamp: formatShortTime(),
          },
          ...prev.activities,
        ].slice(0, 25),
      }));
      pushToast(
        {
          title: 'Settings Saved',
          message: 'Working hours, tariff rate, and alert rules have been updated.',
          tone: 'success',
        },
        false
      );
    },
    [pushToast]
  );

  const updateClassroomConfig = useCallback(
    (
      classroomId: string,
      patch: Partial<Pick<Classroom, 'scheduleStart' | 'scheduleEnd' | 'maxLimitKw'>>
    ) => {
      setState((prev) => {
        const updatedRooms = prev.classrooms.map((r) =>
          r.id === classroomId ? { ...r, ...patch } : r
        );
        return {
          ...prev,
          classrooms: updatedRooms,
        };
      });
    },
    []
  );

  const resetDemoData = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setState({
      classrooms: INITIAL_CLASSROOMS,
      wastageIncidents: INITIAL_WASTAGE_INCIDENTS,
      alerts: INITIAL_ALERTS,
      activities: INITIAL_ACTIVITIES,
      settings: INITIAL_SETTINGS,
      extraWastedToday: 0,
      extraConsumedToday: 0,
    });
    pushToast(
      {
        title: 'Demo Data Reset',
        message: 'All classrooms, wastage logs, alerts, and settings restored to default sample data.',
        tone: 'info',
      },
      false
    );
  }, [pushToast]);

  // Derived metrics computed dynamically from current state
  const metrics = useMemo(() => {
    const totalCurrentKw = Number(
      state.classrooms.reduce((sum, r) => sum + r.currentKw, 0).toFixed(2)
    );
    const totalDailyKwh = Number(
      state.classrooms.reduce((sum, r) => sum + r.dailyKwh, 0).toFixed(1)
    );
    const totalWeeklyKwh = Number(
      state.classrooms.reduce((sum, r) => sum + r.weeklyKwh, 0).toFixed(1)
    );
    const totalMonthlyKwh = Number(
      state.classrooms.reduce((sum, r) => sum + r.monthlyKwh, 0).toFixed(1)
    );
    const totalWastedTodayKwh = Number(
      state.classrooms.reduce((sum, r) => sum + r.wastedKwhToday, 0).toFixed(1)
    );

    const estimatedDailyCostInr = Math.round(totalDailyKwh * state.settings.tariffPerKwh);
    const estimatedMonthlyCostInr = Math.round(totalMonthlyKwh * state.settings.tariffPerKwh);
    const estimatedWastedCostInr = Math.round(totalWastedTodayKwh * state.settings.tariffPerKwh);

    const activeAlertsCount = state.alerts.filter((a) => !a.resolved).length;
    const activeWastageCount = state.wastageIncidents.filter((w) => w.status === 'active').length;

    const efficiencyPct =
      totalDailyKwh > 0
        ? Number(
            Math.max(
              52,
              Math.min(99.5, ((totalDailyKwh - totalWastedTodayKwh) / totalDailyKwh) * 100)
            ).toFixed(1)
          )
        : 100;

    return {
      totalCurrentKw,
      totalDailyKwh,
      totalWeeklyKwh,
      totalMonthlyKwh,
      totalWastedTodayKwh,
      estimatedDailyCostInr,
      estimatedMonthlyCostInr,
      estimatedWastedCostInr,
      activeAlertsCount,
      activeWastageCount,
      efficiencyPct,
    };
  }, [state.classrooms, state.alerts, state.wastageIncidents, state.settings.tariffPerKwh]);

  const getChartSeries = useCallback(
    (timeframe: Timeframe): TimeSeriesPoint[] => {
      if (timeframe === 'daily') {
        return BASE_DAILY_SERIES.map((pt, idx) =>
          idx === BASE_DAILY_SERIES.length - 1
            ? {
                ...pt,
                consumptionKwh: Number((pt.consumptionKwh + state.extraConsumedToday).toFixed(1)),
                wastedKwh: Number((pt.wastedKwh + state.extraWastedToday).toFixed(1)),
              }
            : pt
        );
      }
      if (timeframe === 'weekly') {
        return BASE_WEEKLY_SERIES.map((pt, idx) =>
          idx === BASE_WEEKLY_SERIES.length - 2
            ? {
                ...pt,
                consumptionKwh: Number((pt.consumptionKwh + state.extraConsumedToday).toFixed(1)),
                wastedKwh: Number((pt.wastedKwh + state.extraWastedToday).toFixed(1)),
              }
            : pt
        );
      }
      return BASE_MONTHLY_SERIES.map((pt, idx) =>
        idx === BASE_MONTHLY_SERIES.length - 1
          ? {
              ...pt,
              consumptionKwh: Number((pt.consumptionKwh + state.extraConsumedToday).toFixed(1)),
              wastedKwh: Number((pt.wastedKwh + state.extraWastedToday).toFixed(1)),
            }
          : pt
      );
    },
    [state.extraConsumedToday, state.extraWastedToday]
  );

  const navigateTo = (_page: PageId) => {};

  return {
    classrooms: state.classrooms,
    wastageIncidents: state.wastageIncidents,
    alerts: state.alerts,
    activities: state.activities,
    settings: state.settings,
    metrics,
    toasts,
    isLiveSimRunning,
    setIsLiveSimRunning,
    getChartSeries,
    toggleAppliance,
    toggleOccupancy,
    powerOffRoom,
    simulateWastage,
    resolveAlert,
    reopenAlert,
    resolveAllAlerts,
    updateSettings,
    updateClassroomConfig,
    resetDemoData,
    dismissToast,
    navigateTo,
  };
}
