import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { FarmProvider } from './context/FarmContext';
import { DashboardLayout } from './layouts/DashboardLayout';
import { LandingPage } from './pages/LandingPage';
import { LiveDemoPage } from './pages/LiveDemoPage';
import { ActivityHistoryPage } from './pages/app/ActivityHistoryPage';
import { FarmProfilePage } from './pages/app/FarmProfilePage';
import { OverviewPage } from './pages/app/OverviewPage';
import { PlatformEntryPage } from './pages/app/PlatformEntryPage';
import { VillageCooperationPage } from './pages/app/VillageCooperationPage';
import { WinterPlannerPage } from './pages/app/WinterPlannerPage';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <FarmProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/demo" element={<LiveDemoPage />} />

            <Route path="/app" element={<DashboardLayout />}>
              <Route index element={<PlatformEntryPage />} />
              <Route path="overview" element={<OverviewPage />} />
              <Route path="planner" element={<WinterPlannerPage />} />
              <Route path="village" element={<VillageCooperationPage />} />
              <Route path="profile" element={<FarmProfilePage />} />
              <Route path="history" element={<ActivityHistoryPage />} />
              <Route path="bhasha" element={<Navigate to="/app/planner" replace />} />
              <Route path="plans" element={<Navigate to="/app/history" replace />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </FarmProvider>
    </MotionConfig>
  );
}
