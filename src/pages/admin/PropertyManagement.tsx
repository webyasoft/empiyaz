import { useState } from 'react';
import { useProperty } from '../../hooks/useProperty';
import { useAuth } from '../../hooks/useAuth';
import { Navigate, Link } from 'react-router-dom';
import { 
  Building2, 
  Eye, 
  Edit, 
  Trash2, 
  ToggleLeft, 
  ToggleRight,
  Search,
  Filter,
  MapPin,
  Calendar,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Download
} from 'lucide-react';
import { PropertyType, SaleType } from '../../contexts/PropertyContext';

const PropertyManagement = () => {
  const { isAdmin } = useAuth();
  const { properties, updateProperty, deleteProperty, loadDemoData } = useProperty();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<PropertyType | ''>('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'PENDING' | 'SOLD'>('ALL');
  const [saleTypeFilter, setSaleTypeFilter] = useState<SaleType | ''>('');
  const [loading, setLoading] = useState<string | null>(null);

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  const filteredProperties = properties.filter(property => {
    let matches = true;
    
    if (searchTerm) {
      matches = matches && (
        property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.address.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (typeFilter) {
      matches = matches && property.propertyType === typeFilter;
    }
    
    if (statusFilter !== 'ALL') {
      matches = matches && property.status === statusFilter;
    }
    
    if (saleTypeFilter) {
      matches = matches && property.saleType === saleTypeFilter;
    }
    
    return matches;
  });

  const handleToggleStatus = async (propertyId: string) => {
    const property = properties.find(p => p.id === propertyId);
    if (!property) return;

    const newStatus = property.status === 'ACTIVE' ? 'PENDING' : 'ACTIVE';
    setLoading(propertyId);

    try {
      await updateProperty(propertyId, { status: newStatus });
      alert(`İlan ${newStatus === 'ACTIVE' ? 'yayına alındı' : 'yayından kaldırıldı'}!`);
    } catch (error) {
      console.error('Failed to update property status:', error);
      alert('İşlem başarısız!');
    } finally {
      setLoading(null);
    }
  };

  const handleDeleteProperty = async (propertyId: string) => {
    if (confirm('Bu ilanı kalıcı olarak silmek istediğinizden emin misiniz?')) {
      setLoading(propertyId);
      
      try {
        await deleteProperty(propertyId);
        alert('İlan başarıyla silindi!');
      } catch (error) {
        console.error('Failed to delete property:', error);
        alert('Silme işlemi başarısız!');
      } finally {
        setLoading(null);
      }
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Yayında
          </span>
        );
      case 'PENDING':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Beklemede
          </span>
        );
      case 'SOLD':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Satıldı
          </span>
        );
      default:
        return null;
    }
  };

  const getSaleTypeBadge = (saleType: SaleType) => {
    const saleTypeConfig = {
      'NORMAL': { color: 'bg-gray-100 text-gray-800', label: 'Normal' },
      'TAKAS': { color: 'bg-yellow-100 text-yellow-800', label: 'Takas' },
      'PAYLI': { color: 'bg-blue-100 text-blue-800', label: 'Paylı' },
      'ACIK_ARTIRMA': { color: 'bg-red-100 text-red-800', label: 'Açık Artırma' }
    };
    
    const config = saleTypeConfig[saleType];
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const activePropertiesCount = properties.filter(p => p.status === 'ACTIVE').length;
  const pendingPropertiesCount = properties.filter(p => p.status === 'PENDING').length;
  const soldPropertiesCount = properties.filter(p => p.status === 'SOLD').length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center">
            <Building2 className="w-8 h-8 mr-3 text-primary-600" />
            İlan Yönetimi
          </h1>
          <p className="text-gray-600 mt-1">
            Toplam {filteredProperties.length} ilan
            {pendingPropertiesCount > 0 && (
              <span className="ml-2 bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-sm font-medium">
                {pendingPropertiesCount} onay bekliyor
              </span>
            )}
          </p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => {
              if (confirm('Demo verileri yüklemek istediğinizden emin misiniz? Mevcut veriler silinecektir.')) {
                loadDemoData();
                alert('Demo verileri başarıyla yüklendi!');
              }
            }}
            className="btn-outline flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Demo Veri Yükle</span>
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-green-100 text-sm">Yayında</div>
              <div className="text-3xl font-bold">{activePropertiesCount}</div>
            </div>
            <CheckCircle className="w-8 h-8 text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-yellow-100 text-sm">Onay Bekliyor</div>
              <div className="text-3xl font-bold">{pendingPropertiesCount}</div>
            </div>
            <AlertTriangle className="w-8 h-8 text-yellow-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-blue-100 text-sm">Satıldı</div>
              <div className="text-3xl font-bold">{soldPropertiesCount}</div>
            </div>
            <Building2 className="w-8 h-8 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-purple-100 text-sm">Toplam Değer</div>
              <div className="text-2xl font-bold">
                {(properties.reduce((sum, p) => sum + p.price, 0) / 1000000).toFixed(1)}M
              </div>
              <div className="text-purple-200 text-xs">TL</div>
            </div>
            <DollarSign className="w-8 h-8 text-purple-200" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Search className="w-4 h-4 mr-2" />
              Arama
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="İlan başlığı, açıklama veya adres..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Filter className="w-4 h-4 mr-2" />
              Mülk Tipi
            </label>
            <select
              className="form-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as PropertyType | '')}
            >
              <option value="">Tüm Tipler</option>
              <option value="KONUT">Konut</option>
              <option value="ARSA">Arsa</option>
              <option value="TARLA">Tarla</option>
              <option value="IS_YERI">İş Yeri</option>
            </select>
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Filter className="w-4 h-4 mr-2" />
              Durum
            </label>
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
            >
              <option value="ALL">Tüm Durumlar</option>
              <option value="ACTIVE">Yayında</option>
              <option value="PENDING">Onay Bekliyor</option>
              <option value="SOLD">Satıldı</option>
            </select>
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Filter className="w-4 h-4 mr-2" />
              Satış Tipi
            </label>
            <select
              className="form-select"
              value={saleTypeFilter}
              onChange={(e) => setSaleTypeFilter(e.target.value as SaleType | '')}
            >
              <option value="">Tüm Tipler</option>
              <option value="NORMAL">Normal</option>
              <option value="TAKAS">Takas</option>
              <option value="PAYLI">Paylı</option>
              <option value="ACIK_ARTIRMA">Açık Artırma</option>
            </select>
          </div>
        </div>
      </div>

      {/* Properties Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  İlan
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Konum
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fiyat
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tip
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Durum
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  İşlemler
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredProperties.map((property) => (
                <tr key={property.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <img
                        src={property.images[0]}
                        alt={property.title}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900 max-w-xs truncate">
                          {property.title}
                        </div>
                        <div className="text-sm text-gray-500">
                          {property.size} m²
                          {property.roomCount && ` • ${property.roomCount}`}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-900">
                      <MapPin className="w-4 h-4 mr-1 text-gray-400" />
                      <div>
                        <div>{property.neighborhood}</div>
                        <div className="text-xs text-gray-500">{property.district}, {property.city}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {formatPrice(property.price)}
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatPrice(property.price / property.size)}/m²
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="space-y-1">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                        {property.propertyType}
                      </span>
                      {getSaleTypeBadge(property.saleType)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(property.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <Link
                        to={`/properties/${property.id}`}
                        className="text-blue-600 hover:text-blue-900"
                        title="Görüntüle"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      
                      <Link
                        to={`/properties/edit/${property.id}`}
                        className="text-indigo-600 hover:text-indigo-900"
                        title="Düzenle"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      
                      <button
                        onClick={() => handleToggleStatus(property.id)}
                        disabled={loading === property.id}
                        className={`${
                          property.status === 'ACTIVE' 
                            ? 'text-yellow-600 hover:text-yellow-900' 
                            : 'text-green-600 hover:text-green-900'
                        }`}
                        title={property.status === 'ACTIVE' ? 'Yayından Kaldır' : 'Yayına Al'}
                      >
                        {property.status === 'ACTIVE' ? (
                          <ToggleRight className="w-4 h-4" />
                        ) : (
                          <ToggleLeft className="w-4 h-4" />
                        )}
                      </button>
                      
                      <button
                        onClick={() => handleDeleteProperty(property.id)}
                        disabled={loading === property.id}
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

        {filteredProperties.length === 0 && (
          <div className="text-center py-12">
            <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              İlan bulunamadı
            </h3>
            <p className="text-gray-500">
              {searchTerm || typeFilter || statusFilter !== 'ALL' || saleTypeFilter 
                ? 'Filtreleri değiştirerek daha fazla sonuç bulabilirsiniz.' 
                : 'Henüz ilan eklenmemiş.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertyManagement;