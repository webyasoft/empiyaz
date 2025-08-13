import { useState } from 'react';
import { useProperty } from '../hooks/useProperty';
import { Filter, Calendar, ArrowUpDown } from 'lucide-react';
import PropertyCard from '../components/PropertyCard';
import type { PropertyType, SaleType } from '../contexts/PropertyContext';

const PublicProperties = () => {
  const { properties } = useProperty();
  const [filters, setFilters] = useState({
    propertyType: '' as PropertyType | '',
    saleType: '' as SaleType | '',
    dateRange: 'all',
  });

  // Filter properties based on selected criteria
  const filteredProperties = properties.filter(property => {
    let matches = true;

    if (filters.propertyType) {
      matches = matches && property.propertyType === filters.propertyType;
    }

    if (filters.saleType) {
      matches = matches && property.saleType === filters.saleType;
    }

    if (filters.dateRange !== 'all') {
      const propertyDate = new Date(property.createdAt);
      const now = new Date();
      const daysDiff = Math.floor((now.getTime() - propertyDate.getTime()) / (1000 * 60 * 60 * 24));

      switch (filters.dateRange) {
        case 'today':
          matches = matches && daysDiff < 1;
          break;
        case 'week':
          matches = matches && daysDiff <= 7;
          break;
        case 'month':
          matches = matches && daysDiff <= 30;
          break;
      }
    }

    return matches;
  });

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Emlak İlanları
          </h1>
          <p className="text-lg text-gray-600">
            Tüm emlak ilanlarını kategorilere ve tarihe göre filtreleyebilirsiniz
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                <Filter className="w-4 h-4 mr-2" />
                Kategori
              </label>
              <select
                className="form-select w-full"
                value={filters.propertyType}
                onChange={(e) => setFilters(prev => ({ ...prev, propertyType: e.target.value as PropertyType | '' }))}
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
                onChange={(e) => setFilters(prev => ({ ...prev, saleType: e.target.value as SaleType | '' }))}
              >
                <option value="">Tüm Modeller</option>
                <option value="NORMAL">Normal Satış</option>
                <option value="TAKAS">Takas</option>
                <option value="PAYLI">Paylı Satış</option>
                <option value="ACIK_ARTIRMA">Açık Artırma</option>
              </select>
            </div>

            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 mr-2" />
                İlan Tarihi
              </label>
              <select
                className="form-select w-full"
                value={filters.dateRange}
                onChange={(e) => setFilters(prev => ({ ...prev, dateRange: e.target.value }))}
              >
                <option value="all">Tüm Zamanlar</option>
                <option value="today">Bugün</option>
                <option value="week">Son 7 Gün</option>
                <option value="month">Son 30 Gün</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProperties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>

        {filteredProperties.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              Seçilen kriterlere uygun ilan bulunamadı.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PublicProperties;