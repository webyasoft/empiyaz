import { useState, useEffect } from 'react';
import { turkishAddresses } from '../data/turkishAddresses';
import type { Address, District, Neighborhood } from '../types/address';

interface AddressSelectProps {
  onAddressChange: (address: {
    city: string;
    district: string;
    neighborhood: string;
  }) => void;
  initialValues?: {
    city?: string;
    district?: string;
    neighborhood?: string;
  };
}

const AddressSelect = ({ onAddressChange, initialValues }: AddressSelectProps) => {
  const [selectedCity, setSelectedCity] = useState(initialValues?.city || '');
  const [selectedDistrict, setSelectedDistrict] = useState(initialValues?.district || '');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState(initialValues?.neighborhood || '');
  
  const [districts, setDistricts] = useState<District[]>([]);
  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>([]);

  useEffect(() => {
    if (selectedCity) {
      const cityData = turkishAddresses.find(c => c.city === selectedCity);
      setDistricts(cityData?.districts || []);
      setSelectedDistrict('');
      setSelectedNeighborhood('');
    }
  }, [selectedCity]);

  useEffect(() => {
    if (selectedDistrict) {
      const districtData = districts.find(d => d.name === selectedDistrict);
      setNeighborhoods(districtData?.neighborhoods || []);
      setSelectedNeighborhood('');
    }
  }, [selectedDistrict, districts]);

  useEffect(() => {
    if (selectedCity && selectedDistrict && selectedNeighborhood) {
      onAddressChange({
        city: selectedCity,
        district: selectedDistrict,
        neighborhood: selectedNeighborhood
      });
    }
  }, [selectedCity, selectedDistrict, selectedNeighborhood, onAddressChange]);

  return (
    <div className="grid grid-cols-3 gap-4">
      <div>
        <label htmlFor="city" className="form-label">İl</label>
        <select
          id="city"
          className="form-select"
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
        >
          <option value="">İl Seçiniz</option>
          {turkishAddresses.map((address) => (
            <option key={address.id} value={address.city}>
              {address.city}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="district" className="form-label">İlçe</label>
        <select
          id="district"
          className="form-select"
          value={selectedDistrict}
          onChange={(e) => setSelectedDistrict(e.target.value)}
          disabled={!selectedCity}
        >
          <option value="">İlçe Seçiniz</option>
          {districts.map((district) => (
            <option key={district.id} value={district.name}>
              {district.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="neighborhood" className="form-label">Mahalle</label>
        <select
          id="neighborhood"
          className="form-select"
          value={selectedNeighborhood}
          onChange={(e) => setSelectedNeighborhood(e.target.value)}
          disabled={!selectedDistrict}
        >
          <option value="">Mahalle Seçiniz</option>
          {neighborhoods.map((neighborhood) => (
            <option key={neighborhood.id} value={neighborhood.name}>
              {neighborhood.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default AddressSelect;