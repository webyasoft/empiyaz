import { useState } from 'react';
import { useProperty } from '../hooks/useProperty';
import { useAuth } from '../hooks/useAuth';
import { Bell, MapPin, Calendar, X, Plus, MessageSquare, Phone, Mail, TrendingUp, BarChart3, ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import { PropertyType } from '../contexts/PropertyContext';
import { useNavigate } from 'react-router-dom';
import AddressSelect from '../components/AddressSelect';
import MapCoordinatePicker from '../components/MapCoordinatePicker';

const SaleNotifications = () => {
  const { saleNotifications, createSaleNotification } = useProperty();
  const { getAllUsers } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState<PropertyType | ''>('');
  const [dateFilter, setDateFilter] = useState<'ALL' | 'THIS_MONTH' | 'LAST_MONTH'>('ALL');
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [selectedCoordinates, setSelectedCoordinates] = useState<{ lat: number; lng: number } | null>(null);
  const [formData, setFormData] = useState({
    city: '',
    district: '',
    neighborhood: '',
    address: ''
  });
  const navigate = useNavigate();
  const itemsPerPage = 6;
  const allUsers = getAllUsers();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const form = new FormData(e.currentTarget);
    
    if (!selectedCoordinates) {
      alert('Lütfen haritadan konum seçiniz!');
      setLoading(false);
      return;
    }
    
    try {
      await createSaleNotification({
        agentId: '1',
        propertyType: form.get('propertyType') as PropertyType,
        address: formData.address,
        coordinates: selectedCoordinates,
        price: Number(form.get('price')),
        size: Number(form.get('size')),
        rooms: form.get('rooms') ? Number(form.get('rooms')) : undefined,
        description: form.get('description') as string,
        saleDate: form.get('saleDate') as string,
      });
      setShowForm(false);
      setSelectedCoordinates(null);
      setFormData({ city: '', district: '', neighborhood: '', address: '' });
      setCurrentPage(1); // Reset to first page after adding new notification
      
      // Show success message with statistics impact
      alert('Satış bildirimi başarıyla eklendi! Bu bildirim istatistiklere otomatik olarak yansıtılacaktır.');
    } catch (error) {
      console.error('Failed to create sale notification:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCoordinateSelect = (lat: number, lng: number) => {
    setSelectedCoordinates({ lat, lng });
  };

  const handleSendMessage = (agentId: string) => {
    navigate(`/messages?contact=${agentId}`);
  };

  // Filter notifications
  const filteredNotifications = saleNotifications.filter(notification => {
    let matches = true;
    
    if (typeFilter) {
      matches = matches && notification.propertyType === typeFilter;
    }
    
    if (dateFilter !== 'ALL') {
      const notificationDate = new Date(notification.saleDate);
      const now = new Date();
      const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      
      if (dateFilter === 'THIS_MONTH') {
        matches = matches && notificationDate >= thisMonth;
      } else if (dateFilter === 'LAST_MONTH') {
        matches = matches && notificationDate >= lastMonth && notificationDate < thisMonth;
      }
    }
    
    return matches;
  });

  // Calculate pagination
  const totalPages = Math.ceil(filteredNotifications.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentNotifications = filteredNotifications.slice(startIndex, endIndex);

  // Generate page numbers
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  };

  // Calculate statistics from sale notifications
  const calculateStatistics = () => {
    const totalSales = saleNotifications.length;
    const totalVolume = saleNotifications.reduce((sum, sale) => sum + sale.price, 0);
    const averagePrice = totalSales > 0 ? totalVolume / totalSales : 0;
    
    // Group by property type
    const byPropertyType = saleNotifications.reduce((acc, sale) => {
      acc[sale.propertyType] = (acc[sale.propertyType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Calculate monthly sales
    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    
    const thisMonthSales = saleNotifications.filter(sale => 
      new Date(sale.saleDate) >= thisMonth
    ).length;
    
    const lastMonthSales = saleNotifications.filter(sale => {
      const saleDate = new Date(sale.saleDate);
      return saleDate >= lastMonth && saleDate < thisMonth;
    }).length;

    const monthlyGrowth = lastMonthSales > 0 ? ((thisMonthSales - lastMonthSales) / lastMonthSales) * 100 : 0;

    return {
      totalSales,
      totalVolume,
      averagePrice,
      byPropertyType,
      thisMonthSales,
      lastMonthSales,
      monthlyGrowth
    };
  };

  const stats = calculateStatistics();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Satış Bildirimleri</h1>
          <p className="text-gray-600 mt-1">
            Toplam {filteredNotifications.length} bildirim • Sayfa {currentPage} / {totalPages}
          </p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni Bildirim</span>
        </button>
      </div>

      {/* Statistics Impact Notice */}
      <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-blue-900 mb-2 flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              İstatistik Entegrasyonu
            </h2>
            <p className="text-blue-700">
              Eklediğiniz satış bildirimleri otomatik olarak bölgesel istatistiklere yansıtılır ve 
              piyasa analizi hesaplamalarında kullanılır.
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-blue-900">{stats.totalSales}</div>
            <div className="text-sm text-blue-700">Toplam Bildirim</div>
          </div>
        </div>
      </div>

      {/* Sales Statistics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-green-100 text-sm">Toplam Satış</div>
              <div className="text-3xl font-bold">{stats.totalSales}</div>
            </div>
            <Bell className="w-8 h-8 text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-blue-100 text-sm">Satış Hacmi</div>
              <div className="text-2xl font-bold">
                {stats.totalVolume >= 1000000 
                  ? `${(stats.totalVolume / 1000000).toFixed(1)}M` 
                  : `${(stats.totalVolume / 1000).toFixed(0)}K`}
              </div>
              <div className="text-blue-200 text-xs">TL</div>
            </div>
            <TrendingUp className="w-8 h-8 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-purple-100 text-sm">Ortalama Fiyat</div>
              <div className="text-2xl font-bold">
                {stats.averagePrice >= 1000000 
                  ? `${(stats.averagePrice / 1000000).toFixed(1)}M` 
                  : `${(stats.averagePrice / 1000).toFixed(0)}K`}
              </div>
              <div className="text-purple-200 text-xs">TL</div>
            </div>
            <BarChart3 className="w-8 h-8 text-purple-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-orange-100 text-sm">Bu Ay</div>
              <div className="text-3xl font-bold">{stats.thisMonthSales}</div>
              <div className="text-orange-200 text-xs">
                {stats.monthlyGrowth >= 0 ? '+' : ''}{stats.monthlyGrowth.toFixed(1)}% değişim
              </div>
            </div>
            <Calendar className="w-8 h-8 text-orange-200" />
          </div>
        </div>
      </div>

      {/* Property Type Distribution */}
      {Object.keys(stats.byPropertyType).length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4">Mülk Tipi Dağılımı</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(stats.byPropertyType).map(([type, count]) => (
              <div key={type} className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-primary-600">{count}</div>
                <div className="text-sm text-gray-600">{type}</div>
                <div className="text-xs text-gray-500">
                  %{((count / stats.totalSales) * 100).toFixed(1)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium text-gray-700 flex items-center">
            <Filter className="w-4 h-4 mr-2" />
            Filtrele:
          </span>
          <div className="flex space-x-4">
            <select
              className="form-select"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as PropertyType | '');
                setCurrentPage(1);
              }}
            >
              <option value="">Tüm Türler</option>
              <option value="KONUT">Konut</option>
              <option value="ARSA">Arsa</option>
              <option value="TARLA">Tarla</option>
              <option value="IS_YERI">İş Yeri</option>
            </select>
            
            <select
              className="form-select"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value as 'ALL' | 'THIS_MONTH' | 'LAST_MONTH');
                setCurrentPage(1);
              }}
            >
              <option value="ALL">Tüm Zamanlar</option>
              <option value="THIS_MONTH">Bu Ay</option>
              <option value="LAST_MONTH">Geçen Ay</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Summary */}
      {(typeFilter || dateFilter !== 'ALL') && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center">
            <Filter className="w-5 h-5 text-blue-600 mr-2" />
            <span className="text-blue-800">
              <strong>{filteredNotifications.length}</strong> bildirim filtreleme sonucu gösteriliyor 
              (toplam <strong>{saleNotifications.length}</strong> bildirimden)
            </span>
          </div>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold">Yeni Satış Bildirimi</h2>
              <button 
                onClick={() => setShowForm(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Form Notice */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-center text-blue-800">
                <BarChart3 className="w-5 h-5 mr-2" />
                <span className="text-sm font-medium">
                  Bu bildirim otomatik olarak bölgesel istatistiklere dahil edilecektir
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="propertyType" className="form-label">Mülk Tipi</label>
                <select id="propertyType" name="propertyType" required className="form-select">
                  <option value="KONUT">Konut</option>
                  <option value="ARSA">Arsa</option>
                  <option value="TARLA">Tarla</option>
                  <option value="IS_YERI">İş Yeri</option>
                </select>
              </div>

              {/* Adres Seçimi */}
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center">
                  <MapPin className="w-5 h-5 mr-2" />
                  Konum Bilgileri
                </h3>
                <AddressSelect
                  onAddressChange={(address) => {
                    setFormData(prev => ({
                      ...prev,
                      city: address.city,
                      district: address.district,
                      neighborhood: address.neighborhood,
                      address: `${address.neighborhood}, ${address.district}, ${address.city}`
                    }));
                  }}
                  initialValues={{}}
                />
                <div className="text-xs text-blue-600 mt-2">
                  Bu konum bilgisi bölgesel istatistiklerde kullanılacaktır
                </div>
              </div>

              {/* Harita Koordinat Seçici */}
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-green-900 flex items-center">
                      <MapPin className="w-5 h-5 mr-2" />
                      Harita Konumu
                    </h3>
                    <p className="text-sm text-green-700 mt-1">
                      Haritadan konum seçerek otomatik koordinat belirleme
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowMapPicker(true)}
                    className="btn-primary flex items-center space-x-2"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>Haritadan Seç</span>
                  </button>
                </div>

                {selectedCoordinates ? (
                  <div className="bg-white p-4 rounded-lg border border-green-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium text-green-700 mb-1">✓ Konum Seçildi</div>
                        <div className="text-xs text-gray-600">
                          <div>Enlem: {selectedCoordinates.lat.toFixed(6)}</div>
                          <div>Boylam: {selectedCoordinates.lng.toFixed(6)}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedCoordinates(null)}
                        className="text-red-600 hover:text-red-700 text-sm"
                      >
                        Temizle
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-center text-yellow-800">
                      <MapPin className="w-5 h-5 mr-2" />
                      <span className="text-sm font-medium">
                        Konum seçimi zorunludur. Lütfen "Haritadan Seç" butonunu kullanın.
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="price" className="form-label">Satış Fiyatı</label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    required
                    className="form-input"
                    placeholder="Satış fiyatını giriniz"
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    Bu fiyat bölgesel ortalama hesaplamalarında kullanılacaktır
                  </div>
                </div>
                <div>
                  <label htmlFor="size" className="form-label">Alan (m²)</label>
                  <input
                    type="number"
                    id="size"
                    name="size"
                    required
                    className="form-input"
                    placeholder="Metrekare"
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    m² fiyat hesaplamaları için kullanılacaktır
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="rooms" className="form-label">Oda Sayısı (Konut için)</label>
                <input
                  type="number"
                  id="rooms"
                  name="rooms"
                  className="form-input"
                  placeholder="Oda sayısı (opsiyonel)"
                />
              </div>

              <div>
                <label htmlFor="saleDate" className="form-label">Satış Tarihi</label>
                <input
                  type="datetime-local"
                  id="saleDate"
                  name="saleDate"
                  required
                  className="form-input"
                />
                <div className="text-xs text-gray-500 mt-1">
                  Aylık satış trendleri için kullanılacaktır
                </div>
              </div>

              <div>
                <label htmlFor="description" className="form-label">Açıklama</label>
                <textarea 
                  id="description" 
                  name="description" 
                  className="form-input min-h-[100px]"
                  placeholder="Satış hakkında ek bilgiler..."
                />
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="btn-outline"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={loading || !selectedCoordinates}
                >
                  {loading ? 'Kaydediliyor...' : 'Kaydet ve İstatistiklere Ekle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Map Coordinate Picker Modal */}
      <MapCoordinatePicker
        isOpen={showMapPicker}
        onClose={() => setShowMapPicker(false)}
        onCoordinateSelect={handleCoordinateSelect}
        initialCoordinates={selectedCoordinates || undefined}
      />

      <div className="grid gap-6">
        {currentNotifications.map((notification) => {
          const agent = getAllUsers().find(u => u.id === notification.agentId);
          
          return (
            <div key={notification.id} className="card p-6">
              <div className="flex items-start justify-between">
                <div>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800">
                    {notification.propertyType}
                  </span>
                  <div className="mt-2 flex items-center text-gray-600">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span>{notification.address}</span>
                  </div>
                </div>
                <div className="flex items-center text-gray-500">
                  <Calendar className="w-4 h-4 mr-1" />
                  <span className="text-sm">
                    {new Date(notification.saleDate).toLocaleDateString('tr-TR')}
                  </span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <span className="text-gray-500">Satış Fiyatı</span>
                  <div className="text-lg font-semibold text-primary-600">
                    {formatPrice(notification.price)}
                  </div>
                  {notification.size > 0 && (
                    <div className="text-sm text-gray-500">
                      {formatPrice(notification.price / notification.size)}/m²
                    </div>
                  )}
                </div>
                <div>
                  <span className="text-gray-500">Büyüklük</span>
                  <div className="text-lg font-semibold">
                    {notification.size} m²
                  </div>
                </div>
              </div>

              {notification.rooms && (
                <div className="mt-2">
                  <span className="text-gray-500">Oda Sayısı</span>
                  <div className="text-lg font-semibold">{notification.rooms}</div>
                </div>
              )}

              {notification.description && (
                <div className="mt-4 text-gray-600">
                  {notification.description}
                </div>
              )}

              {/* Statistics Impact Indicator */}
              <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-3">
                <div className="flex items-center text-green-700 text-sm">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  <span>Bu satış bölgesel istatistiklere dahil edilmiştir</span>
                </div>
              </div>

              {agent && (
                <div className="mt-4 bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">Bildirim Veren</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="space-y-1">
                        <div>
                          <span className="text-sm text-blue-700 font-medium">Ad Soyad:</span>
                          <div className="font-semibold text-blue-900">{agent.name}</div>
                        </div>
                        <div>
                          <span className="text-sm text-blue-700 font-medium">Firma:</span>
                          <div className="font-semibold text-blue-900">{agent.companyName}</div>
                        </div>
                      </div>
                    </div>
                    <div>
                      <div className="space-y-1">
                        <div>
                          <span className="text-sm text-blue-700 font-medium">Telefon:</span>
                          <div className="font-semibold text-blue-900">{agent.phoneNumber}</div>
                        </div>
                        <div>
                          <span className="text-sm text-blue-700 font-medium">E-posta:</span>
                          <div className="font-semibold text-blue-900">{agent.email}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-4 flex justify-end space-x-3">
                {agent && (
                  <>
                    <a
                      href={`tel:${agent.phoneNumber}`}
                      className="btn-outline flex items-center space-x-2"
                    >
                      <Phone className="w-4 h-4" />
                      <span>{agent.phoneNumber}</span>
                    </a>
                    <a
                      href={`mailto:${agent.email}`}
                      className="btn-outline flex items-center space-x-2"
                    >
                      <Mail className="w-4 h-4" />
                      <span>E-posta Gönder</span>
                    </a>
                    <button 
                      onClick={() => handleSendMessage(agent.id)}
                      className="btn-primary flex items-center space-x-2"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Mesaj Gönder</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* No Results */}
      {filteredNotifications.length === 0 && (
        <div className="text-center py-12">
          <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Satış bildirimi bulunamadı
          </h3>
          <p className="text-gray-500">
            {typeFilter || dateFilter !== 'ALL' ? 'Filtreleri değiştirerek daha fazla sonuç bulabilirsiniz.' : 'Henüz satış bildirimi eklenmemiş.'}
          </p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center space-x-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="btn-outline p-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          {getPageNumbers().map(pageNum => (
            <button
              key={pageNum}
              onClick={() => setCurrentPage(pageNum)}
              className={`px-4 py-2 rounded-md transition-colors ${
                currentPage === pageNum
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border'
              }`}
            >
              {pageNum}
            </button>
          ))}
          
          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="btn-outline p-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default SaleNotifications;