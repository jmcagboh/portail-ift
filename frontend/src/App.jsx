import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AdminLayout from './components/AdminLayout';
import Splash from './components/Splash';
import Home from './pages/public/Home';
import Communities from './pages/public/Communities';
import Events from './pages/public/Events';
import Reports from './pages/public/Reports';
import Conventions from './pages/public/Conventions';
import Archives from './pages/public/Archives';
import Feedback from './pages/public/Feedback';
import Login from './pages/public/Login';
import NotFound from './pages/public/NotFound';
import Dashboard from './pages/admin/Dashboard';
import ManageCommunities from './pages/admin/ManageCommunities';
import ManageEvents from './pages/admin/ManageEvents';
import ManageReports from './pages/admin/ManageReports';
import ManageConventions from './pages/admin/ManageConventions';
import ManageUsers from './pages/admin/ManageUsers';
import ManageParticipants from './pages/admin/ManageParticipants';
import ManageArchives from './pages/admin/ManageArchives';
import ManageFeedback from './pages/admin/ManageFeedback';

const admin = ['ADMIN'];
const staff = ['ADMIN', 'GESTIONNAIRE'];
const reporters = ['ADMIN', 'GESTIONNAIRE', 'COMMUNITY_MANAGER'];

function PublicLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <Splash>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route path='/' element={<Home />} />
                <Route path='/communautes' element={<Communities />} />
                <Route path='/evenements' element={<Events />} />
                <Route path='/comptes-rendus' element={<Reports />} />
                <Route path='/conventions' element={<Conventions />} />
                <Route path='/archives' element={<Archives />} />
                <Route path='/suggestions' element={<Feedback />} />
                <Route path='/login' element={<Login />} />
                <Route path='*' element={<NotFound />} />
              </Route>

              <Route path='/admin' element={<ProtectedRoute roles={reporters}><AdminLayout /></ProtectedRoute>}>
                <Route index element={<ProtectedRoute roles={admin}><Dashboard /></ProtectedRoute>} />
                <Route path='communautes' element={<ProtectedRoute roles={admin}><ManageCommunities /></ProtectedRoute>} />
                <Route path='evenements' element={<ProtectedRoute roles={staff}><ManageEvents /></ProtectedRoute>} />
                <Route path='participants' element={<ProtectedRoute roles={staff}><ManageParticipants /></ProtectedRoute>} />
                <Route path='conventions' element={<ProtectedRoute roles={admin}><ManageConventions /></ProtectedRoute>} />
                <Route path='archives' element={<ProtectedRoute roles={staff}><ManageArchives /></ProtectedRoute>} />
                <Route path='suggestions' element={<ProtectedRoute roles={staff}><ManageFeedback /></ProtectedRoute>} />
                <Route path='utilisateurs' element={<ProtectedRoute roles={admin}><ManageUsers /></ProtectedRoute>} />
                <Route path='comptes-rendus' element={<ProtectedRoute roles={reporters}><ManageReports /></ProtectedRoute>} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </Splash>
  );
}