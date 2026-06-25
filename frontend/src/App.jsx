import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import SolicitarAyuda from './pages/SolicitarAyuda';
import Edificios from './pages/Edificios';
import Voluntarios from './pages/Voluntarios';
import Login from './pages/Login';
import Admin from './pages/Admin';
import Mapa from './pages/Mapa';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/solicitar" element={<SolicitarAyuda />} />
            <Route path="/mapa" element={<Mapa />} />
            <Route path="/edificios" element={<Edificios />} />
            <Route path="/voluntarios" element={<Voluntarios />} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
