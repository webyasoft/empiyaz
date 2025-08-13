import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Shield, Eye, EyeOff, User } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      await login(email, password);
      
      // Admin kullanıcıları admin paneline yönlendir
      if (isAdminMode) {
        navigate('/admin/pages');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError('Giriş başarısız. Lütfen bilgilerinizi kontrol edin.');
    } finally {
      setLoading(false);
    }
  };

  // Demo credentials
  const demoCredentials = isAdminMode ? [
    {
      email: 'admin@webyasoft.com',
      password: 'webyasoft2024!',
      role: 'Sistem Yöneticisi'
    }
  ] : [];

  const fillDemoCredentials = (email: string, password: string) => {
    setEmail(email);
    setPassword(password);
  };

  return (
    <div className={`py-8 px-4 shadow-lg rounded-lg sm:px-10 transition-all duration-300 ${
      isAdminMode 
        ? 'bg-gradient-to-br from-gray-900 to-blue-900 text-white' 
        : 'bg-white'
    }`}>
      {/* Mode Toggle */}
      <div className="flex justify-center mb-6">
        <div className="bg-gray-100 p-1 rounded-lg flex">
          <button
            type="button"
            onClick={() => {
              setIsAdminMode(false);
              setEmail('');
              setPassword('');
              setError('');
            }}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all ${
              !isAdminMode 
                ? 'bg-white text-gray-900 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Üye Girişi</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIsAdminMode(true);
              setEmail('');
              setPassword('');
              setError('');
            }}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all ${
              isAdminMode 
                ? 'bg-gray-800 text-white shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Yönetici Girişi</span>
          </button>
        </div>
      </div>

      {/* Demo Credentials */}
      <div className={`rounded-lg p-4 border mb-6 ${
        isAdminMode 
          ? 'bg-white/10 border-white/20' 
          : 'bg-blue-50 border-blue-200'
      }`}>
        <h3 className={`font-medium mb-3 flex items-center ${
          isAdminMode ? 'text-white' : 'text-blue-900'
        }`}>
          {isAdminMode ? <Shield className="w-4 h-4 mr-2" /> : <User className="w-4 h-4 mr-2" />}
          Demo Giriş Bilgileri
        </h3>
        <div className="space-y-2">
          {demoCredentials.map((cred, index) => (
            <button
              key={index}
              type="button"
              onClick={() => fillDemoCredentials(cred.email, cred.password)}
              className={`w-full text-left p-3 rounded-lg border transition-colors ${
                isAdminMode 
                  ? 'bg-white/5 hover:bg-white/10 border-white/10 text-white' 
                  : 'bg-white hover:bg-blue-50 border-blue-100'
              }`}
            >
              <div className={`text-sm font-medium ${isAdminMode ? 'text-white' : 'text-blue-900'}`}>
                {cred.role}
              </div>
              <div className={`text-xs ${isAdminMode ? 'text-blue-200' : 'text-blue-700'}`}>
                {cred.email}
              </div>
              <div className={`text-xs ${isAdminMode ? 'text-blue-300' : 'text-blue-600'}`}>
                Şifre: {cred.password}
              </div>
            </button>
          ))}
        </div>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit}>
        {error && (
          <div className={`border px-4 py-3 rounded ${
            isAdminMode 
              ? 'bg-red-500/20 border-red-400/30 text-red-200' 
              : 'bg-red-50 border-red-200 text-red-600'
          }`}>
            {error}
          </div>
        )}
        
        <div>
          <label htmlFor="email" className={`form-label ${isAdminMode ? 'text-white' : ''}`}>
            E-posta Adresi
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className={`form-input ${
              isAdminMode 
                ? 'bg-white/10 border-white/20 text-white placeholder-blue-200 focus:ring-blue-400 focus:border-transparent' 
                : ''
            }`}
            placeholder={isAdminMode ? 'admin@webyasoft.com' : 'ornek@emlak.com'}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="password" className={`form-label ${isAdminMode ? 'text-white' : ''}`}>
            Şifre
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              className={`form-input pr-12 ${
                isAdminMode 
                  ? 'bg-white/10 border-white/20 text-white placeholder-blue-200 focus:ring-blue-400 focus:border-transparent' 
                  : ''
              }`}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className={`absolute right-3 top-1/2 -translate-y-1/2 transition-colors ${
                isAdminMode 
                  ? 'text-blue-200 hover:text-white' 
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div>
          <button 
            type="submit" 
            disabled={loading}
            className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
              isAdminMode
                ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-gray-900'
                : 'btn-primary'
            }`}
          >
            {loading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Giriş Yapılıyor...</span>
              </div>
            ) : (
              <>
                {isAdminMode ? 'Yönetim Paneline Giriş' : 'Giriş Yap'}
              </>
            )}
          </button>
        </div>
      </form>

      {/* Security Notice for Admin Mode */}
      {isAdminMode && (
        <div className="mt-6 text-center">
          <p className="text-blue-200 text-xs">
            Bu alan sadece yetkili yöneticiler içindir. 
            Tüm giriş denemeleri kayıt altına alınmaktadır.
          </p>
        </div>
      )}
    </div>
  );
};

export default Login;