import { useState } from 'react';
import { usePages } from '../../contexts/PagesContext';
import { useAuth } from '../../hooks/useAuth';
import { Navigate } from 'react-router-dom';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  Save, 
  X, 
  FileText,
  Building2,
  Shield,
  BookOpen,
  Search,
  Filter
} from 'lucide-react';

const PageManagement = () => {
  const { isAdmin } = useAuth();
  const { pages, createPage, updatePage, deletePage, loading } = usePages();
  const [showForm, setShowForm] = useState(false);
  const [editingPage, setEditingPage] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    content: '',
    category: 'KURUMSAL' as 'KURUMSAL' | 'GUVENLIK' | 'REHBER',
    isActive: true,
    order: 1,
  });

  if (!isAdmin) {
    return <Navigate to="/\" replace />;
  }

  const filteredPages = pages.filter(page => {
    let matches = true;
    
    if (searchTerm) {
      matches = matches && (
        page.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        page.content.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (categoryFilter) {
      matches = matches && page.category === categoryFilter;
    }
    
    return matches;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingPage) {
        await updatePage(editingPage, formData);
      } else {
        await createPage(formData);
      }
      
      setShowForm(false);
      setEditingPage(null);
      setFormData({
        title: '',
        slug: '',
        content: '',
        category: 'KURUMSAL',
        isActive: true,
        order: 1,
      });
    } catch (error) {
      console.error('Failed to save page:', error);
    }
  };

  const handleEdit = (page: any) => {
    setFormData({
      title: page.title,
      slug: page.slug,
      content: page.content,
      category: page.category,
      isActive: page.isActive,
      order: page.order,
    });
    setEditingPage(page.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Bu sayfayı silmek istediğinizden emin misiniz?')) {
      try {
        await deletePage(id);
      } catch (error) {
        console.error('Failed to delete page:', error);
      }
    }
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ı/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'KURUMSAL':
        return <Building2 className="w-5 h-5" />;
      case 'GUVENLIK':
        return <Shield className="w-5 h-5" />;
      case 'REHBER':
        return <BookOpen className="w-5 h-5" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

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
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Sayfa Yönetimi</h1>
          <p className="text-gray-600 mt-1">
            Kurumsal sayfaları yönetin ve düzenleyin
          </p>
        </div>
        <button 
          onClick={() => {
            setShowForm(true);
            setEditingPage(null);
            setFormData({
              title: '',
              slug: '',
              content: '',
              category: 'KURUMSAL',
              isActive: true,
              order: 1,
            });
          }}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni Sayfa</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Search className="w-4 h-4 mr-2" />
              Arama
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="Sayfa başlığı veya içeriğinde ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Filter className="w-4 h-4 mr-2" />
              Kategori
            </label>
            <select
              className="form-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">Tüm Kategoriler</option>
              <option value="KURUMSAL">Kurumsal</option>
              <option value="GUVENLIK">Güvenlik</option>
              <option value="REHBER">Rehber</option>
            </select>
          </div>
        </div>
      </div>

      {/* Page Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold">
                {editingPage ? 'Sayfayı Düzenle' : 'Yeni Sayfa Oluştur'}
              </h2>
              <button 
                onClick={() => setShowForm(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="title" className="form-label">Sayfa Başlığı</label>
                  <input
                    type="text"
                    id="title"
                    className="form-input"
                    value={formData.title}
                    onChange={(e) => {
                      setFormData(prev => ({
                        ...prev,
                        title: e.target.value,
                        slug: generateSlug(e.target.value)
                      }));
                    }}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="slug" className="form-label">URL Slug</label>
                  <input
                    type="text"
                    id="slug"
                    className="form-input"
                    value={formData.slug}
                    onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    URL: /sayfa/{formData.slug}
                  </p>
                </div>

                <div>
                  <label htmlFor="category" className="form-label">Kategori</label>
                  <select
                    id="category"
                    className="form-select"
                    value={formData.category}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      category: e.target.value as 'KURUMSAL' | 'GUVENLIK' | 'REHBER'
                    }))}
                    required
                  >
                    <option value="KURUMSAL">Kurumsal</option>
                    <option value="GUVENLIK">Güvenlik</option>
                    <option value="REHBER">Rehber</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="order" className="form-label">Sıralama</label>
                  <input
                    type="number"
                    id="order"
                    className="form-input"
                    value={formData.order}
                    onChange={(e) => setFormData(prev => ({ ...prev, order: Number(e.target.value) }))}
                    min="1"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="content" className="form-label">Sayfa İçeriği</label>
                <textarea
                  id="content"
                  className="form-input min-h-[400px] font-mono text-sm"
                  value={formData.content}
                  onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                  placeholder="HTML içeriği buraya yazın..."
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  HTML etiketleri kullanabilirsiniz (h2, h3, p, ul, li, strong, em, vb.)
                </p>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isActive"
                  className="form-checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                />
                <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
                  Sayfa aktif
                </label>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="btn-outline"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="btn-primary flex items-center space-x-2"
                  disabled={loading}
                >
                  <Save className="w-4 h-4" />
                  <span>{loading ? 'Kaydediliyor...' : 'Kaydet'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pages List */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Sayfa
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Kategori
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Durum
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Son Güncelleme
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  İşlemler
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPages.map((page) => (
                <tr key={page.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{page.title}</div>
                      <div className="text-sm text-gray-500">/sayfa/{page.slug}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(page.category)}`}>
                        {getCategoryIcon(page.category)}
                        <span className="ml-1">{getCategoryLabel(page.category)}</span>
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      page.isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {page.isActive ? 'Aktif' : 'Pasif'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(page.updatedAt).toLocaleDateString('tr-TR')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <a
                        href={`/sayfa/${page.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-900"
                        title="Sayfayı Görüntüle"
                      >
                        <Eye className="w-4 h-4" />
                      </a>
                      <button
                        onClick={() => handleEdit(page)}
                        className="text-indigo-600 hover:text-indigo-900"
                        title="Düzenle"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(page.id)}
                        className="text-red-600 hover:text-red-900"
                        title="Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredPages.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Sayfa bulunamadı
            </h3>
            <p className="text-gray-500">
              {searchTerm || categoryFilter ? 'Filtreleri değiştirerek daha fazla sonuç bulabilirsiniz.' : 'Henüz sayfa eklenmemiş.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PageManagement;