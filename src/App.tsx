import { useState } from 'react';
import { Layout } from './components/Layout';
import { ToastStack } from './components/ToastStack';
import { usePowerGuard } from './hooks/usePowerGuard';
import { AlertsPage } from './pages/AlertsPage';
import { ClassroomsPage } from './pages/ClassroomsPage';
import { DashboardPage } from './pages/DashboardPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { WastagePage } from './pages/WastagePage';
import { PageId } from './types';

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('dashboard');

  const {
    classrooms,
    wastageIncidents,
    alerts,
    activities,
    settings,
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
  } = usePowerGuard();

  return (
    <>
      <Layout
        activePage={activePage}
        onNavigate={setActivePage}
        activeAlertsCount={metrics.activeAlertsCount}
        activeWastageCount={metrics.activeWastageCount}
        buildingName={settings.buildingName}
        onSimulateWastage={simulateWastage}
        onResetDemo={resetDemoData}
      >
        {activePage === 'dashboard' && (
          <DashboardPage
            metrics={metrics}
            classrooms={classrooms}
            activities={activities}
            settings={settings}
            isLiveSimRunning={isLiveSimRunning}
            onToggleLiveSim={() => setIsLiveSimRunning((prev) => !prev)}
            getChartSeries={getChartSeries}
            onNavigate={setActivePage}
            onPowerOffRoom={powerOffRoom}
          />
        )}

        {activePage === 'classrooms' && (
          <ClassroomsPage
            classrooms={classrooms}
            tariffPerKwh={settings.tariffPerKwh}
            onToggleAppliance={toggleAppliance}
            onToggleOccupancy={toggleOccupancy}
            onPowerOffRoom={powerOffRoom}
          />
        )}

        {activePage === 'wastage' && (
          <WastagePage
            incidents={wastageIncidents}
            classrooms={classrooms}
            tariffPerKwh={settings.tariffPerKwh}
            onPowerOffRoom={powerOffRoom}
            onSimulateWastage={simulateWastage}
          />
        )}

        {activePage === 'alerts' && (
          <AlertsPage
            alerts={alerts}
            tariffPerKwh={settings.tariffPerKwh}
            onResolveAlert={resolveAlert}
            onReopenAlert={reopenAlert}
            onResolveAll={resolveAllAlerts}
          />
        )}

        {activePage === 'reports' && (
          <ReportsPage
            classrooms={classrooms}
            settings={settings}
            metrics={metrics}
            getChartSeries={getChartSeries}
          />
        )}

        {activePage === 'settings' && (
          <SettingsPage
            settings={settings}
            classrooms={classrooms}
            onSaveSettings={updateSettings}
            onUpdateClassroomConfig={updateClassroomConfig}
          />
        )}
      </Layout>

      <ToastStack
        toasts={toasts}
        onDismiss={dismissToast}
        onNavigate={setActivePage}
      />
    </>
  );
}
