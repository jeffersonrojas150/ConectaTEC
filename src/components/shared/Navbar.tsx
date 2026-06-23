import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import { Menu, X, LogOut, LayoutDashboard, Search, ChevronDown, UserCircle } from 'lucide-react';
import { LoginModal } from '../auth/LoginModal';
import { useAuth } from '../../context/AuthContext';
import logoConectaTec from '../../assets/logoConectaTec.jpeg';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [defaultUserType, setDefaultUserType] = useState<'student' | 'tutor'>('student');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const openLogin = (type: 'student' | 'tutor') => {
    setDefaultUserType(type);
    setLoginOpen(true);
  };

  const handleComoFunciona = (e: React.MouseEvent) => {
    e.preventDefault();
    if (window.location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById('como-funciona')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      document.getElementById('como-funciona')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate('/');
  };

  const roleLabel  = user?.role === 'tutor' ? 'Tutor' : 'Estudiante';
  const roleColor  = user?.role === 'tutor' ? 'text-[#F97316]' : 'text-[#1B4EBF]';
  const avatarBg   = user?.role === 'tutor' ? 'bg-[#F97316]' : 'bg-[#1B4EBF]';

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-center overflow-hidden">
              <img src={logoConectaTec} alt="ConectaTEC" className="w-7 h-7 object-contain" />
            </div>
            <span className="text-xl font-bold text-[#0F172A]">
              Conecta<span className="text-[#F97316]">TEC</span>
            </span>
          </Link>

          {/* Nav links — desktop, filtrados por rol */}
          <nav className="hidden md:flex items-center gap-7">
            {/* Cómo funciona — solo para guests y estudiantes */}
            {user?.role !== 'tutor' && (
              <a href="#como-funciona" onClick={handleComoFunciona} className="text-sm font-medium text-[#334155] hover:text-[#1B4EBF] transition-colors cursor-pointer">
                Cómo funciona
              </a>
            )}

            {/* Solo estudiantes (o sin sesión) ven Buscar tutor */}
            {(!user || user.role === 'student') && (
              <NavLink
                to="/buscar"
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${isActive ? 'text-[#1B4EBF]' : 'text-[#334155] hover:text-[#1B4EBF]'}`
                }
              >
                Buscar tutor
              </NavLink>
            )}

            {/* Solo tutores ven Panel */}
            {user?.role === 'tutor' && (
              <NavLink
                to="/panel"
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${isActive ? 'text-[#1B4EBF]' : 'text-[#334155] hover:text-[#1B4EBF]'}`
                }
              >
                Mi panel
              </NavLink>
            )}
          </nav>

          {/* Auth — desktop */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              // ── Usuario logueado ──
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(o => !o)}
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl hover:bg-[#F1F5F9] transition-colors"
                >
                  <div className={`w-8 h-8 rounded-full ${avatarBg} text-white text-xs font-bold flex items-center justify-center`}>
                    {user.initials}
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-semibold text-[#0F172A] leading-none">{user.name.split(' ')[0]}</div>
                    <div className={`text-xs font-medium ${roleColor} leading-none mt-0.5`}>{roleLabel}</div>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-[#94A3B8] transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-[#E2E8F0] rounded-2xl shadow-xl overflow-hidden z-50">
                    {/* Info usuario */}
                    <div className="px-4 py-3 border-b border-[#E2E8F0]">
                      <div className="text-sm font-bold text-[#0F172A]">{user.name}</div>
                      <div className="text-xs text-[#64748B] truncate">{user.email}</div>
                      <div className={`text-xs font-semibold mt-1 ${roleColor}`}>
                        {user.university} · {roleLabel}
                      </div>
                    </div>

                    {/* Acciones según rol */}
                    {user.role === 'tutor' && (
                      <>
                        <button
                          onClick={() => { navigate('/panel'); setDropdownOpen(false); }}
                          className="w-full flex items-center gap-2 px-4 py-3 text-sm text-[#334155] hover:bg-[#F8FAFC] transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4 text-[#1B4EBF]" />
                          Mi panel
                        </button>
                        <button
                          onClick={() => { navigate('/panel/perfil'); setDropdownOpen(false); }}
                          className="w-full flex items-center gap-2 px-4 py-3 text-sm text-[#334155] hover:bg-[#F8FAFC] transition-colors"
                        >
                          <UserCircle className="w-4 h-4 text-[#1B4EBF]" />
                          Mi perfil
                        </button>
                      </>
                    )}
                    {user.role === 'student' && (
                      <>
                        <button
                          onClick={() => { navigate('/estudiante'); setDropdownOpen(false); }}
                          className="w-full flex items-center gap-2 px-4 py-3 text-sm text-[#334155] hover:bg-[#F8FAFC] transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4 text-[#1B4EBF]" />
                          Mi espacio
                        </button>
                        <button
                          onClick={() => { navigate('/estudiante/perfil'); setDropdownOpen(false); }}
                          className="w-full flex items-center gap-2 px-4 py-3 text-sm text-[#334155] hover:bg-[#F8FAFC] transition-colors"
                        >
                          <UserCircle className="w-4 h-4 text-[#1B4EBF]" />
                          Mi perfil
                        </button>
                        <button
                          onClick={() => { navigate('/buscar'); setDropdownOpen(false); }}
                          className="w-full flex items-center gap-2 px-4 py-3 text-sm text-[#334155] hover:bg-[#F8FAFC] transition-colors"
                        >
                          <Search className="w-4 h-4 text-[#1B4EBF]" />
                          Buscar tutor
                        </button>
                      </>
                    )}

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-3 text-sm text-[#DC2626] hover:bg-[#FEF2F2] transition-colors border-t border-[#E2E8F0]"
                    >
                      <LogOut className="w-4 h-4" />
                      Cerrar sesión
                    </button>
                  </div>
                )}
              </div>
            ) : (
              // ── Sin sesión ──
              <>
                <button
                  onClick={() => openLogin('student')}
                  className="text-sm font-semibold text-[#1B4EBF] px-4 py-2 rounded-lg hover:bg-[#EEF4FF] transition-colors"
                >
                  Ingresar
                </button>
                <button
                  onClick={() => openLogin('tutor')}
                  className="text-sm font-semibold text-white bg-[#F97316] px-4 py-2 rounded-lg hover:bg-[#EA6C0A] transition-colors"
                >
                  Soy tutor
                </button>
              </>
            )}
          </div>

          {/* Hamburger — mobile */}
          <button onClick={() => setMenuOpen(o => !o)} className="md:hidden p-2 text-[#334155]">
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-[#E2E8F0] bg-white">
            <div className="px-4 py-3 flex flex-col gap-3">
              {user?.role !== 'tutor' && (
                <a href="#como-funciona" onClick={(e) => { setMenuOpen(false); handleComoFunciona(e); }} className="text-sm font-medium text-[#334155] cursor-pointer">
                  Cómo funciona
                </a>
              )}

              {(!user || user.role === 'student') && (
                <Link to="/buscar" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-[#334155]">
                  Buscar tutor
                </Link>
              )}

              {user?.role === 'tutor' && (
                <Link to="/panel" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-[#334155]">
                  Mi panel
                </Link>
              )}

              {user ? (
                <div className="pt-2 border-t border-[#E2E8F0]">
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`w-8 h-8 rounded-full ${avatarBg} text-white text-xs font-bold flex items-center justify-center`}>
                      {user.initials}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#0F172A]">{user.name}</div>
                      <div className={`text-xs font-medium ${roleColor}`}>{user.university} · {roleLabel}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => { handleLogout(); setMenuOpen(false); }}
                    className="flex items-center gap-2 text-sm font-semibold text-[#DC2626]"
                  >
                    <LogOut className="w-4 h-4" /> Cerrar sesión
                  </button>
                </div>
              ) : (
                <>
                  <button onClick={() => { setMenuOpen(false); openLogin('student'); }} className="text-left text-sm font-semibold text-[#1B4EBF]">
                    Ingresar
                  </button>
                  <button onClick={() => { setMenuOpen(false); openLogin('tutor'); }} className="text-left text-sm font-semibold text-[#F97316]">
                    Soy tutor
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <LoginModal
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
        defaultUserType={defaultUserType}
      />
    </>
  );
}
