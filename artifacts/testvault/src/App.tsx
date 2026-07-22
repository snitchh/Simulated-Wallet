import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Route, Switch, Router as WouterRouter } from 'wouter';

import { AuthProvider } from '@/context/AuthContext';
import { ProtectedRoute, AdminRoute } from '@/components/ProtectedRoute';
import { Login } from '@/pages/Login';
import { DevLogin } from '@/pages/DevLogin';
import { DevDashboard } from '@/pages/DevDashboard';
import { Portfolio } from '@/pages/Portfolio';
import { Assets } from '@/pages/Assets';
import { AssetDetail } from '@/pages/AssetDetail';
import { Send } from '@/pages/Send';
import { Receive } from '@/pages/Receive';
import { Activity } from '@/pages/Activity';
import { Settings } from '@/pages/Settings';

const queryClient = new QueryClient();

function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background text-foreground flex-col gap-4">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="text-muted-foreground">Page not found</p>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/dev-login" component={DevLogin} />
      <Route path="/dev">
        <AdminRoute>
          <DevDashboard />
        </AdminRoute>
      </Route>
      <Route path="/">
        <ProtectedRoute>
          <Portfolio />
        </ProtectedRoute>
      </Route>
      <Route path="/assets">
        <ProtectedRoute>
          <Assets />
        </ProtectedRoute>
      </Route>
      <Route path="/assets/:id">
        <ProtectedRoute>
          <AssetDetail />
        </ProtectedRoute>
      </Route>
      <Route path="/send">
        <ProtectedRoute>
          <Send />
        </ProtectedRoute>
      </Route>
      <Route path="/receive">
        <ProtectedRoute>
          <Receive />
        </ProtectedRoute>
      </Route>
      <Route path="/activity">
        <ProtectedRoute>
          <Activity />
        </ProtectedRoute>
      </Route>
      <Route path="/settings">
        <ProtectedRoute>
          <Settings />
        </ProtectedRoute>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
