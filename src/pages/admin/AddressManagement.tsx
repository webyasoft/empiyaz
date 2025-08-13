import { useState } from 'react';
import { Upload, Download, Save, Plus, Trash2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import { turkishAddresses } from '../../data/turkishAddresses';
import type { Address, District, Neighborhood } from '../types/address';
import { useAuth } from '../../hooks/useAuth';
import { Navigate } from 'react-router-dom';

const AddressManagement = () => {
  const { isAdmin } = useAuth();
  
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  const [addresses, setAddresses] = useState<Address[]>(turkishAddresses);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target?.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: 'array' });
      
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      const formattedAddresses: Address[] = [];
      jsonData.forEach((row: any) => {
        const cityName = row['İl'];
        const districtName = row['İlçe'];
        const neighborhoodName = row['Mahalle'];

        let city = formattedAddresses.find(c => c.city === cityName);
        if (!city) {
          city = {
            id: crypto.randomUUID(),
            city: cityName,
            districts: []
          };
          formattedAddresses.push(city);
        }

        let district = city.districts.find(d => d.name === districtName);
        if (!district) {
          district = {
            id: crypto.randomUUID(),
            name: districtName,
            neighborhoods: []
          };
          city.districts.push(district);
        }

        if (!district.neighborhoods.find(n => n.name === neighborhoodName)) {
          district.neighborhoods.push({
            id: crypto.randomUUID(),
            name: neighborhoodName
          });
        }
      });

      setAddresses(formattedAddresses);
    };
    reader.readAsArrayBuffer(file);
  };

  const exportToExcel = () => {
    const data: any[] = [];
    addresses.forEach(city => {
      city.districts.forEach(district => {
        district.neighborhoods.forEach(neighborhood => {
          data.push({
            'İl': city.city,
            'İlçe': district.name,
            'Mahalle': neighborhood.name
          });
        });
      });
    });

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Addresses');
    XLSX.writeFile(workbook, 'turkiye-addresses.xlsx');
  };

  const addCity = () => {
    const cityName = prompt('Şehir adını giriniz:');
    if (cityName) {
      setAddresses(prev => [...prev, {
        id: crypto.randomUUID(),
        city: cityName,
        districts: []
      }]);
    }
  };

  const addDistrict = (cityId: string) => {
    const districtName = prompt('İlçe adını giriniz:');
    if (districtName) {
      setAddresses(prev => prev.map(city => {
        if (city.id === cityId) {
          return {
            ...city,
            districts: [...city.districts, {
              id: crypto.randomUUID(),
              name: districtName,
              neighborhoods: []
            }]
          };
        }
        return city;
      }));
    }
  };

  const addNeighborhood = (cityId: string, districtId: string) => {
    const neighborhoodName = prompt('Mahalle adını giriniz:');
    if (neighborhoodName) {
      setAddresses(prev => prev.map(city => {
        if (city.id === cityId) {
          return {
            ...city,
            districts: city.districts.map(district => {
              if (district.id === districtId) {
                return {
                  ...district,
                  neighborhoods: [...district.neighborhoods, {
                    id: crypto.randomUUID(),
                    name: neighborhoodName
                  }]
                };
              }
              return district;
            })
          };
        }
        return city;
      }));
    }
  };

  const deleteCity = (cityId: string) => {
    if (confirm('Bu şehri silmek istediğinizden emin misiniz?')) {
      setAddresses(prev => prev.filter(city => city.id !== cityId));
    }
  };

  const deleteDistrict = (cityId: string, districtId: string) => {
    if (confirm('Bu ilçeyi silmek istediğinizden emin misiniz?')) {
      setAddresses(prev => prev.map(city => {
        if (city.id === cityId) {
          return {
            ...city,
            districts: city.districts.filter(district => district.id !== districtId)
          };
        }
        return city;
      }));
    }
  };

  const deleteNeighborhood = (cityId: string, districtId: string, neighborhoodId: string) => {
    if (confirm('Bu mahalleyi silmek istediğinizden emin misiniz?')) {
      setAddresses(prev => prev.map(city => {
        if (city.id === cityId) {
          return {
            ...city,
            districts: city.districts.map(district => {
              if (district.id === districtId) {
                return {
                  ...district,
                  neighborhoods: district.neighborhoods.filter(n => n.id !== neighborhoodId)
                };
              }
              return district;
            })
          };
        }
        return city;
      }));
    }
  };

  const saveChanges = () => {
    // Canlı sistemde localStorage'a kaydet
    localStorage.setItem('turkishAddresses', JSON.stringify(addresses));
    
    // Ayrıca global adres verilerini güncelle
    window.dispatchEvent(new CustomEvent('addressesUpdated', { detail: addresses }));
    
    alert('Değişiklikler kaydedildi!');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Adres Yönetimi</h1>
        <div className="flex space-x-4">
          <label className="btn-outline cursor-pointer">
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileUpload}
              className="hidden"
            />
            <Upload className="w-4 h-4 mr-2" />
            Excel Yükle
          </label>
          <button onClick={exportToExcel} className="btn-outline">
            <Download className="w-4 h-4 mr-2" />
            Excel İndir
          </button>
          <button onClick={saveChanges} className="btn-primary">
            <Save className="w-4 h-4 mr-2" />
            Kaydet
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Cities */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Şehirler</h2>
            <button onClick={addCity} className="p-2 hover:bg-gray-100 rounded-full">
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-2">
            {addresses.map(city => (
              <div
                key={city.id}
                className={`p-3 rounded-lg cursor-pointer flex justify-between items-center ${
                  selectedCity === city.id ? 'bg-primary-50 border border-primary-200' : 'bg-white border'
                }`}
                onClick={() => setSelectedCity(city.id)}
              >
                <span>{city.city}</span>
                <div className="flex space-x-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      addDistrict(city.id);
                    }}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteCity(city.id);
                    }}
                    className="p-1 hover:bg-red-100 rounded text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Districts */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">İlçeler</h2>
          <div className="space-y-2">
            {selectedCity && addresses.find(c => c.id === selectedCity)?.districts.map(district => (
              <div
                key={district.id}
                className={`p-3 rounded-lg cursor-pointer flex justify-between items-center ${
                  selectedDistrict === district.id ? 'bg-primary-50 border border-primary-200' : 'bg-white border'
                }`}
                onClick={() => setSelectedDistrict(district.id)}
              >
                <span>{district.name}</span>
                <div className="flex space-x-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      addNeighborhood(selectedCity, district.id);
                    }}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteDistrict(selectedCity, district.id);
                    }}
                    className="p-1 hover:bg-red-100 rounded text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Neighborhoods */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Mahalleler</h2>
          <div className="space-y-2">
            {selectedCity && selectedDistrict && 
              addresses
                .find(c => c.id === selectedCity)
                ?.districts
                .find(d => d.id === selectedDistrict)
                ?.neighborhoods.map(neighborhood => (
                  <div
                    key={neighborhood.id}
                    className="p-3 rounded-lg bg-white border flex justify-between items-center"
                  >
                    <span>{neighborhood.name}</span>
                    <button
                      onClick={() => deleteNeighborhood(selectedCity, selectedDistrict, neighborhood.id)}
                      className="p-1 hover:bg-red-100 rounded text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddressManagement;