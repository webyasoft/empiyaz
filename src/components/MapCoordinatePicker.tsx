import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { MapPin, X, Check, Search } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import { Icon } from 'leaflet';

// Fix for default marker icon
const defaultIcon = new Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

interface MapCoordinatePickerProps {
  onCoordinateSelect: (lat: number, lng: number) => void;
  initialCoordinates?: { lat: number; lng: number };
  isOpen?: boolean;
  onClose?: () => void;
}

const MapClickHandler = ({ onMapClick }: { onMapClick: (lat: number, lng: number) => void }) => {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

const MapCoordinatePicker = ({ 
  onCoordinateSelect, 
  initialCoordinates, 
  isOpen = true, 
  onClose 
}: MapCoordinatePickerProps) => {
  const [selectedCoordinates, setSelectedCoordinates] = useState<{ lat: number; lng: number } | null>(
    initialCoordinates || null
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [mapCenter, setMapCenter] = useState<[number, number]>(
    initialCoordinates ? [initialCoordinates.lat, initialCoordinates.lng] : [39.9334, 32.8597]
  );
  const [mapZoom, setMapZoom] = useState(6);

  // Turkish cities with coordinates for quick selection
  const turkishCities = [
    { name: 'İstanbul', lat: 41.0082, lng: 28.9784 },
    { name: 'Ankara', lat: 39.9334, lng: 32.8597 },
    { name: 'İzmir', lat: 38.4192, lng: 27.1287 },
    { name: 'Bursa', lat: 40.1826, lng: 29.0665 },
    { name: 'Antalya', lat: 36.8969, lng: 30.7133 },
    { name: 'Adana', lat: 37.0000, lng: 35.3213 },
    { name: 'Konya', lat: 37.8667, lng: 32.4833 },
    { name: 'Gaziantep', lat: 37.0662, lng: 37.3833 },
    { name: 'Adıyaman', lat: 37.7648, lng: 38.2786 },
    { name: 'Kahta', lat: 37.7855, lng: 38.6242 }
  ];

  const handleCitySelect = (city: { name: string; lat: number; lng: number }) => {
    setSelectedCoordinates({ lat: city.lat, lng: city.lng });
    setMapCenter([city.lat, city.lng]);
    setMapZoom(12);
  };

  const handleMapClick = (lat: number, lng: number) => {
    setSelectedCoordinates({ lat, lng });
  };

  const handleSearchCity = () => {
    if (!searchTerm) return;
    
    const city = turkishCities.find(c => 
      c.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    if (city) {
      handleCitySelect(city);
      setSearchTerm('');
    } else {
      alert('Şehir bulunamadı. Lütfen listeden seçin veya haritada tıklayın.');
    }
  };

  const handleConfirm = () => {
    if (selectedCoordinates) {
      onCoordinateSelect(selectedCoordinates.lat, selectedCoordinates.lng);
      if (onClose) {
        onClose();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-4xl mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold flex items-center">
              <MapPin className="w-6 h-6 mr-2 text-primary-600" />
              Haritadan Konum Seç
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Haritada tıklayarak veya şehir seçerek konum belirleyin
            </p>
          </div>
          {onClose && (
            <button 
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 p-2"
            >
              <X className="w-6 h-6" />
            </button>
          )}
        </div>

        <div className="p-6 space-y-4">
          {/* Search and Quick Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Şehir Ara</label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  placeholder="Şehir adı yazın..."
                  className="flex-1 form-input"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearchCity()}
                />
                <button
                  onClick={handleSearchCity}
                  className="btn-primary px-4"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hızlı Erişim</label>
              <div className="flex flex-wrap gap-2">
                {turkishCities.slice(0, 5).map((city) => (
                  <button
                    key={city.name}
                    onClick={() => handleCitySelect(city)}
                    className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm hover:bg-primary-200 transition-colors"
                  >
                    {city.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Map */}
          <div className="h-96 rounded-lg overflow-hidden border">
            <MapContainer
              center={mapCenter}
              zoom={mapZoom}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              
              <MapClickHandler onMapClick={handleMapClick} />
              
              {selectedCoordinates && (
                <Marker
                  position={[selectedCoordinates.lat, selectedCoordinates.lng]}
                  icon={defaultIcon}
                />
              )}
            </MapContainer>
          </div>

          {/* Selected Coordinates Display */}
          {selectedCoordinates && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center text-green-800 mb-2">
                <Check className="w-5 h-5 mr-2" />
                <span className="font-medium">Konum Seçildi</span>
              </div>
              <div className="text-sm text-green-700">
                <div>Enlem: {selectedCoordinates.lat.toFixed(6)}</div>
                <div>Boylam: {selectedCoordinates.lng.toFixed(6)}</div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t bg-gray-50">
          <div className="flex justify-center space-x-3">
            {onClose && (
              <button
                onClick={onClose}
                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                İptal
              </button>
            )}
            <button
              onClick={handleConfirm}
              disabled={!selectedCoordinates}
              className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
            >
              <Check className="w-4 h-4" />
              <span>Konumu Seç</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapCoordinatePicker;