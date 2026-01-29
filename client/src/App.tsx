import { Route, Switch, Redirect } from 'wouter';
import { useAuth } from './hooks/useAuth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProjectsListPage } from './pages/projects/ProjectsListPage';
import { ProjectDetailPage } from './pages/projects/ProjectDetailPage';
import { CreateProjectPage } from './pages/projects/CreateProjectPage';
import { DatasetsListPage } from './pages/datasets/DatasetsListPage';
import { DatasetDetailPage } from './pages/datasets/DatasetDetailPage';
import { SettingsProfilePage } from './pages/settings/SettingsProfilePage';
import { SettingsOrganizationPage } from './pages/settings/SettingsOrganizationPage';
import { SettingsTeamPage } from './pages/settings/SettingsTeamPage';
import { AppLayout } from './components/AppLayout';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  if (!user) return <Redirect to="/login" />;
  return <>{children}</>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <Switch>
        <Route path="/login"><LoginPage /></Route>
        <Route path="/register"><RegisterPage /></Route>
        <Route path="/forgot-password"><ForgotPasswordPage /></Route>
        <Route path="/reset-password"><ResetPasswordPage /></Route>
        <Route path="/projects/new">
          <ProtectedRoute><AppLayout><CreateProjectPage /></AppLayout></ProtectedRoute>
        </Route>
        <Route path="/projects/:projectId">
          {(params) => (<ProtectedRoute><AppLayout><ProjectDetailPage projectId={params.projectId} /></AppLayout></ProtectedRoute>)}
        </Route>
        <Route path="/projects">
          <ProtectedRoute><AppLayout><ProjectsListPage /></AppLayout></ProtectedRoute>
        </Route>
        <Route path="/datasets/:datasetId">
          {(params) => (<ProtectedRoute><AppLayout><DatasetDetailPage datasetId={params.datasetId} /></AppLayout></ProtectedRoute>)}
        </Route>
        <Route path="/datasets">
          <ProtectedRoute><AppLayout><DatasetsListPage /></AppLayout></ProtectedRoute>
        </Route>
        <Route path="/settings/profile">
          <ProtectedRoute><AppLayout><SettingsProfilePage /></AppLayout></ProtectedRoute>
        </Route>
        <Route path="/settings/organization">
          <ProtectedRoute><AppLayout><SettingsOrganizationPage /></AppLayout></ProtectedRoute>
        </Route>
        <Route path="/settings/team">
          <ProtectedRoute><AppLayout><SettingsTeamPage /></AppLayout></ProtectedRoute>
        </Route>
        <Route path="/">
          <ProtectedRoute><AppLayout><DashboardPage /></AppLayout></ProtectedRoute>
        </Route>
        <Route>
          <div className="flex items-center justify-center h-screen">
            <div className="text-center">
              <h1 className="text-2xl font-bold">404</h1>
              <p className="text-muted-foreground">Page not found</p>
            </div>
          </div>
        </Route>
      </Switch>
    </ErrorBoundary>
  );
}
