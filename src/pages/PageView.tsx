import { useParams, Navigate } from 'react-router-dom';
import { usePages } from '../contexts/PagesContext';
import { Calendar, User, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const PageView = () => {
  const { slug } = useParams<{ slug: string }>();
  const { getPageBySlug } = usePages();

  if (!slug) {
    return <Navigate to="/\" replace />;
  }

  const page = getPageBySlug(slug);

  if (!page) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
          <p className="text-xl text-gray-600 mb-8">Sayfa bulunamadı</p>
          <Link to="/" className="btn-primary">
            Ana Sayfaya Dön
          </Link>
        </div>
      </div>
    );
  }

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'KURUMSAL':
        return 'Kurumsal';
      case 'GUVENLIK':
        return 'Güvenlik';
      case 'REHBER':
        return 'Rehber';
      default:
        return category;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'KURUMSAL':
        return 'bg-blue-100 text-blue-800';
      case 'GUVENLIK':
        return 'bg-red-100 text-red-800';
      case 'REHBER':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Geri Dön Butonu */}
        <div className="mb-8">
          <Link
            to="/"
            className="inline-flex items-center text-primary-600 hover:text-primary-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Ana Sayfaya Dön
          </Link>
        </div>

        {/* Sayfa İçeriği */}
        <article className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Başlık Bölümü */}
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-8 py-12 border-b">
            <div className="flex items-center space-x-3 mb-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(page.category)}`}>
                {getCategoryLabel(page.category)}
              </span>
            </div>
            
            <h1 className="text-4xl font-bold text-gray-900 mb-6 leading-tight">
              {page.title}
            </h1>
            
            <div className="flex items-center space-x-6 text-gray-600">
              <div className="flex items-center space-x-2">
                <Calendar className="w-5 h-5" />
                <span className="text-sm">
                  Son güncelleme: {new Date(page.updatedAt).toLocaleDateString('tr-TR', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <User className="w-5 h-5" />
                <span className="text-sm">Webyasoft</span>
              </div>
            </div>
          </div>

          {/* İçerik Bölümü */}
          <div className="px-8 py-12">
            <div 
              className="prose prose-lg max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-p:leading-relaxed prose-a:text-primary-600 prose-a:no-underline hover:prose-a:underline prose-strong:text-gray-900 prose-ul:text-gray-700 prose-ol:text-gray-700 prose-li:text-gray-700"
              dangerouslySetInnerHTML={{ __html: page.content }}
            />
          </div>

          {/* Alt Bilgi */}
          <div className="bg-gray-50 px-8 py-6 border-t">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Bu sayfa {new Date(page.createdAt).toLocaleDateString('tr-TR')} tarihinde oluşturulmuştur.
              </div>
              <div className="text-sm text-gray-600">
                Kategori: <span className="font-medium">{getCategoryLabel(page.category)}</span>
              </div>
            </div>
          </div>
        </article>

        {/* İlgili Sayfalar */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            {getCategoryLabel(page.category)} Kategorisindeki Diğer Sayfalar
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Bu bölüm aynı kategorideki diğer sayfaları gösterebilir */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PageView;