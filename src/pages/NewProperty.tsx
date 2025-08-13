import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProperty } from '../hooks/useProperty';
import { 
  Property, 
  PropertyType, 
  SaleType,
  ResidentialType,
  ZoningStatus,
  TitleDeedStatus,
  CommissionType 
} from '../contexts/PropertyContext';
import { MapPin, Timer, Gavel, Share2, ArrowLeftRight, Upload, X, Image } from 'lucide-react';
import ExchangeForm from '../components/ExchangeForm';
import MapCoordinatePicker from '../components/MapCoordinatePicker';
import AddressSelect from '../components/AddressSelect';

const NewProperty = () => {
  const navigate = useNavigate();
  const { createProperty } = useProperty();
  const [loading, setLoading] = useState(false);
  const [propertyType, setPropertyType] = useState<PropertyType>('KONUT');
  const [saleType, setSaleType] = useState<SaleType>('NORMAL');
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [selectedCoordinates, setSelectedCoordinates] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);

  const [addressData, setAddressData] = useState({
    city: '',
    district: '',
    neighborhood: '',
    address: ''
  });

  const handleAddressChange = (address: { city: string; district: string; neighborhood: string }) => {
    setAddressData({
      city: address.city,
      district: address.district,
      neighborhood: address.neighborhood,
      address: `${address.neighborhood}, ${address.district}, ${address.city}`
    });
  };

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

  const commissionTypes = [
    { value: '10', label: '%10' },
    { value: '20', label: '%20' },
    { value: '30', label: '%30' },
    { value: '40', label: '%40' },
    { value: '50', label: '%50' },
    { value: '60', label: '%60' },
    { value: '70', label: '%70' },
    { value: '80', label: '%80' },
    { value: '90', label: '%90' },
    { value: '100', label: '%100' },
    { value: 'NO_COMMISSION', label: 'Komisyon verilmeyecek' },
    { value: 'BUYER_ONLY', label: 'Sadece alıcı komisyonu verilecek' },
    { value: 'SELLER_ONLY', label: 'Sadece Satıcı Komisyon' },
    { value: 'EQUAL_SPLIT', label: 'Komisyonlar Eşit Pay Edilecek' },
    { value: 'COMMISSION_FREE', label: 'Komisyonsuz' },
    { value: 'OFFICE_PROPERTY_5', label: 'Mülk Ofisimize ait satıştan kar %5 kar verilecektir' },
    { value: 'OFFICE_PROPERTY_10', label: 'Mülk Ofisimize ait satıştan kar %10 kar verilecektir' },
    { value: 'OFFICE_PROPERTY_15', label: 'Mülk Ofisimize ait satıştan kar %15 kar verilecektir' },
    { value: 'OFFICE_PROPERTY_20', label: 'Mülk Ofisimize ait satıştan kar %20 kar verilecektir' },
    { value: 'OFFICE_PROPERTY_25', label: 'Mülk Ofisimize ait satıştan kar %25 kar verilecektir' },
    { value: 'OFFICE_PROPERTY_30', label: 'Mülk Ofisimize ait satıştan kar %30 kar verilecektir' },
    { value: 'OFFICE_PROPERTY_35', label: 'Mülk Ofisimize ait satıştan kar %35 kar verilecektir' },
  ];

  const farOptions = [0.20, 0.30, 0.50, 0.75, 1.00, 1.50, 2.00, 2.50, 3.00];
  const heightOptions = ['6.50 m', '9.50 m', '12.50 m', '15.50 m', '18.50 m', 'Serbest'];
  const buildingAges = Array.from({ length: 30 }, (_, i) => i + 1);
  const roomCounts = [
    '1+0', '1+1', '2+0', '2+1', '2+2', '3+0', '3+1', '3+2', 
    '4+0', '4+1', '4+2', '5+0', '5+1', '5+2', '6+0', '6+1', '6+2',
    '7+0', '7+1', '7+2', '8+0', '8+1', '8+2', '9+0', '9+1', '9+2',
    '10+0', '10+1', '10+2', '10+3'
  ];

  const commercialTypes = [
    'DUKKAN', 'OFIS', 'PLAZA', 'DEPO', 'ATOLYE', 'MAGAZA', 
    'FABRIKA', 'TARIM_TESISI', 'ARSA_UZERI_TICARI', 'DIGER'
  ];

  const commercialTypeLabels = {
    'DUKKAN': 'Dükkan',
    'OFIS': 'Ofis',
    'PLAZA': 'Plaza',
    'DEPO': 'Depo',
    'ATOLYE': 'Atölye',
    'MAGAZA': 'Mağaza',
    'FABRIKA': 'Fabrika',
    'TARIM_TESISI': 'Tarım Tesisi',
    'ARSA_UZERI_TICARI': 'Arsa Üzeri Ticari Hak',
    'DIGER': 'Diğer'
  };

  const usageStatuses = ['BOS', 'KIRACILI', 'KULLANIMDA'];
  const usageStatusLabels = {
    'BOS': 'Boş',
    'KIRACILI': 'Kiracılı',
    'KULLANIMDA': 'Kullanımda'
  };

  const handleCoordinateSelect = (lat: number, lng: number) => {
    setSelectedCoordinates({ lat, lng });
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newFiles = Array.from(files);
    const newImageUrls: string[] = [];

    newFiles.forEach(file => {
      if (file.type.startsWith('image/')) {
        const url = URL.createObjectURL(file);
        newImageUrls.push(url);
      }
    });

    setImageFiles(prev => [...prev, ...newFiles]);
    setSelectedImages(prev => [...prev, ...newImageUrls]);
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
    setImageFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    
    // Koordinat kontrolü
    if (!selectedCoordinates) {
      alert('Lütfen haritadan konum seçiniz!');
      setLoading(false);
      return;
    }
    
    // Adres kontrolü
    if (!addressData.city || !addressData.district || !addressData.neighborhood) {
      alert('Lütfen il, ilçe ve mahalle seçiniz!');
      setLoading(false);
      return;
    }
    
    try {
      const propertyData: Omit<Property, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'priceRatings'> = {
        title: formData.get('title') as string,
        description: formData.get('description') as string,
        price: Number(formData.get('price')),
        propertyType: formData.get('propertyType') as PropertyType,
        saleType: formData.get('saleType') as SaleType,
        images: [(formData.get('imageUrl') as string) || 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg'],
        address: addressData.address,
        city: addressData.city,
        district: addressData.district,
        neighborhood: addressData.neighborhood,
        coordinates: selectedCoordinates,
        size: Number(formData.get('size')),
        agentId: '1',
        commission: {
          type: formData.get('commissionType') as CommissionType,
          fee: formData.get('commissionFee') ? Number(formData.get('commissionFee')) : undefined,
        },
      };

      // KONUT özelliklerini sadece KONUT için ekle
      if (propertyType === 'KONUT') {
        propertyData.residentialType = formData.get('residentialType') as ResidentialType;
        propertyData.buildingAge = Number(formData.get('buildingAge'));
        propertyData.roomCount = formData.get('roomCount') as string;
      }

      // ARSA ve TARLA için ortak özellikler
      if (propertyType === 'ARSA' || propertyType === 'TARLA') {
        propertyData.zoningStatus = formData.get('zoningStatus') as ZoningStatus;
        propertyData.blockNumber = Number(formData.get('blockNumber'));
        propertyData.parcelNumber = Number(formData.get('parcelNumber'));
        propertyData.titleDeedStatus = formData.get('titleDeedStatus') as TitleDeedStatus;
        
        // ARSA için ek özellikler
        if (propertyType === 'ARSA') {
          propertyData.far = Number(formData.get('far'));
          propertyData.height = formData.get('height') as string;
        }
      }

      // İŞ YERİ özelliklerini sadece İŞ YERİ için ekle
      if (propertyType === 'IS_YERI') {
        // İş yeri için gerekli alanları ekle
        const commercialType = formData.get('commercialType') as string;
        const usageStatus = formData.get('usageStatus') as string;
        const floorNumber = formData.get('floorNumber');
        const totalFloors = formData.get('totalFloors');
        
        // Bu alanları property objesine eklemek için type'ı genişletmek gerekebilir
        // Şimdilik description'a ekleyelim
        propertyData.description += `\n\nİş Yeri Detayları:\n- Tür: ${commercialTypeLabels[commercialType as keyof typeof commercialTypeLabels] || commercialType}\n- Kullanım: ${usageStatusLabels[usageStatus as keyof typeof usageStatusLabels] || usageStatus}`;
        
        if (floorNumber) {
          propertyData.description += `\n- Bulunduğu Kat: ${floorNumber}`;
        }
        if (totalFloors) {
          propertyData.description += `\n- Toplam Kat: ${totalFloors}`;
        }
      }

      if (saleType === 'PAYLI') {
        const totalShares = Number(formData.get('totalShares'));
        const pricePerShare = Number(formData.get('price')) / totalShares;
        
        propertyData.sharedSaleDetails = {
          totalShares,
          pricePerShare,
          soldShares: 0,
          participants: []
        };
      }

      if (saleType === 'ACIK_ARTIRMA') {
        propertyData.auctionDetails = {
          startDate: formData.get('auctionStartDate') as string,
          endDate: formData.get('auctionEndDate') as string,
          startingBid: Number(formData.get('startingBid')),
          minBidIncrement: Number(formData.get('minBidIncrement')),
        };
      }

      const newProperty = await createProperty(propertyData);
      navigate(`/properties/${newProperty.id}`);
    } catch (error) {
      console.error('Failed to create property:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Yeni İlan Ekle</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card p-6 space-y-6">
          <div>
            <label htmlFor="title" className="form-label">İlan Başlığı</label>
            <input type="text" id="title" name="title" required className="form-input" />
          </div>

          <div>
            <label htmlFor="description" className="form-label">Açıklama</label>
            <textarea id="description" name="description" required className="form-input min-h-[100px]" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="propertyType" className="form-label">İlan Türü</label>
              <select 
                id="propertyType" 
                name="propertyType" 
                required 
                className="form-select"
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value as PropertyType)}
              >
                <option value="KONUT">Konut</option>
                <option value="ARSA">Arsa</option>
                <option value="TARLA">Tarla</option>
                <option value="IS_YERI">İş Yeri</option>
              </select>
            </div>

            <div>
              <label htmlFor="saleType" className="form-label">Satış Türü</label>
              <select 
                id="saleType" 
                name="saleType" 
                required 
                className="form-select"
                value={saleType}
                onChange={(e) => setSaleType(e.target.value as SaleType)}
              >
                <option value="NORMAL">Normal</option>
                <option value="TAKAS">Takas</option>
                <option value="PAYLI">Paylı</option>
                <option value="ACIK_ARTIRMA">Açık Artırma</option>
              </select>
            </div>
          </div>

          {/* KONUT ÖZELLİKLERİ - Sadece KONUT için */}
          {propertyType === 'KONUT' && (
            <div className="space-y-4 bg-blue-50 p-4 rounded-lg border border-blue-200">
              <h3 className="text-lg font-semibold text-blue-900">Konut Özellikleri</h3>
              
              <div>
                <label htmlFor="residentialType" className="form-label">Konut Tipi</label>
                <select id="residentialType" name="residentialType" required className="form-select">
                  {residentialTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="buildingAge" className="form-label">Bina Yaşı</label>
                  <select id="buildingAge" name="buildingAge" required className="form-select">
                    {buildingAges.map(age => (
                      <option key={age} value={age}>
                        {age}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="roomCount" className="form-label">Oda Sayısı</label>
                  <select id="roomCount" name="roomCount" required className="form-select">
                    {roomCounts.map(count => (
                      <option key={count} value={count}>
                        {count}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* ARSA ÖZELLİKLERİ - Sadece ARSA için */}
          {propertyType === 'ARSA' && (
            <div className="space-y-4 bg-green-50 p-4 rounded-lg border border-green-200">
              <h3 className="text-lg font-semibold text-green-900">Arsa Özellikleri</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="blockNumber" className="form-label">Ada No</label>
                  <input
                    type="number"
                    id="blockNumber"
                    name="blockNumber"
                    required
                    className="form-input"
                    min="1"
                    placeholder="Ada numarası"
                  />
                </div>

                <div>
                  <label htmlFor="parcelNumber" className="form-label">Parsel No</label>
                  <input
                    type="number"
                    id="parcelNumber"
                    name="parcelNumber"
                    required
                    className="form-input"
                    min="1"
                    placeholder="Parsel numarası"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="zoningStatus" className="form-label">İmar Durumu</label>
                <select id="zoningStatus" name="zoningStatus" required className="form-select">
                  {zoningStatuses.map(status => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="titleDeedStatus" className="form-label">Tapu Durumu</label>
                <select id="titleDeedStatus" name="titleDeedStatus" required className="form-select">
                  {titleDeedStatuses.map(status => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="far" className="form-label">KAKS (Emsal)</label>
                  <select id="far" name="far" required className="form-select">
                    {farOptions.map(far => (
                      <option key={far} value={far}>
                        {far.toFixed(2)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="height" className="form-label">Gabari (Yükseklik)</label>
                  <select id="height" name="height" required className="form-select">
                    {heightOptions.map(height => (
                      <option key={height} value={height}>
                        {height}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* TARLA ÖZELLİKLERİ - Sadece TARLA için */}
          {propertyType === 'TARLA' && (
            <div className="space-y-4 bg-yellow-50 p-4 rounded-lg border border-yellow-200">
              <h3 className="text-lg font-semibold text-yellow-900">Tarla Özellikleri</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="blockNumber" className="form-label">Ada No</label>
                  <input
                    type="number"
                    id="blockNumber"
                    name="blockNumber"
                    required
                    className="form-input"
                    min="1"
                    placeholder="Ada numarası"
                  />
                </div>

                <div>
                  <label htmlFor="parcelNumber" className="form-label">Parsel No</label>
                  <input
                    type="number"
                    id="parcelNumber"
                    name="parcelNumber"
                    required
                    className="form-input"
                    min="1"
                    placeholder="Parsel numarası"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="zoningStatus" className="form-label">İmar Durumu</label>
                <select id="zoningStatus" name="zoningStatus" required className="form-select">
                  {zoningStatuses.map(status => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="titleDeedStatus" className="form-label">Tapu Durumu</label>
                <select id="titleDeedStatus" name="titleDeedStatus" required className="form-select">
                  {titleDeedStatuses.map(status => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* İŞ YERİ ÖZELLİKLERİ - Sadece İŞ YERİ için */}
          {propertyType === 'IS_YERI' && (
            <div className="space-y-4 bg-purple-50 p-4 rounded-lg border border-purple-200">
              <h3 className="text-lg font-semibold text-purple-900">İş Yeri Özellikleri</h3>
              
              <div>
                <label htmlFor="commercialType" className="form-label">Gayrimenkul Türü</label>
                <select id="commercialType" name="commercialType" required className="form-select">
                  {commercialTypes.map(type => (
                    <option key={type} value={type}>
                      {commercialTypeLabels[type as keyof typeof commercialTypeLabels]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="usageStatus" className="form-label">Kullanım Durumu</label>
                <select id="usageStatus" name="usageStatus" required className="form-select">
                  {usageStatuses.map(status => (
                    <option key={status} value={status}>
                      {usageStatusLabels[status as keyof typeof usageStatusLabels]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="floorNumber" className="form-label">Bulunduğu Kat</label>
                  <input 
                    type="number" 
                    id="floorNumber" 
                    name="floorNumber" 
                    className="form-input"
                    placeholder="Kat numarası (opsiyonel)"
                  />
                </div>
                <div>
                  <label htmlFor="totalFloors" className="form-label">Toplam Kat Sayısı</label>
                  <input 
                    type="number" 
                    id="totalFloors" 
                    name="totalFloors" 
                    className="form-input"
                    placeholder="Toplam kat (opsiyonel)"
                  />
                </div>
              </div>
            </div>
          )}

          {/* PAYLI SATIŞ DETAYLARI */}
          {saleType === 'PAYLI' && (
            <div className="card p-6 space-y-6">
              <div className="flex items-center space-x-2 mb-4">
                <Share2 className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-blue-700">Paylı Satış Detayları</h3>
              </div>

              <div>
                <label htmlFor="totalShares" className="form-label">Toplam Pay Sayısı</label>
                <input
                  type="number"
                  id="totalShares"
                  name="totalShares"
                  required
                  className="form-input"
                  min="2"
                  max="100"
                />
                <p className="mt-1 text-sm text-gray-500">
                  Mülk kaç paya bölünecek? (2-100 arası)
                </p>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="font-medium text-blue-700">Pay Başına Düşen Fiyat</div>
                <div className="text-sm text-blue-600 mt-1">
                  Pay başına düşen fiyat, toplam fiyatın pay sayısına bölünmesiyle otomatik hesaplanacaktır.
                </div>
              </div>
            </div>
          )}

          {/* AÇIK ARTIRMA DETAYLARI */}
          {saleType === 'ACIK_ARTIRMA' && (
            <div className="space-y-4 bg-red-50 p-4 rounded-lg border border-red-100">
              <div className="flex items-center space-x-2 mb-4">
                <Gavel className="w-5 h-5 text-red-600" />
                <h3 className="text-lg font-semibold text-red-700">Açık Artırma Detayları</h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="auctionStartDate" className="form-label">Başlangıç Tarihi</label>
                  <input
                    type="datetime-local"
                    id="auctionStartDate"
                    name="auctionStartDate"
                    required
                    className="form-input"
                  />
                </div>

                <div>
                  <label htmlFor="auctionEndDate" className="form-label">Bitiş Tarihi</label>
                  <input
                    type="datetime-local"
                    id="auctionEndDate"
                    name="auctionEndDate"
                    required
                    className="form-input"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="startingBid" className="form-label">Başlangıç Fiyatı</label>
                <input
                  type="number"
                  id="startingBid"
                  name="startingBid"
                  required
                  className="form-input"
                  min="0"
                />
              </div>

              <div>
                <label htmlFor="minBidIncrement" className="form-label">Minimum Artırım Tutarı</label>
                <input
                  type="number"
                  id="minBidIncrement"
                  name="minBidIncrement"
                  required
                  className="form-input"
                  min="0"
                />
              </div>
            </div>
          )}

          {/* TAKAS DETAYLARI */}
          {saleType === 'TAKAS' && (
            <div className="space-y-4 bg-amber-50 p-4 rounded-lg border border-amber-100">
              <div className="flex items-center space-x-2 mb-4">
                <ArrowLeftRight className="w-5 h-5 text-amber-600" />
                <h3 className="text-lg font-semibold text-amber-700">Takas Detayları</h3>
              </div>
              <ExchangeForm propertyType={propertyType} />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="price" className="form-label">
                {saleType === 'ACIK_ARTIRMA' ? 'Piyasa Değeri' : 'Fiyat'}
              </label>
              <input type="number" id="price" name="price" required className="form-input" />
            </div>

            <div>
              <label htmlFor="size" className="form-label">Alan (m²)</label>
              <input type="number" id="size" name="size" required className="form-input" />
            </div>
          </div>

          {/* Fotoğraf Yükleme Bölümü */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="form-label">Fotoğraflar</label>
              <label className="btn-primary cursor-pointer flex items-center space-x-2">
                <Upload className="w-4 h-4" />
                <span>Fotoğraf Seç</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
            
            {selectedImages.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {selectedImages.map((image, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={image}
                      alt={`Fotoğraf ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg border border-gray-200"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <div className="absolute bottom-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-xs">
                      {index + 1}
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {selectedImages.length === 0 && (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <Image className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 mb-2">Henüz fotoğraf seçilmedi</p>
                <p className="text-sm text-gray-400">
                  Yukarıdaki "Fotoğraf Seç" butonunu kullanarak birden fazla fotoğraf ekleyebilirsiniz
                </p>
              </div>
            )}
            
            <div className="text-sm text-gray-500">
              <p>• Birden fazla fotoğraf seçebilirsiniz</p>
              <p>• Desteklenen formatlar: JPG, PNG, GIF</p>
              <p>• İlk fotoğraf ana görsel olarak kullanılacaktır</p>
            </div>
          </div>
        </div>

        <div className="card p-6 space-y-6">
          <h2 className="text-xl font-semibold">Konum Bilgileri</h2>

          {/* Adres Seçimi - Sadece Listeden Seçim */}
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center">
              <MapPin className="w-5 h-5 mr-2" />
              Adres Bilgileri
            </h3>
            <AddressSelect
              onAddressChange={handleAddressChange}
              initialValues={{}}
            />
          </div>

          {/* Harita Koordinat Seçici */}
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-blue-900 flex items-center">
                  <MapPin className="w-5 h-5 mr-2" />
                  Konum Seçimi
                </h3>
                <p className="text-sm text-blue-700 mt-1">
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
              <div className="bg-white p-4 rounded-lg border border-blue-200">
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
        </div>

        <div className="card p-6 space-y-6">
          <h2 className="text-xl font-semibold">Komisyon Bilgileri</h2>

          <div>
            <label htmlFor="commissionType" className="form-label">Paylaşılacak Komisyon</label>
            <select id="commissionType" name="commissionType" required className="form-select">
              {commissionTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="commissionFee" className="form-label">Ücret (TL)</label>
            <input
              type="number"
              id="commissionFee"
              name="commissionFee"
              className="form-input"
              placeholder="Komisyon ücreti giriniz"
              min="0"
            />
            <p className="mt-1 text-sm text-gray-500">
              Bu ücret komisyon hesaplamalarında kullanılacaktır
            </p>
          </div>
        </div>

        <div className="flex justify-end space-x-4">
          <button type="button" onClick={() => navigate('/properties')} 
            className="btn-outline">
            İptal
          </button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Kaydediliyor...' : 'İlanı Yayınla'}
          </button>
        </div>
      </form>

      {/* Map Coordinate Picker Modal */}
      <MapCoordinatePicker
        isOpen={showMapPicker}
        onClose={() => setShowMapPicker(false)}
        onCoordinateSelect={handleCoordinateSelect}
        initialCoordinates={selectedCoordinates || undefined}
      />
    </div>
  );
};

export default NewProperty;