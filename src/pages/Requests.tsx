import { useState, useEffect } from 'react';
import { useProperty } from '../hooks/useProperty';
import { useAuth } from '../hooks/useAuth';
import { Plus, Search, X, MessageSquare, Phone, Mail, CheckCircle, AlertCircle, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { PropertyType, ResidentialType, ZoningStatus, TitleDeedStatus } from '../contexts/PropertyContext';
import { useNavigate } from 'react-router-dom';
import AddressSelect from '../components/AddressSelect';

const Requests = () => {
  const { propertyRequests, createPropertyRequest, properties } = useProperty();
  const { getAllUsers } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedPropertyType, setSelectedPropertyType] = useState<PropertyType>('KONUT');
  const [searchResults, setSearchResults] = useState<{[key: string]: any[]}>({});
  const [searchLoading, setSearchLoading] = useState<{[key: string]: boolean}>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<PropertyType | ''>('');
  const navigate = useNavigate();
  const itemsPerPage = 6;
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [addressData, setAddressData] = useState({
    city: '',
    district: '',
    neighborhood: ''
  });

  // Tüm kullanıcıları yükle
  useEffect(() => {
    setAllUsers(getAllUsers());
  }, [getAllUsers]);

  const residentialTypes: { value: ResidentialType; label: string }[] = [
    { value: 'DAIRE', label: 'Daire' },
    { value: 'DUBLEKS', label: 'Dubleks' },
    { value: 'TRIPLEX', label: 'Triplex' },
    { value: 'MUSTAKIL_EV', label: 'Müstakil Ev' },
    { value: 'VILLA', label: 'Villa' },
    { value: 'RESIDENCE', label: 'Residence' },
    { value: 'LOFT', label: 'Loft' },
    { value: 'STUDYO', label: 'Stüdyo Daire' },
    { value: 'CATI_DUBLEKSI', label: 'Çatı Dubleksi' },
    { value: 'BAHCE_DUBLEKSI', label: 'Bahçe Dubleksi' },
    { value: 'KOSK', label: 'Köşk' },
    { value: 'YALI', label: 'Yalı' },
    { value: 'DAG_EVI', label: 'Dağ Evi' },
    { value: 'TINY_HOUSE', label: 'Tiny House' },
  ];

  const zoningStatuses: { value: ZoningStatus; label: string }[] = [
    { value: 'KONUT', label: 'Konut' },
    { value: 'TICARET', label: 'Ticaret' },
    { value: 'SANAYI', label: 'Sanayi' },
    { value: 'TARIM', label: 'Tarım' },
    { value: 'TURIZM', label: 'Turizm' },
    { value: 'EGITIM', label: 'Eğitim' },
    { value: 'SAGLIK', label: 'Sağlık' },
    { value: 'SOSYAL_TESIS', label: 'Sosyal Tesis' },
    { value: 'PARK', label: 'Park' },
    { value: 'REKREASYON', label: 'Rekreasyon' },
    { value: 'SPOR_ALANI', label: 'Spor Alanı' },
    { value: 'DEPOLAMA', label: 'Depolama' },
    { value: 'AKARYAKIT', label: 'Akaryakıt İstasyonu' },
    { value: 'RESMI_KURUM', label: 'Resmi Kurum' },
    { value: 'ASKERI_ALAN', label: 'Askeri Alan' },
  ];

  const titleDeedStatuses: { value: TitleDeedStatus; label: string }[] = [
    { value: 'HISSELI', label: 'Hisseli' },
    { value: 'MUSTAKIL', label: 'Müstakil' },
    { value: 'KAT_IRTIFAKI', label: 'Kat İrtifakı' },
    { value: 'KAT_MULKIYETI', label: 'Kat Mülkiyeti' },
    { value: 'IFRAZLI', label: 'İfrazlı' },
    { value: 'TEVHIDLI', label: 'Tevhidli' },
    { value: 'SUYULU', label: 'Şuyulu' },
    { value: 'IPOTEKLI', label: 'İpotekli' },
  ];

  const buildingAges = Array.from({ length: 30 }, (_, i) => i + 1);
  const roomCounts = [
    '1+0', '1+1', '2+0', '2+1', '2+2', '3+0', '3+1', '3+2', 
    '4+0', '4+1', '4+2', '5+0', '5+1', '5+2', '6+0', '6+1', '6+2'
  ];

  const businessTypes = [
    'Fabrika',
    'Dükkan',
    'Mağaza',
    'Ofis',
    'Depo',
    'Plaza',
    'AVM',
    'Otel',
    'Restaurant',
    'Cafe'
  ];

  // Filter requests based on search and type
  const filteredRequests = propertyRequests.filter(request => {
    let matches = true;
    
    if (searchTerm) {
      matches = matches && (
        request.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (request.district && request.district.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    
    if (typeFilter) {
      matches = matches && request.propertyType === typeFilter;
    }
    
    return matches;
  });

  // Calculate pagination
  const totalPages = Math.ceil(filteredRequests.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentRequests = filteredRequests.slice(startIndex, endIndex);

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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Adres kontrolü
    if (!addressData.city || !addressData.district) {
      alert('Lütfen en az il ve ilçe seçiniz!');
      return;
    }
    
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    try {
      await createPropertyRequest({
        agentId: '1',
        propertyType: formData.get('propertyType') as PropertyType,
        minPrice: formData.get('minPrice') ? Number(formData.get('minPrice')) : undefined,
        maxPrice: formData.get('maxPrice') ? Number(formData.get('maxPrice')) : undefined,
        city: addressData.city,
        district: addressData.district || undefined,
        size: {
          min: formData.get('minSize') ? Number(formData.get('minSize')) : undefined,
          max: formData.get('maxSize') ? Number(formData.get('maxSize')) : undefined,
        },
        description: formData.get('description') as string,
      });
      setShowForm(false);
      setAddressData({ city: '', district: '', neighborhood: '' });
      setCurrentPage(1); // Reset to first page after adding new request
    } catch (error) {
      console.error('Failed to create request:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = (agentId: string) => {
    navigate(`/messages?contact=${agentId}`);
  };

  const handleFindSuitableProperties = async (requestId: string) => {
    const request = propertyRequests.find(r => r.id === requestId);
    if (!request) return;

    setSearchLoading(prev => ({ ...prev, [requestId]: true }));

    try {
      // Simulate search delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Filter properties based on request criteria
      const matchingProperties = properties.filter(property => {
        let matches = true;

        // Property type match
        if (property.propertyType !== request.propertyType) {
          matches = false;
        }

        // City match
        if (property.city !== request.city) {
          matches = false;
        }

        // District match (if specified)
        if (request.district && property.district !== request.district) {
          matches = false;
        }

        // Price range match
        if (request.minPrice && property.price < request.minPrice) {
          matches = false;
        }
        if (request.maxPrice && property.price > request.maxPrice) {
          matches = false;
        }

        // Size range match
        if (request.size?.min && property.size < request.size.min) {
          matches = false;
        }
        if (request.size?.max && property.size > request.size.max) {
          matches = false;
        }

        return matches;
      });

      setSearchResults(prev => ({ ...prev, [requestId]: matchingProperties }));
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setSearchLoading(prev => ({ ...prev, [requestId]: false }));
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

  const renderPropertySpecificFields = () => {
    switch (selectedPropertyType) {
      case 'KONUT':
        return (
          <div className="space-y-4">
            <div>
              <label htmlFor="residentialType\" className="form-label">Konut Tipi</label>
              <select id="residentialType" name="residentialType" required className="form-select">
                {residentialTypes.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="roomCount" className="form-label">Oda Sayısı</label>
              <select id="roomCount" name="roomCount" required className="form-select">
                {roomCounts.map(count => (
                  <option key={count} value={count}>{count}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="buildingAge" className="form-label">Bina Yaşı</label>
              <select id="buildingAge" name="buildingAge" required className="form-select">
                {buildingAges.map(age => (
                  <option key={age} value={age}>{age}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="titleDeedStatus" className="form-label">Tapu Durumu</label>
              <select id="titleDeedStatus" name="titleDeedStatus" required className="form-select">
                {titleDeedStatuses.map(status => (
                  <option key={status.value} value={status.value}>{status.label}</option>
                ))}
              </select>
            </div>
          </div>
        );

      case 'ARSA':
      case 'TARLA':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="parcelNumber" className="form-label">Parsel No</label>
                <input type="number" id="parcelNumber" name="parcelNumber" className="form-input" />
              </div>
              <div>
                <label htmlFor="blockNumber" className="form-label">Ada No</label>
                <input type="number" id="blockNumber" name="blockNumber" className="form-input" />
              </div>
            </div>
            <div>
              <label htmlFor="zoningStatus" className="form-label">İmar Durumu</label>
              <select id="zoningStatus" name="zoningStatus" required className="form-select">
                {zoningStatuses.map(status => (
                  <option key={status.value} value={status.value}>{status.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="titleDeedStatus" className="form-label">Tapu Durumu</label>
              <select id="titleDeedStatus" name="titleDeedStatus" required className="form-select">
                {titleDeedStatuses.map(status => (
                  <option key={status.value} value={status.value}>{status.label}</option>
                ))}
              </select>
            </div>
          </div>
        );

      case 'IS_YERI':
        return (
          <div className="space-y-4">
            <div>
              <label htmlFor="businessType" className="form-label">İşyeri Tipi</label>
              <select id="businessType" name="businessType" required className="form-select">
                {businessTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="titleDeedStatus" className="form-label">Tapu Durumu</label>
              <select id="titleDeedStatus" name="titleDeedStatus" required className="form-select">
                {titleDeedStatuses.map(status => (
                  <option key={status.value} value={status.value}>{status.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="buildingAge" className="form-label">Bina Yaşı</label>
              <select id="buildingAge" name="buildingAge" required className="form-select">
                {buildingAges.map(age => (
                  <option key={age} value={age}>{age}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="licenseStatus" className="form-label">Ruhsat Durumu</label>
              <select id="licenseStatus" name="licenseStatus" required className="form-select">
                <option value="VAR">Var</option>
                <option value="YOK">Yok</option>
                <option value="SURECTE">Süreçte</option>
              </select>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Acil Aranan Mülkler</h1>
          <p className="text-gray-600 mt-1">
            Toplam {filteredRequests.length} arama • Sayfa {currentPage} / {totalPages}
          </p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni Arama Ekle</span>
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold">Yeni Arama Ekle</h2>
              <button 
                onClick={() => setShowForm(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="propertyType" className="form-label">Mülk Tipi</label>
                <select 
                  id="propertyType" 
                  name="propertyType" 
                  required 
                  className="form-select"
                  value={selectedPropertyType}
                  onChange={(e) => setSelectedPropertyType(e.target.value as PropertyType)}
                >
                  <option value="KONUT">Konut</option>
                  <option value="ARSA">Arsa</option>
                  <option value="TARLA">Tarla</option>
                  <option value="IS_YERI">İş Yeri</option>
                </select>
              </div>

              {renderPropertySpecificFields()}

              {/* Adres Seçimi */}
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center">
                  <MapPin className="w-5 h-5 mr-2" />
                  Konum Seçimi
                </h3>
                <AddressSelect
                  onAddressChange={(address) => {
                    setAddressData({
                      city: address.city,
                      district: address.district,
                      neighborhood: address.neighborhood
                    });
                  }}
                  initialValues={{}}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="minPrice" className="form-label">Min. Fiyat</label>
                  <input type="number" id="minPrice" name="minPrice" className="form-input" />
                </div>
                <div>
                  <label htmlFor="maxPrice" className="form-label">Max. Fiyat</label>
                  <input type="number" id="maxPrice" name="maxPrice" className="form-input" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="minSize" className="form-label">Min. m²</label>
                  <input type="number" id="minSize" name="minSize" className="form-input" />
                </div>
                <div>
                  <label htmlFor="maxSize" className="form-label">Max. m²</label>
                  <input type="number" id="maxSize" name="maxSize" className="form-input" />
                </div>
              </div>

              <div>
                <label htmlFor="description" className="form-label">Açıklama</label>
                <textarea 
                  id="description" 
                  name="description" 
                  required 
                  className="form-input min-h-[100px]"
                  placeholder="Aradığınız mülkün özelliklerini detaylı olarak belirtin..."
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
                  disabled={loading}
                >
                  {loading ? 'Kaydediliyor...' : 'Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex space-x-4 mb-6">
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Aramalarda filtrele..."
            className="form-input pl-10"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1); // Reset to first page when filtering
            }}
          />
          <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
        <select 
          className="form-select"
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value as PropertyType | '');
            setCurrentPage(1); // Reset to first page when filtering
          }}
        >
          <option value="">Tüm Türler</option>
          <option value="KONUT">Konut</option>
          <option value="ARSA">Arsa</option>
          <option value="TARLA">Tarla</option>
          <option value="IS_YERI">İş Yeri</option>
        </select>
      </div>

      {/* Results Summary */}
      {(searchTerm || typeFilter) && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center">
            <Search className="w-5 h-5 text-blue-600 mr-2" />
            <span className="text-blue-800">
              <strong>{filteredRequests.length}</strong> arama filtreleme sonucu gösteriliyor 
              (toplam <strong>{propertyRequests.length}</strong> aramadan)
            </span>
          </div>
        </div>
      )}

      <div className="grid gap-6">
        {currentRequests.map((request) => {
          const agent = allUsers.find(u => u.id === request.agentId);
          const results = searchResults[request.id] || [];
          const isSearching = searchLoading[request.id] || false;
          const hasSearched = searchResults.hasOwnProperty(request.id);
          
          return (
            <div key={request.id} className="card p-6 space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800">
                    {request.propertyType}
                  </span>
                  <h3 className="text-lg font-semibold mt-2">{request.description}</h3>
                  <p className="text-gray-600 mt-1">{request.city}</p>
                </div>
                <div className="text-sm text-gray-500">
                  {new Date(request.createdAt).toLocaleDateString('tr-TR')}
                </div>
              </div>
              
              <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                {request.minPrice && (
                  <div>
                    <span className="text-gray-500">Min. Fiyat:</span>
                    <span className="ml-2 font-medium">
                      {new Intl.NumberFormat('tr-TR', {
                        style: 'currency',
                        currency: 'TRY',
                        minimumFractionDigits: 0,
                      }).format(request.minPrice)}
                    </span>
                  </div>
                )}
                
                {request.maxPrice && (
                  <div>
                    <span className="text-gray-500">Max. Fiyat:</span>
                    <span className="ml-2 font-medium">
                      {new Intl.NumberFormat('tr-TR', {
                        style: 'currency',
                        currency: 'TRY',
                        minimumFractionDigits: 0,
                      }).format(request.maxPrice)}
                    </span>
                  </div>
                )}
                
                {request.size?.min && (
                  <div>
                    <span className="text-gray-500">Min. m²:</span>
                    <span className="ml-2 font-medium">{request.size.min}</span>
                  </div>
                )}
                
                {request.size?.max && (
                  <div>
                    <span className="text-gray-500">Max. m²:</span>
                    <span className="ml-2 font-medium">{request.size.max}</span>
                  </div>
                )}
              </div>

              {agent && (
                <div className="mt-4 bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">Arayan Kişi</h4>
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

              {/* Search Results Section */}
              {hasSearched && (
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <div className="flex items-center mb-3">
                    <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                    <h4 className="font-semibold text-green-900">
                      Arama Sonuçları ({results.length} ilan bulundu)
                    </h4>
                  </div>
                  
                  {results.length > 0 ? (
                    <div className="space-y-3">
                      {results.slice(0, 3).map((property) => (
                        <div key={property.id} className="bg-white p-3 rounded-lg border border-green-100">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h5 className="font-medium text-green-900">{property.title}</h5>
                              <p className="text-sm text-green-700 mt-1">{property.address}</p>
                              <div className="flex items-center space-x-4 mt-2 text-sm">
                                <span className="text-green-600 font-semibold">
                                  {formatPrice(property.price)}
                                </span>
                                <span className="text-green-600">{property.size} m²</span>
                                {property.roomCount && (
                                  <span className="text-green-600">{property.roomCount}</span>
                                )}
                              </div>
                            </div>
                            <button
                              onClick={() => navigate(`/properties/${property.id}`)}
                              className="btn-primary text-sm px-3 py-1"
                            >
                              Detay
                            </button>
                          </div>
                        </div>
                      ))}
                      
                      {results.length > 3 && (
                        <div className="text-center">
                          <button
                            onClick={() => navigate('/properties', { 
                              state: { 
                                filters: {
                                  propertyType: request.propertyType,
                                  city: request.city,
                                  district: request.district,
                                  minPrice: request.minPrice,
                                  maxPrice: request.maxPrice
                                }
                              }
                            })}
                            className="text-green-600 hover:text-green-700 font-medium text-sm"
                          >
                            Tüm {results.length} sonucu görüntüle →
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center text-amber-600">
                      <AlertCircle className="w-5 h-5 mr-2" />
                      <span>Bu kriterlere uygun ilan bulunamadı.</span>
                    </div>
                  )}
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
                      className="btn-outline flex items-center space-x-2"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Mesaj Gönder</span>
                    </button>
                  </>
                )}
                <button 
                  onClick={() => handleFindSuitableProperties(request.id)}
                  disabled={isSearching}
                  className="btn-primary flex items-center space-x-2"
                >
                  <Search className="w-4 h-4" />
                  <span>
                    {isSearching ? 'Aranıyor...' : hasSearched ? 'Tekrar Ara' : 'Uygun İlan Bul'}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* No Results */}
      {filteredRequests.length === 0 && (
        <div className="text-center py-12">
          <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Arama bulunamadı
          </h3>
          <p className="text-gray-500">
            {searchTerm || typeFilter ? 'Filtreleri değiştirerek daha fazla sonuç bulabilirsiniz.' : 'Henüz arama eklenmemiş.'}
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

export default Requests;