import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Home from './pages/public/Home';
import Communities from './pages/public/Communities';
import Events from './pages/public/Events';
import Login from './pages/public/Login';
import Dashboard from './pages/admin/Dashboard';
import ManageCommunities from './pages/admin/ManageCommunities';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/communautes" element={<Communities />} />
          <Route path="/evenements" element={<Events />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<ProtectedRoute role="ADMIN"><Dashboard /></ProtectedRoute>} />
          <Route path="/admin/communautes" element={<ProtectedRoute role="ADMIN"><ManageCommunities /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}