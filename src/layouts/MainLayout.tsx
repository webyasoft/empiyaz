import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  LayoutGrid,
  Building2,
  MessagesSquare,
  LineChart,
  Globe2,
  Search,
  Calculator,
  BellRing,
  Users2,
  MapPin,
  UserCircle2,
  Menu,
  X,
  ArrowLeftRight,
  Gavel,
  Share2,
  Minus,
  HelpCircle,
  Megaphone,
  Settings,
  FileText
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';

const MainLayout = () => {
  const { user, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // General platform sections
  const generalNavigation = [
    { name: 'Ana Sayfa', href: '/', icon: LayoutGrid },
    { name: 'Emlak Havuzu', href: '/properties', icon: Building2 },
    { name: 'Acil Aranan Mülkler', href: '/requests', icon: Search },
    { name: 'Rayiç Talepleri', href: '/price-estimation', icon: Calculator, hasBlinkingSignal: true },
    { name: 'İstatistikler', href: '/statistics', icon: LineChart },
    { name: 'Harita', href: '/map', icon: Globe2 },
    { name: 'Satış Bildirimleri', href: '/sale-notifications', icon: BellRing },
    { name: 'Duyurular', href: '/announcements', icon: Megaphone },
    { name: 'Emlak Ofis Rehberi', href: '/agent-directory', icon: Users2 },
  ];

  // Personal user sections
  const personalNavigation = [
    { name: 'Profil', href: '/profile', icon: UserCircle2 },
    { name: 'Mesajlar', href: '/messages', icon: MessagesSquare },
    { name: 'Destek', href: '/support', icon: HelpCircle },
    { name: 'Alınan Takas Teklifleri', href: '/exchange-offers', icon: ArrowLeftRight },
    { name: 'Alınan Açık Artırma Teklifleri', href: '/auction-bids', icon: Gavel },
    { name: 'Alınan Paylı Satış Teklifleri', href: '/shared-sale-offers', icon: Share2 },
  ];

  // Admin sections
  const adminNavigation = isAdmin ? [
    { name: 'Sayfa Yönetimi', href: '/admin/pages', icon: FileText },
    { name: 'Kullanıcı Yönetimi', href: '/admin/users', icon: Users2 },
    { name: 'İlan Yönetimi', href: '/admin/properties', icon: Building2 },
    { name: 'Adres Yönetimi', href: '/admin/addresses', icon: MapPin },
  ] : [];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white shadow-md">
        <div className="flex items-center justify-between p-4">
          <h1 className="text-xl font-bold text-gray-900">Kahta Emlakçılar Derneği</h1>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <div className={`
          fixed lg:static inset-0 z-40
          transform lg:transform-none transition-transform duration-300
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          w-64 bg-white shadow-lg min-h-screen
        `}>
          <div className="flex flex-col h-full">
            <div className="hidden lg:flex items-center justify-center h-16 px-4">
              <h1 className="text-xl font-bold text-gray-900">Kahta Emlakçılar Derneği</h1>
            </div>
            
            <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
              {/* General Platform Sections */}
              <div className="mb-6">
                <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Platform
                </div>
                {generalNavigation.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 group relative ${
                        isActive
                          ? 'bg-primary-50 text-primary-600'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Icon className={`w-5 h-5 mr-3 transition-transform duration-200 group-hover:scale-110 ${
                        isActive ? 'text-primary-600' : 'text-gray-400 group-hover:text-gray-900'
                      }`} />
                      <span className="flex-1">{item.name}</span>
                      
                      {/* Blinking Signal for Rayiç Talepleri */}
                      {item.hasBlinkingSignal && (
                        <div className="relative">
                          <div className="w-2 h-2 bg-red-500 rounded-full animate-ping"></div>
                          <div className="absolute inset-0 w-2 h-2 bg-red-600 rounded-full"></div>
                        </div>
                      )}
                      
                      {item.name === 'Satış Bildirimleri' && (
                        <span className="bg-red-100 text-red-600 px-2 py-1 rounded-full text-xs">
                          2
                        </span>
                      )}
                      {item.name === 'Duyurular' && (
                        <span className="bg-orange-100 text-orange-600 px-2 py-1 rounded-full text-xs">
                          3
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>

              {/* Divider */}
              <div className="px-3 py-2">
                <div className="border-t border-gray-200"></div>
              </div>

              {/* Personal User Sections */}
              <div className="mb-6">
                <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center">
                  <UserCircle2 className="w-4 h-4 mr-2" />
                  Emlak Ofisi İşlemleri
                </div>
                {personalNavigation.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 group ${
                        isActive
                          ? 'bg-blue-50 text-blue-600 border-l-4 border-blue-600'
                          : 'text-gray-600 hover:bg-blue-50 hover:text-blue-700 hover:border-l-4 hover:border-blue-300'
                      }`}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Icon className={`w-5 h-5 mr-3 transition-transform duration-200 group-hover:scale-110 ${
                        isActive ? 'text-blue-600' : 'text-gray-400 group-hover:text-blue-600'
                      }`} />
                      <span className="flex-1">{item.name}</span>
                      {item.name === 'Mesajlar' && (
                        <span className="bg-primary-100 text-primary-600 px-2 py-1 rounded-full text-xs">
                          3
                        </span>
                      )}
                      {item.name === 'Destek' && (
                        <span className="bg-green-100 text-green-600 px-2 py-1 rounded-full text-xs">
                          1
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>

              {/* Admin Sections */}
              {isAdmin && adminNavigation.length > 0 && (
                <>
                  <div className="px-3 py-2">
                    <div className="border-t border-gray-200"></div>
                  </div>
                  
                  <div>
                    <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center">
                      <Settings className="w-4 h-4 mr-2" />
                      Yönetim Paneli
                    </div>
                    {adminNavigation.map((item) => {
                      const Icon = item.icon;
                      const isActive = location.pathname === item.href;
                      return (
                        <Link
                          key={item.name}
                          to={item.href}
                          className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 group ${
                            isActive
                              ? 'bg-purple-50 text-purple-600 border-l-4 border-purple-600'
                              : 'text-gray-600 hover:bg-purple-50 hover:text-purple-700 hover:border-l-4 hover:border-purple-300'
                          }`}
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          <Icon className={`w-5 h-5 mr-3 transition-transform duration-200 group-hover:scale-110 ${
                            isActive ? 'text-purple-600' : 'text-gray-400 group-hover:text-purple-600'
                          }`} />
                          <span className="flex-1">{item.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                </>
              )}
            </nav>

            <div className="p-4 border-t bg-gray-50">
              <div className="flex items-center space-x-3">
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-10 h-10 rounded-full"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {user.companyName}
                  </p>
                </div>
                <button
                  onClick={() => {
                    if (confirm('Çıkış yapmak istediğinizden emin misiniz?')) {
                      logout();
                    }
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  title="Çıkış Yap"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 2v2a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2h6a2 2 0 012 2v2" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Overlay */}
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/20 z-30 lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}

        {/* Main content */}
        <div className="flex-1">
          <div className="py-6 px-8 mt-16 lg:mt-0">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainLayout;