import { useState } from 'react';
import { useProperty } from '../hooks/useProperty';
import { Link } from 'react-router-dom';
import { Plus, ChevronLeft, ChevronRight, Filter, Search, ArrowUpDown, MapPin, ChevronDown, ChevronUp } from 'lucide-react';
import PropertyCard from '../components/PropertyCard';
import AddressSelect from '../components/AddressSelect';
import type { PropertyType, SaleType } from '../contexts/PropertyContext';

const Properties = () => {
  const { properties } = useProperty();
  const [currentPage, setCurrentPage] = useState(1);
  const [isFiltersExpanded, setIsFiltersExpanded] = useState(false);
  const [filters, setFilters] = useState({
    propertyType: '' as PropertyType | '',
    saleType: '' as SaleType | '',
    search: '',
    city: '',
    district: '',
    neighborhood: '',
    minPrice: '',
    maxPrice: '',
    minSize: '',
    maxSize: '',
  });
  const itemsPerPage = 12;

  // Filter properties based on selected criteria
  const filteredProperties = properties.filter(property => {
    let matches = true;

    if (filters.propertyType) {
      matches = matches && property.propertyType === filters.propertyType;
    }

    if (filters.saleType) {
      matches = matches && property.saleType === filters.saleType;
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      matches = matches && (
        property.title.toLowerCase().includes(searchLower) ||
        property.description.toLowerCase().includes(searchLower) ||
        property.address.toLowerCase().includes(searchLower)
      );
    }

    if (filters.city) {
      matches = matches && property.city.toLowerCase().includes(filters.city.toLowerCase());
    }

    if (filters.district) {
      matches = matches && property.district.toLowerCase().includes(filters.district.toLowerCase());
    }

    if (filters.neighborhood) {
      matches = matches && property.neighborhood.toLowerCase().includes(filters.neighborhood.toLowerCase());
    }

    if (filters.minPrice) {
      matches = matches && property.price >= Number(filters.minPrice);
    }

    if (filters.maxPrice) {
      matches = matches && property.price <= Number(filters.maxPrice);
    }

    if (filters.minSize) {
      matches = matches && property.size >= Number(filters.minSize);
    }

    if (filters.maxSize) {
      matches = matches && property.size <= Number(filters.maxSize);
    }

    return matches;
  });

  // Calculate total pages
  const totalPages = Math.ceil(filteredProperties.length / itemsPerPage);

  // Get current page's properties
  const getCurrentProperties = () => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return filteredProperties.slice(start, end);
  };

  // Generate page numbers for pagination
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

  const handleAddressChange = (address: { city: string; district: string; neighborhood: string }) => {
    setFilters(prev => ({
      ...prev,
      city: address.city,
      district: address.district,
      neighborhood: address.neighborhood
    }));
    setCurrentPage(1); // Reset to first page when filters change
  };

  const clearLocationFilters = () => {
    setFilters(prev => ({
      ...prev,
      city: '',
      district: '',
      neighborhood: ''
    }));
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setFilters({
      propertyType: '',
      saleType: '',
      search: '',
      city: '',
      district: '',
      neighborhood: '',
      minPrice: '',
      maxPrice: '',
      minSize: '',
      maxSize: '',
    });
    setCurrentPage(1);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  // Get unique cities, districts, and neighborhoods from properties for quick filters
  const uniqueCities = [...new Set(properties.map(p => p.city))].sort();
  const uniqueDistricts = [...new Set(
    properties
      .filter(p => !filters.city || p.city === filters.city)
      .map(p => p.district)
  )].sort();
  const uniqueNeighborhoods = [...new Set(
    properties
      .filter(p => (!filters.city || p.city === filters.city) && 
                   (!filters.district || p.district === filters.district))
      .map(p => p.neighborhood)
  )].sort();

  // Check if any filters are active
  const hasActiveFilters = Object.values(filters).some(value => value !== '');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Emlak Havuzu</h1>
          <p className="text-gray-600 mt-1">
            Toplam {filteredProperties.length} ilan • Sayfa {currentPage} / {totalPages || 1}
          </p>
        </div>
        <Link to="/properties/new" className="btn-primary flex items-center space-x-2">
          <Plus className="w-4 h-4" />
          <span>Yeni İlan Ekle</span>
        </Link>
      </div>

      {/* Basic Filters - Always Visible */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Search className="w-4 h-4 mr-2" />
              Arama
            </label>
            <input
              type="text"
              className="form-input w-full"
              placeholder="İlan başlığı, açıklama veya adres..."
              value={filters.search}
              onChange={(e) => {
                setFilters(prev => ({ ...prev, search: e.target.value }));
                setCurrentPage(1);
              }}
            />
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Filter className="w-4 h-4 mr-2" />
              Kategori
            </label>
            <select
              className="form-select w-full"
              value={filters.propertyType}
              onChange={(e) => {
                setFilters(prev => ({ ...prev, propertyType: e.target.value as PropertyType | '' }));
                setCurrentPage(1);
              }}
            >
              <option value="">Tüm Kategoriler</option>
              <option value="KONUT">Konut</option>
              <option value="ARSA">Arsa</option>
              <option value="TARLA">Tarla</option>
              <option value="IS_YERI">İş Yeri</option>
            </select>
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <ArrowUpDown className="w-4 h-4 mr-2" />
              Satış Modeli
            </label>
            <select
              className="form-select w-full"
              value={filters.saleType}
              onChange={(e) => {
                setFilters(prev => ({ ...prev, saleType: e.target.value as SaleType | '' }));
                setCurrentPage(1);
              }}
            >
              <option value="">Tüm Modeller</option>
              <option value="NORMAL">Normal Satış</option>
              <option value="TAKAS">Takas</option>
              <option value="PAYLI">Paylı Satış</option>
              <option value="ACIK_ARTIRMA">Açık Artırma</option>
            </select>
          </div>
        </div>

        {/* Collapsible Advanced Filters Toggle */}
        <div className="border-t pt-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setIsFiltersExpanded(!isFiltersExpanded)}
              className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 font-medium transition-colors"
            >
              <Filter className="w-5 h-5" />
              <span>Gelişmiş Filtreleme</span>
              {isFiltersExpanded ? (
                <ChevronUp className="w-5 h-5" />
              ) : (
                <ChevronDown className="w-5 h-5" />
              )}
              {hasActiveFilters && !isFiltersExpanded && (
                <span className="bg-primary-100 text-primary-700 px-2 py-1 rounded-full text-xs font-medium">
                  Aktif
                </span>
              )}
            </button>
            
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="text-sm text-red-600 hover:text-red-700 font-medium"
              >
                Tüm Filtreleri Temizle
              </button>
            )}
          </div>

          {/* Advanced Filters - Collapsible Content */}
          <div className={`transition-all duration-300 ease-in-out overflow-hidden ${
            isFiltersExpanded ? 'max-h-[2000px] opacity-100 mt-6' : 'max-h-0 opacity-0'
          }`}>
            <div className="space-y-6">
              {/* Location Filters */}
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <label className="flex items-center text-sm font-medium text-blue-900">
                    <MapPin className="w-4 h-4 mr-2" />
                    Konum Filtreleme
                  </label>
                  {(filters.city || filters.district || filters.neighborhood) && (
                    <button
                      onClick={clearLocationFilters}
                      className="text-sm text-red-600 hover:text-red-700"
                    >
                      Konum Filtrelerini Temizle
                    </button>
                  )}
                </div>

                {/* Address Select Component */}
                <div className="mb-4">
                  <AddressSelect
                    onAddressChange={handleAddressChange}
                    initialValues={{
                      city: filters.city,
                      district: filters.district,
                      neighborhood: filters.neighborhood
                    }}
                  />
                </div>

                {/* Quick Location Filters */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium text-blue-800 mb-2 block">Hızlı İl Seçimi</label>
                    <div className="flex flex-wrap gap-2">
                      {uniqueCities.slice(0, 5).map(city => (
                        <button
                          key={city}
                          onClick={() => {
                            setFilters(prev => ({ ...prev, city, district: '', neighborhood: '' }));
                            setCurrentPage(1);
                          }}
                          className={`px-3 py-1 rounded-full text-sm transition-colors ${
                            filters.city === city
                              ? 'bg-primary-100 text-primary-700 border border-primary-200'
                              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                          }`}
                        >
                          {city}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-blue-800 mb-2 block">Hızlı İlçe Seçimi</label>
                    <div className="flex flex-wrap gap-2">
                      {uniqueDistricts.slice(0, 5).map(district => (
                        <button
                          key={district}
                          onClick={() => {
                            setFilters(prev => ({ ...prev, district, neighborhood: '' }));
                            setCurrentPage(1);
                          }}
                          className={`px-3 py-1 rounded-full text-sm transition-colors ${
                            filters.district === district
                              ? 'bg-blue-100 text-blue-700 border border-blue-200'
                              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                          }`}
                        >
                          {district}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-blue-800 mb-2 block">Hızlı Mahalle Seçimi</label>
                    <div className="flex flex-wrap gap-2">
                      {uniqueNeighborhoods.slice(0, 5).map(neighborhood => (
                        <button
                          key={neighborhood}
                          onClick={() => {
                            setFilters(prev => ({ ...prev, neighborhood }));
                            setCurrentPage(1);
                          }}
                          className={`px-3 py-1 rounded-full text-sm transition-colors ${
                            filters.neighborhood === neighborhood
                              ? 'bg-green-100 text-green-700 border border-green-200'
                              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                          }`}
                        >
                          {neighborhood}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Price and Size Filters */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-900 mb-4">Fiyat ve Alan Filtreleri</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Fiyat Aralığı</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        placeholder="Min. fiyat"
                        className="form-input"
                        value={filters.minPrice}
                        onChange={(e) => {
                          setFilters(prev => ({ ...prev, minPrice: e.target.value }));
                          setCurrentPage(1);
                        }}
                      />
                      <input
                        type="number"
                        placeholder="Max. fiyat"
                        className="form-input"
                        value={filters.maxPrice}
                        onChange={(e) => {
                          setFilters(prev => ({ ...prev, maxPrice: e.target.value }));
                          setCurrentPage(1);
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Alan Aralığı (m²)</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        placeholder="Min. alan"
                        className="form-input"
                        value={filters.minSize}
                        onChange={(e) => {
                          setFilters(prev => ({ ...prev, minSize: e.target.value }));
                          setCurrentPage(1);
                        }}
                      />
                      <input
                        type="number"
                        placeholder="Max. alan"
                        className="form-input"
                        value={filters.maxSize}
                        onChange={(e) => {
                          setFilters(prev => ({ ...prev, maxSize: e.target.value }));
                          setCurrentPage(1);
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="border-t pt-4 mt-4">
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-sm font-medium text-gray-700">Aktif Filtreler:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {filters.city && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary-100 text-primary-800">
                  İl: {filters.city}
                  <button
                    onClick={() => {
                      setFilters(prev => ({ ...prev, city: '', district: '', neighborhood: '' }));
                      setCurrentPage(1);
                    }}
                    className="ml-2 text-primary-600 hover:text-primary-800"
                  >
                    ×
                  </button>
                </span>
              )}
              {filters.district && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800">
                  İlçe: {filters.district}
                  <button
                    onClick={() => {
                      setFilters(prev => ({ ...prev, district: '', neighborhood: '' }));
                      setCurrentPage(1);
                    }}
                    className="ml-2 text-blue-600 hover:text-blue-800"
                  >
                    ×
                  </button>
                </span>
              )}
              {filters.neighborhood && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800">
                  Mahalle: {filters.neighborhood}
                  <button
                    onClick={() => {
                      setFilters(prev => ({ ...prev, neighborhood: '' }));
                      setCurrentPage(1);
                    }}
                    className="ml-2 text-green-600 hover:text-green-800"
                  >
                    ×
                  </button>
                </span>
              )}
              {filters.propertyType && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-purple-100 text-purple-800">
                  {filters.propertyType}
                  <button
                    onClick={() => {
                      setFilters(prev => ({ ...prev, propertyType: '' }));
                      setCurrentPage(1);
                    }}
                    className="ml-2 text-purple-600 hover:text-purple-800"
                  >
                    ×
                  </button>
                </span>
              )}
              {filters.saleType && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-amber-100 text-amber-800">
                  {filters.saleType === 'NORMAL' ? 'Normal Satış' :
                   filters.saleType === 'TAKAS' ? 'Takas' :
                   filters.saleType === 'PAYLI' ? 'Paylı Satış' :
                   'Açık Artırma'}
                  <button
                    onClick={() => {
                      setFilters(prev => ({ ...prev, saleType: '' }));
                      setCurrentPage(1);
                    }}
                    className="ml-2 text-amber-600 hover:text-amber-800"
                  >
                    ×
                  </button>
                </span>
              )}
              {(filters.minPrice || filters.maxPrice) && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-red-100 text-red-800">
                  Fiyat: {filters.minPrice && formatPrice(Number(filters.minPrice))} 
                  {filters.minPrice && filters.maxPrice && ' - '}
                  {filters.maxPrice && formatPrice(Number(filters.maxPrice))}
                  <button
                    onClick={() => {
                      setFilters(prev => ({ ...prev, minPrice: '', maxPrice: '' }));
                      setCurrentPage(1);
                    }}
                    className="ml-2 text-red-600 hover:text-red-800"
                  >
                    ×
                  </button>
                </span>
              )}
              {(filters.minSize || filters.maxSize) && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-indigo-100 text-indigo-800">
                  Alan: {filters.minSize && `${filters.minSize} m²`} 
                  {filters.minSize && filters.maxSize && ' - '}
                  {filters.maxSize && `${filters.maxSize} m²`}
                  <button
                    onClick={() => {
                      setFilters(prev => ({ ...prev, minSize: '', maxSize: '' }));
                      setCurrentPage(1);
                    }}
                    className="ml-2 text-indigo-600 hover:text-indigo-800"
                  >
                    ×
                  </button>
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Results Summary */}
      {filteredProperties.length !== properties.length && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center">
            <Filter className="w-5 h-5 text-blue-600 mr-2" />
            <span className="text-blue-800">
              <strong>{filteredProperties.length}</strong> ilan filtreleme sonucu gösteriliyor 
              (toplam <strong>{properties.length}</strong> ilandan)
            </span>
          </div>
        </div>
      )}

      {/* Property Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {getCurrentProperties().map((property) => (
          <PropertyCard key={property.id} property={property} />
        ))}
      </div>

      {filteredProperties.length === 0 && (
        <div className="text-center py-12">
          <div className="bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Seçilen kriterlere uygun ilan bulunamadı
          </h3>
          <p className="text-gray-500 mb-4">
            Filtreleri değiştirerek daha fazla sonuç bulabilirsiniz.
          </p>
          <button
            onClick={clearAllFilters}
            className="btn-primary"
          >
            Tüm Filtreleri Temizle
          </button>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center space-x-2 mt-8">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="btn-outline p-2 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Önceki sayfa"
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
              aria-label={`Sayfa ${pageNum}`}
              aria-current={currentPage === pageNum ? 'page' : undefined}
            >
              {pageNum}
            </button>
          ))}
          
          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="btn-outline p-2 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Sonraki sayfa"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default Properties;