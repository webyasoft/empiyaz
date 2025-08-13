import { useState } from 'react';
import { useProperty } from '../hooks/useProperty';
import { Link } from 'react-router-dom';
import { Plus, Building2, AlertCircle, BarChart as ChartBar, TrendingUp, AlertTriangle, MapPin, Clock, DollarSign } from 'lucide-react';
import PropertyCard from '../components/PropertyCard';

const Dashboard = () => {
  const { properties, propertyRequests, priceEstimations, saleNotifications } = useProperty();

  // Get latest 8 properties from all locations
  const latestProperties = properties
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 8);

  // Get one of each special sale type
  const takasProperty = properties.find(p => p.saleType === 'TAKAS');
  const auctionProperty = properties.find(p => p.saleType === 'ACIK_ARTIRMA');
  const sharedProperty = properties.find(p => p.saleType === 'PAYLI');

  return (
    <div className="space-y-8">
      {/* Digital Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link 
          to="/properties" 
          className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-500 to-violet-600 p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
        >
          <div className="absolute right-0 top-0 -mt-4 -mr-4 h-24 w-24 rounded-full bg-white/10 transition-all duration-300 group-hover:scale-150" />
          <div className="absolute right-4 top-4 h-16 w-16 rounded-full bg-white/10" />
          
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-white/20 p-3 rounded-xl">
                <Building2 className="w-8 h-8 text-white" />
              </div>
              <span className="text-3xl font-bold text-white">{properties.length}</span>
            </div>
            <h3 className="text-lg font-medium text-white mb-1">Aktif İlanlar</h3>
            <div className="text-sm text-white/80 group-hover:text-white transition-colors">
              Tüm ilanları görüntüle
            </div>
          </div>
        </Link>

        <Link 
          to="/requests" 
          className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
        >
          <div className="absolute right-0 top-0 -mt-4 -mr-4 h-24 w-24 rounded-full bg-white/10 transition-all duration-300 group-hover:scale-150" />
          <div className="absolute right-4 top-4 h-16 w-16 rounded-full bg-white/10" />
          
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-white/20 p-3 rounded-xl">
                <AlertCircle className="w-8 h-8 text-white" />
              </div>
              <span className="text-3xl font-bold text-white">{propertyRequests.length}</span>
            </div>
            <h3 className="text-lg font-medium text-white mb-1">Acil Aranan Mülkler</h3>
            <div className="text-sm text-white/80 group-hover:text-white transition-colors">
              Tüm aramaları görüntüle
            </div>
          </div>
        </Link>

        <Link 
          to="/price-estimation" 
          className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
        >
          <div className="absolute right-0 top-0 -mt-4 -mr-4 h-24 w-24 rounded-full bg-white/10 transition-all duration-300 group-hover:scale-150" />
          <div className="absolute right-4 top-4 h-16 w-16 rounded-full bg-white/10" />
          
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-white/20 p-3 rounded-xl">
                <ChartBar className="w-8 h-8 text-white" />
              </div>
              <span className="text-3xl font-bold text-white">{priceEstimations.length}</span>
            </div>
            <h3 className="text-lg font-medium text-white mb-1">Rayiç Talepleri</h3>
            <div className="text-sm text-white/80 group-hover:text-white transition-colors">
              Tüm talepleri görüntüle
            </div>
          </div>
        </Link>

        <Link 
          to="/sale-notifications" 
          className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-green-500 to-green-600 p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
        >
          <div className="absolute right-0 top-0 -mt-4 -mr-4 h-24 w-24 rounded-full bg-white/10 transition-all duration-300 group-hover:scale-150" />
          <div className="absolute right-4 top-4 h-16 w-16 rounded-full bg-white/10" />
          
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-white/20 p-3 rounded-xl">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
              <span className="text-3xl font-bold text-white">{saleNotifications.length}</span>
            </div>
            <h3 className="text-lg font-medium text-white mb-1">Satış Bildirimleri</h3>
            <div className="text-sm text-white/80 group-hover:text-white transition-colors">
              Tüm bildirimleri görüntüle
            </div>
          </div>
        </Link>
      </div>

      {/* Latest Properties */}
      {latestProperties.length > 0 ? (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold">Son Eklenen İlanlar</h2>
            <Link to="/properties" className="text-primary-600 hover:text-primary-700 font-medium">
              Tümünü Gör
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {latestProperties.map(property => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Henüz ilan eklenmemiş
          </h3>
          <p className="text-gray-500 mb-4">
            İlk ilanınızı ekleyerek başlayın.
          </p>
          <Link to="/properties/new" className="btn-primary">
            <Plus className="w-4 h-4 mr-2" />
            İlk İlanı Ekle
          </Link>
        </div>
      )}

      {/* Special Sale Types */}
      {(takasProperty || auctionProperty || sharedProperty) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {takasProperty && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Takas İlanı</h3>
              <PropertyCard property={takasProperty} />
            </div>
          )}
          {auctionProperty && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Açık Artırma</h3>
              <PropertyCard property={auctionProperty} />
            </div>
          )}
          {sharedProperty && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Paylı Satış</h3>
              <PropertyCard property={sharedProperty} />
            </div>
          )}
        </div>
      )}

      {/* Urgent Property Requests Banner */}
      <div style={{ backgroundColor: '#191970' }} className="rounded-xl overflow-hidden shadow-lg">
        <div className="bg-black/10 p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="bg-white/20 p-2 rounded-full">
                <AlertTriangle className="w-6 h-6 text-white animate-pulse" />
              </div>
              <h2 className="text-2xl font-bold text-white">Acil Aranan Mülkler</h2>
            </div>
            <Link 
              to="/requests" 
              className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Tümünü Gör
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {propertyRequests.slice(0, 4).map((request) => (
              <Link
                key={request.id}
                to={`/requests?id=${request.id}`}
                style={{ backgroundColor: '#0000FF' }}
                className="rounded-lg p-4 hover:bg-blue-700 transition-colors group"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-white/20 text-white">
                    {request.propertyType}
                  </span>
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                </div>
                
                <p className="text-white font-medium line-clamp-2 mb-3">
                  {request.description}
                </p>

                <div className="space-y-2">
                  <div className="flex items-center text-sm text-white/80">
                    <MapPin className="w-4 h-4 mr-2 text-white/60" />
                    <span className="truncate">
                      {request.city}
                      {request.district && `, ${request.district}`}
                    </span>
                  </div>

                  <div className="flex items-center text-sm text-white/80">
                    <Clock className="w-4 h-4 mr-2 text-white/60" />
                    <span>
                      {new Date(request.createdAt).toLocaleDateString('tr-TR')}
                    </span>
                  </div>

                  {(request.minPrice || request.maxPrice) && (
                    <div className="flex items-center text-sm text-white/80">
                      <DollarSign className="w-4 h-4 mr-2 text-white/60" />
                      <span>
                        {request.minPrice && new Intl.NumberFormat('tr-TR', {
                          style: 'currency',
                          currency: 'TRY',
                          minimumFractionDigits: 0,
                        }).format(request.minPrice)}
                        {request.minPrice && request.maxPrice && ' - '}
                        {request.maxPrice && new Intl.NumberFormat('tr-TR', {
                          style: 'currency',
                          currency: 'TRY',
                          minimumFractionDigits: 0,
                        }).format(request.maxPrice)}
                      </span>
                    </div>
                  )}
                </div>

                <button className="mt-4 w-full bg-white/20 hover:bg-white/30 text-white py-2 rounded-md text-sm font-medium transition-colors">
                  İletişime Geç
                </button>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;