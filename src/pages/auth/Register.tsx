import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phoneNumber: '',
    companyName: '',
  });
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    try {
      await register(formData);
      navigate('/');
    } catch (err) {
      setError('Kayıt başarısız. Lütfen tekrar deneyin.');
    }
  };

  return (
    <div className="bg-white py-8 px-4 shadow-lg rounded-lg sm:px-10">
      <form className="space-y-6" onSubmit={handleSubmit}>
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
            {error}
          </div>
        )}
        
        <div>
          <label htmlFor="name" className="form-label">
            Ad Soyad
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            className="form-input"
            value={formData.name}
            onChange={handleChange}
          />
        </div>

        <div>
          <label htmlFor="email" className="form-label">
            E-posta Adresi
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="form-input"
            value={formData.email}
            onChange={handleChange}
          />
        </div>

        <div>
          <label htmlFor="password" className="form-label">
            Şifre
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            className="form-input"
            value={formData.password}
            onChange={handleChange}
          />
        </div>

        <div>
          <label htmlFor="phoneNumber" className="form-label">
            Telefon Numarası
          </label>
          <input
            id="phoneNumber"
            name="phoneNumber"
            type="tel"
            required
            className="form-input"
            value={formData.phoneNumber}
            onChange={handleChange}
          />
        </div>

        <div>
          <label htmlFor="companyName" className="form-label">
            Firma Adı
          </label>
          <input
            id="companyName"
            name="companyName"
            type="text"
            required
            className="form-input"
            value={formData.companyName}
            onChange={handleChange}
          />
        </div>

        <div>
          <button type="submit" className="w-full btn-primary" disabled={loading}>
            {loading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Kayıt Yapılıyor...</span>
              </div>
            ) : (
              'Kayıt Ol'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Register;