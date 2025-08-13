import { useState } from 'react';
import { PropertyType } from '../contexts/PropertyContext';
import AddressSelect from './AddressSelect';

interface ExchangeFormProps {
  propertyType: PropertyType;
  onSubmit?: (formData: any) => void;
}

const ExchangeForm = ({ propertyType, onSubmit }: ExchangeFormProps) => {
  const [selectedPropertyType, setSelectedPropertyType] = useState<PropertyType>(propertyType);
  const [exchangeType, setExchangeType] = useState('TASINMAZ_NAKIT');
  const [formData, setFormData] = useState({
    city: '',
    district: '',
    neighborhood: '',
  });

  const handleAddressChange = (address: { city: string; district: string; neighborhood: string }) => {
    setFormData(prev => ({
      ...prev,
      ...address
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const form = e.target as HTMLFormElement;
    const data = new FormData(form);
    
    const offerData = {
      propertyType: selectedPropertyType,
      exchangeType,
      address: formData,
      size: Number(data.get('size')),
      estimatedValue: Number(data.get('estimatedValue')),
      additionalPayment: data.get('additionalPayment') ? Number(data.get('additionalPayment')) : undefined,
      description: data.get('description') as string,
      // Property specific fields
      ...(selectedPropertyType === 'KONUT' && {
        residentialType: data.get('residentialType'),
        roomCount: data.get('roomCount'),
        buildingAge: Number(data.get('buildingAge')),
      }),
      ...(selectedPropertyType === 'ARSA' && {
        blockNo: data.get('blockNo'),
        parcelNo: data.get('parcelNo'),
        zoningStatus: data.get('zoningStatus'),
        titleDeedStatus: data.get('titleDeedStatus'),
      }),
      ...(selectedPropertyType === 'TARLA' && {
        blockNo: data.get('blockNo'),
        parcelNo: data.get('parcelNo'),
        zoningStatus: data.get('zoningStatus'),
        titleDeedStatus: data.get('titleDeedStatus'),
      }),
      ...(selectedPropertyType === 'IS_YERI' && {
        commercialType: data.get('commercialType'),
        usageStatus: data.get('usageStatus'),
        floorNumber: data.get('floorNumber') ? Number(data.get('floorNumber')) : undefined,
        totalFloors: data.get('totalFloors') ? Number(data.get('totalFloors')) : undefined,
      }),
    };
    
    if (onSubmit) {
      onSubmit(offerData);
    }
  };

  const renderPropertyFields = () => {
    switch (selectedPropertyType) {
      case 'ARSA':
        return (
          <div className="space-y-4">
            <h4 className="font-medium">Arsa Bilgileri</h4>
            
            <AddressSelect
              onAddressChange={handleAddressChange}
              initialValues={{}}
            />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="blockNo" className="form-label">Ada No</label>
                <input
                  type="text"
                  id="blockNo"
                  name="blockNo"
                  className="form-input"
                  required
                />
              </div>

              <div>
                <label htmlFor="parcelNo" className="form-label">Parsel No</label>
                <input
                  type="text"
                  id="parcelNo"
                  name="parcelNo"
                  className="form-input"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="size" className="form-label">Metrekare (m²)</label>
              <input
                type="number"
                id="size"
                name="size"
                className="form-input"
                required
              />
            </div>

            <div>
              <label htmlFor="zoningStatus" className="form-label">İmar Durumu</label>
              <select id="zoningStatus" name="zoningStatus" className="form-select" required>
                <option value="KONUT">Konut</option>
                <option value="TARLA">Tarla</option>
                <option value="TICARET">Ticari</option>
                <option value="SANAYI">Sanayi</option>
                <option value="TURIZM">Turizm</option>
                <option value="DIGER">Diğer</option>
              </select>
            </div>

            <div>
              <label htmlFor="titleDeedStatus" className="form-label">Tapu Durumu</label>
              <select id="titleDeedStatus" name="titleDeedStatus" className="form-select" required>
                <option value="HISSELI">Hisseli</option>
                <option value="MUSTAKIL">Müstakil</option>
                <option value="KAT_IRTIFAKI">Kat İrtifakı</option>
                <option value="KAT_MULKIYETI">Kat Mülkiyeti</option>
              </select>
            </div>
          </div>
        );

      case 'KONUT':
        return (
          <div className="space-y-4">
            <h4 className="font-medium">Konut Bilgileri</h4>

            <AddressSelect
              onAddressChange={handleAddressChange}
              initialValues={{}}
            />

            <div>
              <label htmlFor="residentialType" className="form-label">Konut Tipi</label>
              <select id="residentialType" name="residentialType" className="form-select" required>
                <option value="DAIRE">Daire</option>
                <option value="VILLA">Villa</option>
                <option value="MUSTAKIL_EV">Müstakil Ev</option>
                <option value="RESIDENCE">Rezidans</option>
                <option value="LOFT">Loft</option>
                <option value="DIGER">Diğer</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="size" className="form-label">Alan (m²)</label>
                <input type="number" id="size" name="size" className="form-input" required />
              </div>
              <div>
                <label htmlFor="roomCount" className="form-label">Oda Sayısı</label>
                <select id="roomCount" name="roomCount" className="form-select" required>
                  {['1+1', '2+1', '3+1', '4+1', '5+1', '6+1', '7+1'].map(count => (
                    <option key={count} value={count}>{count}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="buildingAge" className="form-label">Bina Yaşı</label>
              <select id="buildingAge" name="buildingAge" className="form-select" required>
                <option value="0">0 (Yeni)</option>
                <option value="1-5">1-5</option>
                <option value="6-10">6-10</option>
                <option value="11-20">11-20</option>
                <option value="21+">21+</option>
              </select>
            </div>
          </div>
        );

      case 'TARLA':
        return (
          <div className="space-y-4">
            <h4 className="font-medium">Tarla Bilgileri</h4>

            <AddressSelect
              onAddressChange={handleAddressChange}
              initialValues={{}}
            />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="blockNo" className="form-label">Ada No</label>
                <input type="text" id="blockNo" name="blockNo" className="form-input" required />
              </div>
              <div>
                <label htmlFor="parcelNo" className="form-label">Parsel No</label>
                <input type="text" id="parcelNo" name="parcelNo" className="form-input" required />
              </div>
            </div>

            <div>
              <label htmlFor="size" className="form-label">Metrekare (m²)</label>
              <input type="number" id="size" name="size" className="form-input" required />
            </div>

            <div>
              <label htmlFor="zoningStatus" className="form-label">İmar Durumu</label>
              <select id="zoningStatus" name="zoningStatus" className="form-select" required>
                <option value="KONUT">Konut</option>
                <option value="TARLA">Tarla</option>
                <option value="TICARET">Ticari</option>
                <option value="SANAYI">Sanayi</option>
                <option value="TURIZM">Turizm</option>
                <option value="DIGER">Diğer</option>
              </select>
            </div>

            <div>
              <label htmlFor="titleDeedStatus" className="form-label">Tapu Durumu</label>
              <select id="titleDeedStatus" name="titleDeedStatus" className="form-select" required>
                <option value="HISSELI">Hisseli</option>
                <option value="MUSTAKIL">Müstakil</option>
                <option value="KAT_IRTIFAKI">Kat İrtifakı</option>
                <option value="KAT_MULKIYETI">Kat Mülkiyeti</option>
              </select>
            </div>
          </div>
        );

      case 'IS_YERI':
        return (
          <div className="space-y-4">
            <h4 className="font-medium">İşyeri Bilgileri</h4>

            <AddressSelect
              onAddressChange={handleAddressChange}
              initialValues={{}}
            />

            <div>
              <label htmlFor="commercialType" className="form-label">Gayrimenkul Türü</label>
              <select id="commercialType" name="commercialType" className="form-select" required>
                <option value="DUKKAN">Dükkan</option>
                <option value="OFIS">Ofis</option>
                <option value="PLAZA">Plaza</option>
                <option value="DEPO">Depo</option>
                <option value="ATOLYE">Atölye</option>
                <option value="MAGAZA">Mağaza</option>
                <option value="FABRIKA">Fabrika</option>
                <option value="TARIM_TESISI">Tarım Tesisi</option>
                <option value="ARSA_UZERI_TICARI">Arsa Üzeri Ticari Hak</option>
                <option value="DIGER">Diğer</option>
              </select>
            </div>

            <div>
              <label htmlFor="usageStatus" className="form-label">Kullanım Durumu</label>
              <select id="usageStatus" name="usageStatus" className="form-select" required>
                <option value="BOS">Boş</option>
                <option value="KIRACILI">Kiracılı</option>
                <option value="KULLANIMDA">Kullanımda</option>
              </select>
            </div>

            <div>
              <label htmlFor="size" className="form-label">Alan (m²)</label>
              <input type="number" id="size" name="size" className="form-input" required />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="floorNumber" className="form-label">Bulunduğu Kat</label>
                <input type="number" id="floorNumber" name="floorNumber" className="form-input" />
              </div>
              <div>
                <label htmlFor="totalFloors" className="form-label">Kat Sayısı</label>
                <input type="number" id="totalFloors" name="totalFloors" className="form-input" />
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="card p-6">
        <div className="space-y-4">
          <div>
            <label htmlFor="exchangeType" className="form-label">Takas Tipi</label>
            <select
              id="exchangeType"
              name="exchangeType"
              className="form-select"
              value={exchangeType}
              onChange={(e) => setExchangeType(e.target.value)}
              required
            >
              <option value="TASINMAZ_NAKIT">Taşınmaz + Nakit</option>
              <option value="TASINMAZ_ALTIN">Taşınmaz + Altın</option>
              <option value="TASINMAZ_ARAC">Taşınmaz + Araç</option>
              <option value="TASINMAZ_SADECE">Taşınmaz Sadece</option>
            </select>
          </div>

          <div>
            <label htmlFor="exchangePropertyType" className="form-label">
              Takas etmek istediğiniz emlak kategorisi
            </label>
            <select
              id="exchangePropertyType"
              name="exchangePropertyType"
              className="form-select"
              value={selectedPropertyType}
              onChange={(e) => setSelectedPropertyType(e.target.value as PropertyType)}
              required
            >
              <option value="ARSA">Arsa</option>
              <option value="KONUT">Konut</option>
              <option value="TARLA">Tarla</option>
              <option value="IS_YERI">İşyeri</option>
            </select>
          </div>

          {renderPropertyFields()}

          <div>
            <label htmlFor="estimatedValue" className="form-label">Piyasa Değeri (TL)</label>
            <input
              type="number"
              id="estimatedValue"
              name="estimatedValue"
              className="form-input"
              required
            />
          </div>

          {exchangeType !== 'TASINMAZ_SADECE' && (
            <div>
              <label htmlFor="additionalPayment" className="form-label">
                {exchangeType === 'TASINMAZ_NAKIT' && 'Takas Harici Ödenecek Nakit (TL)'}
                {exchangeType === 'TASINMAZ_ALTIN' && 'Takas Harici Ödenecek Altın Değeri (TL)'}
                {exchangeType === 'TASINMAZ_ARAC' && 'Takas Harici Ödenecek Araç Değeri (TL)'}
              </label>
              <input
                type="number"
                id="additionalPayment"
                name="additionalPayment"
                className="form-input"
              />
            </div>
          )}

          <div>
            <label htmlFor="description" className="form-label">Ek Açıklama</label>
            <textarea
              id="description"
              name="description"
              className="form-input min-h-[100px]"
              placeholder="Takas teklifiniz hakkında ek bilgiler..."
            />
          </div>
        </div>
      </div>
    </form>
  );
};

export default ExchangeForm;