import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Splash from './components/Splash';
import Home from './pages/public/Home';
import Communities from './pages/public/Communities';
import Events from './pages/public/Events';
import Reports from './pages/public/Reports';
import Conventions from './pages/public/Conventions';
import Login from './pages/public/Login';
import Dashboard from './pages/admin/Dashboard';
import ManageCommunities from './pages/admin/ManageCommunities';
import ManageEvents from './pages/admin/ManageEvents';
import ManageReports from './pages/admin/ManageReports';
import ManageConventions from './pages/admin/ManageConventions';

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
              <Route path='/admin' element={<ProtectedRoute roles={['ADMIN']}><Dashboard /></ProtectedRoute>} />
              <Route path='/admin/communautes' element={<ProtectedRoute roles={['ADMIN']}><ManageCommunities /></ProtectedRoute>} />
              <Route path='/admin/evenements' element={<ProtectedRoute roles={['ADMIN']}><ManageEvents /></ProtectedRoute>} />
              <Route path='/admin/conventions' element={<ProtectedRoute roles={['ADMIN']}><ManageConventions /></ProtectedRoute>} />
              <Route path='/admin/comptes-rendus' element={<ProtectedRoute roles={['ADMIN', 'COMMUNITY_MANAGER']}><ManageReports /></ProtectedRoute>} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </Splash>
  );
}