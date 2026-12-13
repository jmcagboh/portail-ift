import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Splash from './components/Splash';
import Home from './pages/public/Home';
import Communities from './pages/public/Communities';
import Events from './pages/public/Events';
import Reports from './pages/public/Reports';
import Conventions from './pages/public/Conventions';
import Login from './pages/public/Login';
import NotFound from './pages/public/NotFound';
import Dashboard from './pages/admin/Dashboard';
import ManageCommunities from './pages/admin/ManageCommunities';
import ManageEvents from './pages/admin/ManageEvents';
import ManageReports from './pages/admin/ManageReports';
import ManageConventions from './pages/admin/ManageConventions';
import ManageUsers from './pages/admin/ManageUsers';
import ManageParticipants from './pages/admin/ManageParticipants';

const admin = ['ADMIN'];
const staff = ['ADMIN', 'GESTIONNAIRE'];
const reporters = ['ADMIN', 'GESTIONNAIRE', 'COMMUNITY_MANAGER'];

export default function App() {
  return (
    <Splash>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Navbar />
            <Routes>
              <Route path='/' element={<Home />} />
              <Route path='/communautes' element={<Communities />} />
              <Route path='/evenements' element={<Events />} />
              <Route path='/comptes-rendus' element={<Reports />} />
              <Route path='/conventions' element={<Conventions />} />
              <Route path='/login' element={<Login />} />
              <Route path='/admin' element={<ProtectedRoute roles={admin}><Dashboard /></ProtectedRoute>} />
              <Route path='/admin/communautes' element={<ProtectedRoute roles={admin}><ManageCommunities /></ProtectedRoute>} />
              <Route path='/admin/evenements' element={<ProtectedRoute roles={staff}><ManageEvents /></ProtectedRoute>} />
              <Route path='/admin/participants' element={<ProtectedRoute roles={staff}><ManageParticipants /></ProtectedRoute>} />
              <Route path='/admin/conventions' element={<ProtectedRoute roles={admin}><ManageConventions /></ProtectedRoute>} />
              <Route path='/admin/utilisateurs' element={<ProtectedRoute roles={admin}><ManageUsers /></ProtectedRoute>} />
              <Route path='/admin/comptes-rendus' element={<ProtectedRoute roles={reporters}><ManageReports /></ProtectedRoute>} />
              <Route path='*' element={<NotFound />} />
            </Routes>
            <Footer />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </Splash>
  );
}