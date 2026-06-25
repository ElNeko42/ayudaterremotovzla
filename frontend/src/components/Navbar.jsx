import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import VE from 'country-flag-icons/react/3x2/VE';

const links = [
  { to: '/', label: 'Inicio' },
  { to: '/solicitar', label: 'Pedir Ayuda' },
  { to: '/mapa', label: '🗺️ Mapa' },
  { to: '/edificios', label: 'Edificios' },
  { to: '/voluntarios', label: 'Voluntarios' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { user, logout } = useAuth();

  return (
    <nav className="bg-red-600 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg leading-tight">
            <VE className="w-8 rounded-sm shadow-sm shrink-0" title="Venezuela" />
            <span>AyudaTerremotoVzla</span>
          </Link>
          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {links.map(l => (
              <Link key={l.to} to={l.to}
                className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${pathname === l.to ? 'bg-red-800' : 'hover:bg-red-700'}`}>
                {l.label}
              </Link>
            ))}
            {user && (
              <>
                <Link to="/admin" className="px-3 py-1.5 rounded text-sm font-medium hover:bg-red-700">Admin</Link>
                <button onClick={logout} className="ml-2 px-3 py-1.5 bg-red-800 rounded text-sm font-medium hover:bg-red-900">Salir</button>
              </>
            )}
          </div>
          {/* Mobile burger */}
          <button onClick={() => setOpen(!open)} className="md:hidden p-2">
            <div className="w-5 h-0.5 bg-white mb-1"></div>
            <div className="w-5 h-0.5 bg-white mb-1"></div>
            <div className="w-5 h-0.5 bg-white"></div>
          </button>
        </div>
      </div>
      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-red-700 px-4 pb-3">
          {links.map(l => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)}
              className="block py-2 text-sm font-medium border-b border-red-600">
              {l.label}
            </Link>
          ))}
          {user && (
            <>
              <Link to="/admin" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium border-b border-red-600">Admin</Link>
              <button onClick={() => { logout(); setOpen(false); }} className="block py-2 text-sm font-medium text-yellow-300">Cerrar sesión</button>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
