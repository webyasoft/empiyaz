import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { useProperty } from '../hooks/useProperty';
import { useEffect, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { Icon, LatLngBounds } from 'leaflet';
import { MapPin, TrendingUp, BarChart3, Activity, DollarSign } from 'lucide-react';

// Fix for default marker icon
const defaultIcon = new Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// Hot zone marker for high sales areas
const hotZoneIcon = new Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  iconSize: [35, 57],
  iconAnchor: [17, 57],
});

// Component to handle map zoom and center
const MapController = ({ center, zoom, bounds }: { 
  center: [number, number]; 
  zoom: number; 
  bounds?: LatLngBounds;
}) => {
  const map = useMap();
  
  useEffect(() => {
    if (bounds) {
      // Fit map to bounds with padding
      map.fitBounds(bounds, { 
        padding: [20, 20],
        maxZoom: 13 
      });
    } else {
      map.setView(center, zoom);
    }
  }, [map, center, zoom, bounds]);
  
  return null;
};

const MapView = () => {
  const { properties, saleNotifications } = useProperty();
  const [salesAnalysis, setSalesAnalysis] = useState<{
    hotZones: Array<{
      center: [number, number];
      salesCount: number;
      totalVolume: number;
      averagePrice: number;
      area: string;
      properties: any[];
    }>;
    mapCenter: [number, number];
    mapZoom: number;
    mapBounds?: LatLngBounds;
  }>({
    hotZones: [],
    mapCenter: [39.9334, 32.8597], // Default Turkey center
    mapZoom: 6,
  });

  useEffect(() => {
    analyzeSalesData();
  }, [saleNotifications, properties]);

  const analyzeSalesData = () => {
    if (saleNotifications.length === 0) {
      // No sales data, show all properties
      if (properties.length > 0) {
        const bounds = new LatLngBounds([]);
        properties.forEach(property => {
          bounds.extend([property.coordinates.lat, property.coordinates.lng]);
        });
        
        setSalesAnalysis({
          hotZones: [],
          mapCenter: bounds.getCenter() as [number, number],
          mapZoom: 10,
          mapBounds: bounds
        });
      }
      return;
    }

    // Group sales by geographic proximity (0.01 degree = ~1km)
    const salesClusters = new Map<string, {
      sales: typeof saleNotifications;
      coordinates: [number, number][];
      totalVolume: number;
      area: string;
    }>();

    saleNotifications.forEach(sale => {
      // Extract coordinates from sale or try to match with properties
      let coordinates: [number, number] | null = null;
      
      // Try to find matching property by address
      const matchingProperty = properties.find(p => 
        p.address.toLowerCase().includes(sale.address.toLowerCase()) ||
        sale.address.toLowerCase().includes(p.address.toLowerCase()) ||
        (p.city === extractCityFromAddress(sale.address) && 
         addressSimilarity(p.address, sale.address) > 0.5)
      );

      if (matchingProperty) {
        coordinates = [matchingProperty.coordinates.lat, matchingProperty.coordinates.lng];
      } else {
        // Use sale coordinates if available, otherwise estimate
        coordinates = sale.coordinates ? [sale.coordinates.lat, sale.coordinates.lng] : 
          estimateCoordinatesFromAddress(sale.address);
      }

      if (coordinates) {
        // Create cluster key based on rounded coordinates (0.01 degree precision)
        const clusterKey = `${Math.round(coordinates[0] * 100)}_${Math.round(coordinates[1] * 100)}`;
        
        if (!salesClusters.has(clusterKey)) {
          salesClusters.set(clusterKey, {
            sales: [],
            coordinates: [],
            totalVolume: 0,
            area: extractAreaFromAddress(sale.address)
          });
        }

        const cluster = salesClusters.get(clusterKey)!;
        cluster.sales.push(sale);
        cluster.coordinates.push(coordinates);
        cluster.totalVolume += sale.price;
      }
    });

    // Convert clusters to hot zones
    const hotZones = Array.from(salesClusters.entries())
      .map(([key, cluster]) => {
        // Calculate center of cluster
        const avgLat = cluster.coordinates.reduce((sum, coord) => sum + coord[0], 0) / cluster.coordinates.length;
        const avgLng = cluster.coordinates.reduce((sum, coord) => sum + coord[1], 0) / cluster.coordinates.length;
        
        return {
          center: [avgLat, avgLng] as [number, number],
          salesCount: cluster.sales.length,
          totalVolume: cluster.totalVolume,
          averagePrice: cluster.totalVolume / cluster.sales.length,
          area: cluster.area,
          properties: properties.filter(p => 
            Math.abs(p.coordinates.lat - avgLat) < 0.02 && 
            Math.abs(p.coordinates.lng - avgLng) < 0.02
          )
        };
      })
      .sort((a, b) => b.salesCount - a.salesCount); // Sort by sales count

    // Find the hottest zone (most sales)
    let mapCenter: [number, number] = [39.9334, 32.8597];
    let mapZoom = 6;
    let mapBounds: LatLngBounds | undefined;

    if (hotZones.length > 0) {
      const hottestZone = hotZones[0];
      mapCenter = hottestZone.center;
      mapZoom = 12; // Zoom in to the hottest area
      
      // Create bounds that include the hottest zone and nearby areas
      const bounds = new LatLngBounds([]);
      bounds.extend(hottestZone.center);
      
      // Add nearby hot zones to bounds
      hotZones.slice(0, 3).forEach(zone => {
        bounds.extend(zone.center);
      });
      
      // Add properties in the area to bounds
      hottestZone.properties.forEach(property => {
        bounds.extend([property.coordinates.lat, property.coordinates.lng]);
      });
      
      mapBounds = bounds;
    }

    setSalesAnalysis({
      hotZones,
      mapCenter,
      mapZoom,
      mapBounds
    });
  };

  // Helper functions
  const extractCityFromAddress = (address: string): string => {
    const parts = address.split(',').map(part => part.trim());
    return parts[parts.length - 1] || parts[0] || '';
  };

  const extractAreaFromAddress = (address: string): string => {
    const parts = address.split(',').map(part => part.trim());
    return parts.slice(0, 2).join(', ') || address;
  };

  const addressSimilarity = (addr1: string, addr2: string): number => {
    const words1 = addr1.toLowerCase().split(/\s+/);
    const words2 = addr2.toLowerCase().split(/\s+/);
    const commonWords = words1.filter(word => words2.includes(word));
    return commonWords.length / Math.max(words1.length, words2.length);
  };

  const estimateCoordinatesFromAddress = (address: string): [number, number] => {
    // Simple estimation based on known Turkish cities
    const cityCoordinates: Record<string, [number, number]> = {
      'istanbul': [41.0082, 28.9784],
      'ankara': [39.9334, 32.8597],
      'izmir': [38.4192, 27.1287],
      'bursa': [40.1826, 29.0665],
      'antalya': [36.8969, 30.7133],
      'adana': [37.0000, 35.3213],
      'konya': [37.8667, 32.4833],
      'gaziantep': [37.0662, 37.3833],
      'adıyaman': [37.7648, 38.2786],
      'kahta': [37.7855, 38.6242]
    };

    const addressLower = address.toLowerCase();
    for (const [city, coords] of Object.entries(cityCoordinates)) {
      if (addressLower.includes(city)) {
        return coords;
      }
    }
    
    // Default to Turkey center
    return [39.9334, 32.8597];
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const formatCompactNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Harita Görünümü</h1>
          <p className="text-gray-600 mt-1">
            Satış yoğunluğuna göre otomatik odaklanma
          </p>
        </div>
        
        {/* Sales Analysis Summary */}
        {salesAnalysis.hotZones.length > 0 && (
          <div className="bg-gradient-to-r from-red-50 to-red-100 rounded-lg p-4 border border-red-200">
            <div className="flex items-center text-red-800">
              <TrendingUp className="w-5 h-5 mr-2" />
              <span className="font-semibold">En Yoğun Satış Bölgesi</span>
            </div>
            <div className="text-red-700 text-sm mt-1">
              {salesAnalysis.hotZones[0].area} - {salesAnalysis.hotZones[0].salesCount} satış
            </div>
          </div>
        )}
      </div>

      {/* Sales Statistics Cards */}
      {salesAnalysis.hotZones.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-red-100 text-sm">En Yoğun Bölge</div>
                <div className="text-2xl font-bold">{salesAnalysis.hotZones[0].salesCount}</div>
                <div className="text-red-200 text-xs">satış</div>
              </div>
              <Activity className="w-8 h-8 text-red-200" />
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-blue-100 text-sm">Toplam Hacim</div>
                <div className="text-2xl font-bold">
                  {formatCompactNumber(salesAnalysis.hotZones[0].totalVolume)}
                </div>
                <div className="text-blue-200 text-xs">TL</div>
              </div>
              <DollarSign className="w-8 h-8 text-blue-200" />
            </div>
          </div>

          <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-green-100 text-sm">Ort. Fiyat</div>
                <div className="text-2xl font-bold">
                  {formatCompactNumber(salesAnalysis.hotZones[0].averagePrice)}
                </div>
                <div className="text-green-200 text-xs">TL</div>
              </div>
              <BarChart3 className="w-8 h-8 text-green-200" />
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-purple-100 text-sm">Aktif İlan</div>
                <div className="text-2xl font-bold">{salesAnalysis.hotZones[0].properties.length}</div>
                <div className="text-purple-200 text-xs">ilan</div>
              </div>
              <MapPin className="w-8 h-8 text-purple-200" />
            </div>
          </div>
        </div>
      )}

      {/* Hot Zones List */}
      {salesAnalysis.hotZones.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <TrendingUp className="w-6 h-6 mr-2 text-red-600" />
            Satış Yoğunluk Bölgeleri
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {salesAnalysis.hotZones.slice(0, 6).map((zone, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-900">{zone.area}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    index === 0 ? 'bg-red-100 text-red-800' :
                    index === 1 ? 'bg-orange-100 text-orange-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    #{index + 1}
                  </span>
                </div>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Satış:</span>
                    <span className="font-semibold">{zone.salesCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Hacim:</span>
                    <span className="font-semibold">{formatCompactNumber(zone.totalVolume)} TL</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Ort. Fiyat:</span>
                    <span className="font-semibold">{formatCompactNumber(zone.averagePrice)} TL</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Aktif İlan:</span>
                    <span className="font-semibold">{zone.properties.length}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      <div className="h-[calc(100vh-12rem)] rounded-lg overflow-hidden shadow-md">
        <MapContainer
          center={salesAnalysis.mapCenter}
          zoom={salesAnalysis.mapZoom}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {/* Map Controller for auto-zoom */}
          <MapController 
            center={salesAnalysis.mapCenter} 
            zoom={salesAnalysis.mapZoom}
            bounds={salesAnalysis.mapBounds}
          />
          
          {/* Hot Zone Markers */}
          {salesAnalysis.hotZones.map((zone, index) => (
            <Marker
              key={`hotzone-${index}`}
              position={zone.center}
              icon={index === 0 ? hotZoneIcon : defaultIcon}
            >
              <Popup>
                <div className="p-2">
                  <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mb-2 ${
                    index === 0 ? 'bg-red-100 text-red-800' :
                    index === 1 ? 'bg-orange-100 text-orange-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    <TrendingUp className="w-3 h-3 mr-1" />
                    Satış Yoğunluk Bölgesi #{index + 1}
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{zone.area}</h3>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Toplam Satış:</span>
                      <span className="font-semibold text-red-600">{zone.salesCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Satış Hacmi:</span>
                      <span className="font-semibold text-blue-600">{formatPrice(zone.totalVolume)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Ortalama Fiyat:</span>
                      <span className="font-semibold text-green-600">{formatPrice(zone.averagePrice)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Aktif İlan:</span>
                      <span className="font-semibold text-purple-600">{zone.properties.length}</span>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
          
          {/* Property Markers */}
          {properties.map((property) => (
            <Marker
              key={property.id}
              position={[property.coordinates.lat, property.coordinates.lng]}
              icon={defaultIcon}
            >
              <Popup>
                <div className="p-2">
                  <img
                    src={property.images[0]}
                    alt={property.title}
                    className="w-full h-32 object-cover rounded-md mb-2"
                  />
                  <h3 className="font-semibold">{property.title}</h3>
                  <p className="text-sm text-gray-600">{property.address}</p>
                  <p className="text-primary-600 font-semibold mt-1">
                    {formatPrice(property.price)}
                  </p>
                  <div className="text-xs text-gray-500 mt-1">
                    {property.size} m² • {property.propertyType}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Legend */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <h3 className="font-semibold mb-3">Harita Açıklaması</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-500 rounded-full"></div>
            <span>En yoğun satış bölgesi (büyük marker)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span>Diğer satış yoğunluk bölgeleri</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
            <span>Aktif emlak ilanları</span>
          </div>
        </div>
        <div className="mt-3 text-xs text-gray-600">
          * Harita otomatik olarak en çok satış yapılan bölgeye odaklanır
        </div>
      </div>
    </div>
  );
};

export default MapView;