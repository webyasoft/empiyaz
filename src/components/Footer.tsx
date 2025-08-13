import { Link } from 'react-router-dom';
import { usePages } from '../contexts/PagesContext';
import { Building2, Shield, BookOpen, Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  const { getPagesByCategory } = usePages();

  const corporatePages = getPagesByCategory('KURUMSAL');
  const securityPages = getPagesByCategory('GUVENLIK');
  const guidePages = getPagesByCategory('REHBER');

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Logo ve Açıklama */}
          <div className="lg:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <Building2 className="w-8 h-8 text-primary-400" />
              <span className="text-xl font-bold">Webyasoft</span>
            </div>
            <p className="text-gray-300 mb-6 leading-relaxed">
              Emlak sektörüne yönelik modern ve güvenilir yazılım çözümleri. 
              Kahta Emlakçılar Derneği üyeleri için özel olarak geliştirilmiş platform.
            </p>
            
            {/* İletişim Bilgileri */}
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <MapPin className="w-5 h-5 text-primary-400 flex-shrink-0" />
                <span className="text-gray-300 text-sm">
                  Teknoloji Geliştirme Bölgesi, Çankaya/Ankara
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-primary-400 flex-shrink-0" />
                <span className="text-gray-300 text-sm">+90 312 123 45 67</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-primary-400 flex-shrink-0" />
                <span className="text-gray-300 text-sm">info@webyasoft.com</span>
              </div>
            </div>
          </div>

          {/* Kurumsal Sayfalar */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Building2 className="w-5 h-5 mr-2 text-primary-400" />
              Kurumsal
            </h3>
            <ul className="space-y-3">
              {corporatePages.map((page) => (
                <li key={page.id}>
                  <Link
                    to={`/sayfa/${page.slug}`}
                    className="text-gray-300 hover:text-white transition-colors duration-200 text-sm"
                  >
                    {page.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Güvenlik Sayfaları */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Shield className="w-5 h-5 mr-2 text-primary-400" />
              Güvenlik
            </h3>
            <ul className="space-y-3">
              {securityPages.map((page) => (
                <li key={page.id}>
                  <Link
                    to={`/sayfa/${page.slug}`}
                    className="text-gray-300 hover:text-white transition-colors duration-200 text-sm"
                  >
                    {page.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Rehber Sayfaları */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <BookOpen className="w-5 h-5 mr-2 text-primary-400" />
              Rehber
            </h3>
            <ul className="space-y-3">
              {guidePages.map((page) => (
                <li key={page.id}>
                  <Link
                    to={`/sayfa/${page.slug}`}
                    className="text-gray-300 hover:text-white transition-colors duration-200 text-sm"
                  >
                    {page.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Alt Çizgi ve Telif Hakkı */}
        <div className="border-t border-gray-800 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-gray-400 text-sm mb-4 md:mb-0">
              © 2024 Webyasoft. Tüm hakları saklıdır.
            </div>
            <div className="text-gray-400 text-sm">
              İşbu yazılım Webyasoft tarafından Yalçın Akarslan web kurgu uzmanlığıyla hazırlanmıştır.
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;