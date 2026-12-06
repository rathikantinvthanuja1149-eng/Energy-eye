import {
  ActivityItem,
  AlertItem,
  AppSettings,
  Classroom,
  TimeSeriesPoint,
  WastageIncident,
} from '../types';

export const APPLIANCE_POWER_KW = {
  lights: 0.72,
  fans: 0.66,
  projector: 0.34,
};

export function formatCurrentTime(date = new Date()): string {
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

export function formatShortTime(date = new Date()): string {
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function calculateClassroomKw(room: Pick<Classroom, 'lightsOn' | 'fansOn' | 'projectorOn' | 'occupied' | 'baseWorkstationKw'>): number {
  let load = 0;
  if (room.lightsOn) load += APPLIANCE_POWER_KW.lights;
  if (room.fansOn) load += APPLIANCE_POWER_KW.fans;
  if (room.projectorOn) load += APPLIANCE_POWER_KW.projector;
  if (room.occupied || room.lightsOn || room.fansOn) {
    load += room.occupied ? room.baseWorkstationKw : room.baseWorkstationKw * 0.15;
  }
  return Number(load.toFixed(2));
}

export const INITIAL_SETTINGS: AppSettings = {
  buildingName: 'Academic Block A & B',
  workingHoursStart: '08:30',
  workingHoursEnd: '16:30',
  workingDays: 'Monday – Saturday',
  tariffPerKwh: 8.5,
  notifications: {
    unoccupiedDetection: true,
    afterHoursAlert: true,
    limitExceededAlert: true,
    inAppBanner: true,
  },
};

export const INITIAL_CLASSROOMS: Classroom[] = [
  {
    id: 'room-101',
    name: 'Classroom 101',
    block: 'Block A',
    floor: 'Floor 1',
    roomType: 'Lecture Hall',
    capacity: 60,
    occupied: true,
    lightsOn: true,
    fansOn: true,
    projectorOn: false,
    baseWorkstationKw: 0.12,
    currentKw: 1.5,
    dailyKwh: 11.4,
    weeklyKwh: 64.2,
    monthlyKwh: 268.5,
    wastedKwhToday: 0.3,
    maxLimitKw: 3.0,
    scheduleStart: '09:00',
    scheduleEnd: '16:00',
    lastUpdated: 'Just now',
  },
  {
    id: 'room-102',
    name: 'Classroom 102',
    block: 'Block A',
    floor: 'Floor 1',
    roomType: 'Lecture Hall',
    capacity: 60,
    occupied: false,
    lightsOn: false,
    fansOn: false,
    projectorOn: false,
    baseWorkstationKw: 0.12,
    currentKw: 0,
    dailyKwh: 8.6,
    weeklyKwh: 49.5,
    monthlyKwh: 204.0,
    wastedKwhToday: 0,
    maxLimitKw: 3.0,
    scheduleStart: '09:00',
    scheduleEnd: '15:30',
    lastUpdated: '2 min ago',
  },
  {
    id: 'room-103',
    name: 'Classroom 103',
    block: 'Block A',
    floor: 'Floor 2',
    roomType: 'Lecture Hall',
    capacity: 55,
    occupied: false,
    lightsOn: true,
    fansOn: true,
    projectorOn: false,
    baseWorkstationKw: 0.1,
    currentKw: 1.4,
    dailyKwh: 13.8,
    weeklyKwh: 74.1,
    monthlyKwh: 312.4,
    wastedKwhToday: 2.8,
    maxLimitKw: 3.0,
    scheduleStart: '09:00',
    scheduleEnd: '14:30',
    lastUpdated: 'Just now',
  },
  {
    id: 'comp-lab',
    name: 'Computer Lab',
    block: 'Block B',
    floor: 'Floor 1',
    roomType: 'Laboratory',
    capacity: 45,
    occupied: true,
    lightsOn: true,
    fansOn: true,
    projectorOn: true,
    baseWorkstationKw: 6.1,
    currentKw: 7.82,
    dailyKwh: 54.6,
    weeklyKwh: 308.4,
    monthlyKwh: 1296.0,
    wastedKwhToday: 1.1,
    maxLimitKw: 9.5,
    scheduleStart: '08:30',
    scheduleEnd: '17:00',
    lastUpdated: 'Just now',
  },
  {
    id: 'seminar-hall',
    name: 'Seminar Hall',
    block: 'Main Block',
    floor: 'Ground Floor',
    roomType: 'Auditorium',
    capacity: 180,
    occupied: false,
    lightsOn: false,
    fansOn: false,
    projectorOn: false,
    baseWorkstationKw: 1.85,
    currentKw: 0,
    dailyKwh: 19.2,
    weeklyKwh: 102.0,
    monthlyKwh: 438.6,
    wastedKwhToday: 0,
    maxLimitKw: 6.5,
    scheduleStart: '10:00',
    scheduleEnd: '16:00',
    lastUpdated: '4 min ago',
  },
  {
    id: 'staff-room',
    name: 'Faculty Staff Room',
    block: 'Admin Wing',
    floor: 'Floor 1',
    roomType: 'Staff Area',
    capacity: 24,
    occupied: true,
    lightsOn: true,
    fansOn: true,
    projectorOn: false,
    baseWorkstationKw: 0.78,
    currentKw: 2.16,
    dailyKwh: 16.4,
    weeklyKwh: 92.8,
    monthlyKwh: 389.5,
    wastedKwhToday: 0.4,
    maxLimitKw: 3.5,
    scheduleStart: '08:30',
    scheduleEnd: '17:30',
    lastUpdated: 'Just now',
  },
];

export const INITIAL_WASTAGE_INCIDENTS: WastageIncident[] = [
  {
    id: 'wst-103',
    classroomId: 'room-103',
    classroomName: 'Classroom 103',
    detectedLoadKw: 1.4,
    timeDetected: '02:45 PM',
    estimatedWastedKwh: 2.8,
    reason: 'Room marked unoccupied after 02:30 PM schedule end, but lights and fans remain active.',
    suggestedAction: 'Turn off Classroom 103 lights and ceiling fans immediately.',
    severity: 'high',
    status: 'active',
    appliancesOn: ['Lights', 'Fans'],
  },
  {
    id: 'wst-lab-prev',
    classroomId: 'comp-lab',
    classroomName: 'Computer Lab',
    detectedLoadKw: 1.1,
    timeDetected: '01:15 PM',
    estimatedWastedKwh: 1.1,
    reason: 'Lunch recess idle draw detected while workstations remained unlocked.',
    suggestedAction: 'Enable automatic display sleep after 10 minutes of inactivity.',
    severity: 'medium',
    status: 'resolved',
    appliancesOn: ['Projector'],
  },
];

export const INITIAL_ALERTS: AlertItem[] = [
  {
    id: 'alt-1',
    title: 'Lights and fans are ON in an unoccupied classroom',
    description: 'Classroom 103 is unoccupied after its scheduled class ended, yet lighting and fan circuits are drawing 1.40 kW.',
    classroomId: 'room-103',
    classroomName: 'Classroom 103',
    category: 'unoccupied_load',
    severity: 'critical',
    timestamp: 'Today, 02:45 PM',
    estimatedImpactKwh: 2.8,
    resolved: false,
  },
  {
    id: 'alt-2',
    title: 'Electricity consumption detected after college hours',
    description: 'Seminar Hall HVAC and stage lighting remained energized for 45 minutes past 04:30 PM closing hours yesterday.',
    classroomId: 'seminar-hall',
    classroomName: 'Seminar Hall',
    category: 'after_hours',
    severity: 'warning',
    timestamp: 'Yesterday, 05:15 PM',
    estimatedImpactKwh: 3.4,
    resolved: false,
  },
  {
    id: 'alt-3',
    title: 'Energy consumption exceeded the expected limit',
    description: 'Computer Lab load peaked at 9.85 kW during batch changeover, slightly exceeding the 9.50 kW threshold.',
    classroomId: 'comp-lab',
    classroomName: 'Computer Lab',
    category: 'limit_exceeded',
    severity: 'warning',
    timestamp: 'Yesterday, 11:20 AM',
    estimatedImpactKwh: 1.6,
    resolved: true,
  },
  {
    id: 'alt-4',
    title: 'Unusual electricity consumption detected',
    description: 'Classroom 101 recorded unexpected baseline draw during afternoon recess.',
    classroomId: 'room-101',
    classroomName: 'Classroom 101',
    category: 'unusual_consumption',
    severity: 'info',
    timestamp: '2 days ago, 01:10 PM',
    estimatedImpactKwh: 0.9,
    resolved: true,
  },
];

export const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: 'act-1',
    message: 'Wastage alert triggered: Lights & Fans active in unoccupied room',
    classroomName: 'Classroom 103',
    type: 'wastage',
    timestamp: '02:45 PM',
  },
  {
    id: 'act-2',
    message: 'Afternoon lab batch started; workstation load scaled to 7.82 kW',
    classroomName: 'Computer Lab',
    type: 'appliance',
    timestamp: '02:00 PM',
  },
  {
    id: 'act-3',
    message: 'All appliances powered down after scheduled lecture ended',
    classroomName: 'Classroom 102',
    type: 'resolved',
    timestamp: '01:35 PM',
  },
  {
    id: 'act-4',
    message: 'Resolved limit warning after workstation sleep policy applied',
    classroomName: 'Computer Lab',
    type: 'resolved',
    timestamp: '11:42 AM',
  },
  {
    id: 'act-5',
    message: 'Morning college hours schedule monitoring activated',
    classroomName: 'All Zones',
    type: 'system',
    timestamp: '08:30 AM',
  },
];

export const BASE_DAILY_SERIES: TimeSeriesPoint[] = [
  { label: '08:00', consumptionKwh: 5.2, expectedKwh: 5.0, wastedKwh: 0.2 },
  { label: '09:00', consumptionKwh: 14.8, expectedKwh: 14.2, wastedKwh: 0.6 },
  { label: '10:00', consumptionKwh: 19.4, expectedKwh: 18.6, wastedKwh: 0.8 },
  { label: '11:00', consumptionKwh: 21.2, expectedKwh: 20.1, wastedKwh: 1.1 },
  { label: '12:00', consumptionKwh: 18.9, expectedKwh: 17.5, wastedKwh: 1.4 },
  { label: '13:00', consumptionKwh: 13.6, expectedKwh: 11.4, wastedKwh: 2.2 },
  { label: '14:00', consumptionKwh: 17.5, expectedKwh: 16.0, wastedKwh: 1.5 },
  { label: '15:00', consumptionKwh: 15.8, expectedKwh: 13.0, wastedKwh: 2.8 },
  { label: '16:00', consumptionKwh: 12.4, expectedKwh: 10.6, wastedKwh: 1.8 },
  { label: '17:00', consumptionKwh: 6.8, expectedKwh: 5.4, wastedKwh: 1.4 },
];

export const BASE_WEEKLY_SERIES: TimeSeriesPoint[] = [
  { label: 'Mon', consumptionKwh: 128.4, expectedKwh: 118.0, wastedKwh: 10.4 },
  { label: 'Tue', consumptionKwh: 134.2, expectedKwh: 124.5, wastedKwh: 9.7 },
  { label: 'Wed', consumptionKwh: 121.8, expectedKwh: 115.2, wastedKwh: 6.6 },
  { label: 'Thu', consumptionKwh: 139.6, expectedKwh: 125.0, wastedKwh: 14.6 },
  { label: 'Fri', consumptionKwh: 126.0, expectedKwh: 119.0, wastedKwh: 7.0 },
  { label: 'Sat', consumptionKwh: 82.4, expectedKwh: 74.0, wastedKwh: 8.4 },
  { label: 'Sun', consumptionKwh: 18.2, expectedKwh: 12.0, wastedKwh: 6.2 },
];

export const BASE_MONTHLY_SERIES: TimeSeriesPoint[] = [
  { label: 'Week 1', consumptionKwh: 685.0, expectedKwh: 635.0, wastedKwh: 50.0 },
  { label: 'Week 2', consumptionKwh: 712.4, expectedKwh: 658.0, wastedKwh: 54.4 },
  { label: 'Week 3', consumptionKwh: 664.8, expectedKwh: 626.0, wastedKwh: 38.8 },
  { label: 'Week 4', consumptionKwh: 698.5, expectedKwh: 642.0, wastedKwh: 56.5 },
];
