import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, Tags, Users, LogOut, Settings, Menu, X, ClipboardList, ClipboardPlus, FileText, ArrowLeft } from 'lucide-react';
import { supabase } from '../supabaseClient';
import Login from './Login';
import './Admin.css';

const AdminLayout = () => {
  const location = useLocation();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async (e) => {
    e.preventDefault();
    await supabase.auth.signOut();
  };

  const closeMenu = () => setIsMobileMenuOpen(false);

  if (loading) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#000', color: '#fff' }}>Cargando...</div>;
  }

  if (!session) {
    return <Login onLogin={setSession} />;
  }

  return (
    <div className="admin-container">
      {/* Mobile Header */}
      <div className="admin-mobile-topbar">
        <div className="admin-brand-mobile">ESMA ADMIN</div>
        <button className="admin-mobile-toggle" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X size={24} color="#fff" /> : <Menu size={24} color="#fff" />}
        </button>
      </div>

      <aside className={`admin-sidebar ${isMobileMenuOpen ? 'open' : ''}`}>
        <div className="admin-brand">
          <h2>ESMA ADMIN</h2>
        </div>
        <nav className="admin-nav">
          <Link to="/admin" className={location.pathname === '/admin' ? 'active' : ''} onClick={closeMenu}>
            <LayoutDashboard size={20} /> Dashboard
          </Link>
          <Link to="/admin/armar-lista" className={location.pathname === '/admin/armar-lista' ? 'active' : ''} onClick={closeMenu}>
            <ClipboardPlus size={20} /> Armar Lista
          </Link>
          <Link to="/admin/lists" className={location.pathname === '/admin/lists' ? 'active' : ''} onClick={closeMenu}>
            <ClipboardList size={20} /> Listas de Equipos
          </Link>
          <Link to="/admin/products" className={location.pathname === '/admin/products' ? 'active' : ''} onClick={closeMenu}>
            <Package size={20} /> Productos
          </Link>
          <Link to="/admin/categories" className={location.pathname === '/admin/categories' ? 'active' : ''} onClick={closeMenu}>
            <Tags size={20} /> Categorías
          </Link>
          <Link to="/admin/teams" className={location.pathname === '/admin/teams' ? 'active' : ''} onClick={closeMenu}>
            <Users size={20} /> Equipos
          </Link>
          <Link to="/admin/quotes" className={location.pathname === '/admin/quotes' ? 'active' : ''} onClick={closeMenu}>
            <FileText size={20} /> Cotizaciones
          </Link>
          <Link to="/admin/settings" className={location.pathname === '/admin/settings' ? 'active' : ''} onClick={closeMenu}>
            <Settings size={20} /> Configuración
          </Link>
        </nav>
        <div className="admin-sidebar-footer">
          <a href="/" className="admin-back-store">
            <ArrowLeft size={20} /> Volver a la Tienda
          </a>
          <a href="#" className="admin-logout" onClick={handleLogout}>
            <LogOut size={20} /> Cerrar Sesión
          </a>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header admin-main-header">
          <h3>Panel de Administración</h3>
          <div style={{color: '#888', fontSize: '0.9rem', wordBreak: 'break-all'}}>{session.user.email}</div>
        </header>
        <div className="admin-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
