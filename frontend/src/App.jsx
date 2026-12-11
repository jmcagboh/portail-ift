import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Splash from './components/Splash';
import Home from './pages/public/Home';
import Communities from './pages/public/Communities';
import Events from './pages/public/Events';
import Login from './pages/public/Login';
import Dashboard from './pages/admin/Dashboard';
import ManageCommunities from './pages/admin/ManageCommunities';
import ManageEvents from './pages/admin/ManageEvents';

export default function App() {
  return (
    <Splash>
      <AuthProvider>
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path='/' element={<Home />} />
            <Route path='/communautes' element={<Communities />} />
            <Route path='/evenements' element={<Events />} />
            <Route path='/login' element={<Login />} />
            <Route path='/admin' element={<ProtectedRoute role='ADMIN'><Dashboard /></ProtectedRoute>} />
            <Route path='/admin/communautes' element={<ProtectedRoute role='ADMIN'><ManageCommunities /></ProtectedRoute>} />
            <Route path='/admin/evenements' element={<ProtectedRoute role='ADMIN'><ManageEvents /></ProtectedRoute>} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </Splash>
  );
}