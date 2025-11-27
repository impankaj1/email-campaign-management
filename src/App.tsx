import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { DashboardPage } from './pages/DashboardPage';
import { ContactsPage } from './pages/ContactsPage';
import { ContactListsPage } from './pages/ContactListsPage';
import { ContactDetailPage } from './pages/ContactDetailPage';
import { ListDetailPage } from './pages/ListDetailPage';
import { CampaignsPage } from './pages/CampaignsPage';
import { CampaignDetailPage } from './pages/CampaignDetailPage';
import { OrganizationSettingsPage } from './pages/OrganizationSettingsPage';
import { DomainDetailsPage } from './pages/DomainDetailsPage';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path='/login' element={<LoginPage />} />
          <Route path='/signup' element={<SignupPage />} />
          <Route
            path='/*'
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Routes>
                    <Route path='/dashboard' element={<DashboardPage />} />
                    <Route path='/contacts' element={<ContactsPage />} />
                    <Route
                      path='/contacts/:contactId'
                      element={<ContactDetailPage />}
                    />
                    <Route
                      path='/contacts/lists'
                      element={<ContactListsPage />}
                    />
                    <Route
                      path='/contacts/lists/:listId'
                      element={<ListDetailPage />}
                    />
                    <Route path='/campaigns' element={<CampaignsPage />} />
                    <Route
                      path='/campaigns/:campaignId'
                      element={<CampaignDetailPage />}
                    />
                    <Route
                      path='/organization'
                      element={<OrganizationSettingsPage />}
                    />
                    <Route
                      path='/organization/domains/:domainId'
                      element={<DomainDetailsPage />}
                    />
                    <Route
                      path='/'
                      element={<Navigate to='/dashboard' replace />}
                    />
                  </Routes>
                </AppLayout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
