export type PageId =
  | 'dashboard'
  | 'classrooms'
  | 'wastage'
  | 'alerts'
  | 'reports'
  | 'settings';

export type Timeframe = 'daily' | 'weekly' | 'monthly';

export interface Classroom {
  id: string;
  name: string;
  block: string;
  floor: string;
  roomType: 'Lecture Hall' | 'Laboratory' | 'Auditorium' | 'Staff Area';
  capacity: number;
  occupied: boolean;
  lightsOn: boolean;
  fansOn: boolean;
  projectorOn: boolean;
  baseWorkstationKw: number;
  currentKw: number;
  dailyKwh: number;
  weeklyKwh: number;
  monthlyKwh: number;
  wastedKwhToday: number;
  maxLimitKw: number;
  scheduleStart: string;
  scheduleEnd: string;
  lastUpdated: string;
}

export interface WastageIncident {
  id: string;
  classroomId: string;
  classroomName: string;
  detectedLoadKw: number;
  timeDetected: string;
  estimatedWastedKwh: number;
  reason: string;
  suggestedAction: string;
  severity: 'high' | 'medium';
  status: 'active' | 'resolved';
  appliancesOn: string[];
}

export type AlertCategory =
  | 'after_hours'
  | 'unoccupied_load'
  | 'unusual_consumption'
  | 'limit_exceeded';

export type AlertSeverity = 'critical' | 'warning' | 'info';

export interface AlertItem {
  id: string;
  title: string;
  description: string;
  classroomId: string;
  classroomName: string;
  category: AlertCategory;
  severity: AlertSeverity;
  timestamp: string;
  estimatedImpactKwh: number;
  resolved: boolean;
}

export interface ActivityItem {
  id: string;
  message: string;
  classroomName: string;
  type: 'wastage' | 'resolved' | 'appliance' | 'system';
  timestamp: string;
}

export interface TimeSeriesPoint {
  label: string;
  consumptionKwh: number;
  expectedKwh: number;
  wastedKwh: number;
}

export interface ToastNotification {
  id: string;
  title: string;
  message: string;
  tone: 'warning' | 'success' | 'info';
  targetPage?: PageId;
}

export interface AppSettings {
  buildingName: string;
  workingHoursStart: string;
  workingHoursEnd: string;
  workingDays: string;
  tariffPerKwh: number;
  notifications: {
    unoccupiedDetection: boolean;
    afterHoursAlert: boolean;
    limitExceededAlert: boolean;
    inAppBanner: boolean;
  };
}
