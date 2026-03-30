import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardLayout from "./components/DashboardLayout";

// Import all page components
import Home from "./pages/Home";
import MasterDashboard from "./pages/MasterDashboard";
import CotReport from "./pages/CotReport";
import CbReport from "./pages/CbReport";
import TradingBias from "./pages/TradingBias";
import MarketSentiment from "./pages/MarketSentiment";
import CentralBanks from "./pages/CentralBanks";
import PairReports from "./pages/PairReports";
import PairReportCard from "./pages/PairReportCard";
import Fundamentals from "./pages/Fundamentals";
import ReportArchive from "./pages/ReportArchive";
import CbReportArchive from "./pages/CbReportArchive";
import Academy from "./pages/Academy";
import AcademyDocument from "./pages/AcademyDocument";
import EconomicCalendar from "./pages/EconomicCalendar";
import CorrelationHeatmap from "./pages/CorrelationHeatmap";
import SignalHistory from "./pages/SignalHistory";
import SignalAlerts from "./pages/SignalAlerts";
import SignalCorrelation from "./pages/SignalCorrelation";
import TradingJournal from "./pages/TradingJournal";
import Pricing from "./pages/Pricing";
import AdminUsers from "./pages/AdminUsers";
import SubscriptionManagement from "./pages/SubscriptionManagement";
import GettingStarted from "./pages/GettingStarted";

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path={"/"} component={Home} />

      {/* Dashboard routes - wrapped in DashboardLayout */}
      <Route path={"/dashboard"}>
        {() => (
          <DashboardLayout>
            <MasterDashboard />
          </DashboardLayout>
        )}
      </Route>

      <Route path={"/cot-report"}>
        {() => (
          <DashboardLayout>
            <CotReport />
          </DashboardLayout>
        )}
      </Route>

      <Route path={"/cb-report"}>
        {() => (
          <DashboardLayout>
            <CbReport />
          </DashboardLayout>
        )}
      </Route>

      <Route path={"/trading-bias"}>
        {() => (
          <DashboardLayout>
            <TradingBias />
          </DashboardLayout>
        )}
      </Route>

      <Route path={"/market-sentiment"}>
        {() => (
          <DashboardLayout>
            <MarketSentiment />
          </DashboardLayout>
        )}
      </Route>

      <Route path={"/central-banks"}>
        {() => (
          <DashboardLayout>
            <CentralBanks />
          </DashboardLayout>
        )}
      </Route>

      <Route path={"/pair-reports"}>
        {() => (
          <DashboardLayout>
            <PairReports />
          </DashboardLayout>
        )}
      </Route>

      {/* Pair report card routes — /pair-report/:pair (used by PairReports.tsx navigation) */}
      <Route path={"/pair-report/:pair"}>
        {() => (
          <DashboardLayout>
            <PairReportCard />
          </DashboardLayout>
        )}
      </Route>

      <Route path={"/pair-report/:pair/:id"}>
        {() => (
          <DashboardLayout>
            <PairReportCard />
          </DashboardLayout>
        )}
      </Route>

      {/* Legacy pair-reports/:id route kept for backward compat */}
      <Route path={"/pair-reports/:id"}>
        {() => (
          <DashboardLayout>
            <PairReportCard />
          </DashboardLayout>
        )}
      </Route>

      <Route path={"/fundamentals"}>
        {() => (
          <DashboardLayout>
            <Fundamentals />
          </DashboardLayout>
        )}
      </Route>

      {/* COT Archive — /report-archive (sidebar) + legacy /archive */}
      <Route path={"/report-archive"}>
        {() => (
          <DashboardLayout>
            <ReportArchive />
          </DashboardLayout>
        )}
      </Route>

      <Route path={"/archive"}>
        {() => (
          <DashboardLayout>
            <ReportArchive />
          </DashboardLayout>
        )}
      </Route>

      {/* CB Archive — /cb-report-archive (sidebar) + legacy /cb-archive */}
      <Route path={"/cb-report-archive"}>
        {() => (
          <DashboardLayout>
            <CbReportArchive />
          </DashboardLayout>
        )}
      </Route>

      <Route path={"/cb-archive"}>
        {() => (
          <DashboardLayout>
            <CbReportArchive />
          </DashboardLayout>
        )}
      </Route>

      <Route path={"/academy"}>
        {() => (
          <DashboardLayout>
            <Academy />
          </DashboardLayout>
        )}
      </Route>

      <Route path={"/academy/:id"}>
        {() => (
          <DashboardLayout>
            <AcademyDocument />
          </DashboardLayout>
        )}
      </Route>

      <Route path={"/economic-calendar"}>
        {() => (
          <DashboardLayout>
            <EconomicCalendar />
          </DashboardLayout>
        )}
      </Route>

      {/* Correlation Heatmap — /correlation-heatmap (sidebar) + legacy /correlation */}
      <Route path={"/correlation-heatmap"}>
        {() => (
          <DashboardLayout>
            <CorrelationHeatmap />
          </DashboardLayout>
        )}
      </Route>

      <Route path={"/correlation"}>
        {() => (
          <DashboardLayout>
            <CorrelationHeatmap />
          </DashboardLayout>
        )}
      </Route>

      {/* Signal History — /signal-history (sidebar) + legacy /signals */}
      <Route path={"/signal-history"}>
        {() => (
          <DashboardLayout>
            <SignalHistory />
          </DashboardLayout>
        )}
      </Route>

      <Route path={"/signals"}>
        {() => (
          <DashboardLayout>
            <SignalHistory />
          </DashboardLayout>
        )}
      </Route>

      {/* Signal Alerts — /signal-alerts (sidebar) + legacy /alerts */}
      <Route path={"/signal-alerts"}>
        {() => (
          <DashboardLayout>
            <SignalAlerts />
          </DashboardLayout>
        )}
      </Route>

      <Route path={"/alerts"}>
        {() => (
          <DashboardLayout>
            <SignalAlerts />
          </DashboardLayout>
        )}
      </Route>

      <Route path={"/correlation-matrix"}>
        {() => (
          <DashboardLayout>
            <SignalCorrelation />
          </DashboardLayout>
        )}
      </Route>

      {/* Trading Journal — /trading-journal (sidebar) + legacy /journal */}
      <Route path={"/trading-journal"}>
        {() => (
          <DashboardLayout>
            <TradingJournal />
          </DashboardLayout>
        )}
      </Route>

      <Route path={"/journal"}>
        {() => (
          <DashboardLayout>
            <TradingJournal />
          </DashboardLayout>
        )}
      </Route>

      {/* Subscription Management */}
      <Route path={"/subscription"}>
        {() => (
          <DashboardLayout>
            <SubscriptionManagement />
          </DashboardLayout>
        )}
      </Route>

      {/* Pricing — inside DashboardLayout so authenticated users keep sidebar */}
      <Route path={"/pricing"}>
        {() => (
          <DashboardLayout>
            <Pricing />
          </DashboardLayout>
        )}
      </Route>

      {/* Getting Started / Onboarding */}
      <Route path={"/getting-started"}>
        {() => (
          <DashboardLayout>
            <GettingStarted />
          </DashboardLayout>
        )}
      </Route>

      {/* Admin routes — /admin-users (sidebar) + legacy /admin/users */}
      <Route path={"/admin-users"}>
        {() => (
          <DashboardLayout>
            <AdminUsers />
          </DashboardLayout>
        )}
      </Route>

      <Route path={"/admin/users"}>
        {() => (
          <DashboardLayout>
            <AdminUsers />
          </DashboardLayout>
        )}
      </Route>

      {/* Error routes */}
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
