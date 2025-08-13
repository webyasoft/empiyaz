import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProperty } from '../hooks/useProperty';
import { useAuth } from '../hooks/useAuth';
import { 
  Property, 
  PropertyType, 
  SaleType,
  ResidentialType,
  ZoningStatus,
  TitleDeedStatus,
  CommissionType 
} from '../contexts/PropertyContext';
import { MapPin, Timer, Gavel, Share2, ArrowLeftRight, Upload, X, Image, Save, ArrowLeft } from 'lucide-react';
import ExchangeForm from '../components/ExchangeForm';
import MapCoordinatePicker from '../components/MapCoordinatePicker';
import AddressSelect from '../components/AddressSelect';

const PropertyEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getPropertyById, updateProperty } = useProperty();
  const { user, isAdmin } = useAuth();
  const [loading, setLoading] = useState(false);
  const [property, setProperty] = useState<Property | null>(null);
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

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: 0,
    size: 0,
    propertyType: 'KONUT' as PropertyType,
    saleType: 'NORMAL' as SaleType,
    residentialType: 'DAIRE' as ResidentialType,
    buildingAge: 1,
    roomCount: '3+1',
    zoningStatus: 'KONUT' as ZoningStatus,
    blockNumber: 0,
    parcelNumber: 0,
    titleDeedStatus: 'MUSTAKIL' as TitleDeedStatus,
    far: 1.0,
    height: '9.50 m',
    commissionType: '50' as CommissionType,
    commissionFee: 0,
    totalShares: 2,
    auctionStartDate: '',
    auctionEndDate: '',
    startingBid: 0,
    minBidIncrement: 0,
  });

  useEffect(() => {
    if (!id) {
      navigate('/properties');
      return;
    }

    const foundProperty = getPropertyById(id);
    if (!foundProperty) {
      navigate('/properties');
      return;
    }

    // Check permissions
    if (!isAdmin && foundProperty.agentId !== user?.id) {
      navigate('/properties');
      return;
    }

    setProperty(foundProperty);
    
    // Initialize form data
    setFormData({
      title: foundProperty.title,
      description: foundProperty.description,
      price: foundProperty.price,
      size: foundProperty.size,
      propertyType: foundProperty.propertyType,
      saleType: foundProperty.saleType,
      residentialType: foundProperty.residentialType || 'DAIRE',
      buildingAge: foundProperty.buildingAge || 1,
      roomCount: foundProperty.roomCount || '3+1',
      zoningStatus: foundProperty.zoningStatus || 'KONUT',
      blockNumber: foundProperty.blockNumber || 0,
      parcelNumber: foundProperty.parcelNumber || 0,
      titleDeedStatus: foundProperty.titleDeedStatus || 'MUSTAKIL',
      far: foundProperty.far || 1.0,
      height: foundProperty.height || '9.50 m',
      commissionType: foundProperty.commission.type,
      commissionFee: foundProperty.commission.fee || 0,
      totalShares: foundProperty.sharedSaleDetails?.totalShares || 2,
      auctionStartDate: foundProperty.auctionDetails?.startDate || '',
      auctionEndDate: foundProperty.auctionDetails?.endDate || '',
      startingBid: foundProperty.auctionDetails?.startingBid || 0,
      minBidIncrement: foundProperty.auctionDetails?.minBidIncrement || 0,
    });

    // Initialize address data
    setAddressData({
      city: foundProperty.city,
      district: foundProperty.district,
      neighborhood: foundProperty.neighborhood,
      address: foundProperty.address
    });

    // Initialize coordinates
    setSelectedCoordinates(foundProperty.coordinates);

    // Initialize images
    setSelectedImages(foundProperty.images || []);
  }, [id, getPropertyById, navigate, isAdmin, user]);

  const handleAddressChange = (address: { city: string; district: string; neighborhood: string }) => {
    setAddressData({
      city: address.city,
      district: address.district,
      neighborhood: address.neighborhood,
      address: `${address.neighborhood}, ${address.district}, ${address.city}`
    });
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
    
    if (!property) return;
    
    setLoading(true);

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

    // Fotoğraf kontrolü
    if (selectedImages.length === 0) {
      alert('Lütfen en az 1 fotoğraf ekleyiniz!');
      setLoading(false);
      return;
    }
    
    try {
      const updateData: Partial<Property> = {
        title: formData.title,
        description: formData.description,
        price: formData.price,
        propertyType: formData.propertyType,
        saleType: formData.saleType,
        images: selectedImages,
        address: addressData.address,
        city: addressData.city,
        district: addressData.district,
        neighborhood: addressData.neighborhood,
        coordinates: selectedCoordinates,
        size: formData.size,
        commission: {
          type: formData.commissionType,
          fee: formData.commissionFee || undefined,
        },
      };

      // KONUT özelliklerini sadece KONUT için ekle
      if (formData.propertyType === 'KONUT') {
        updateData.residentialType = formData.residentialType;
        updateData.buildingAge = formData.buildingAge;
        updateData.roomCount = formData.roomCount;
      }

      // ARSA ve TARLA için ortak özellikler
      if (formData.propertyType === 'ARSA' || formData.propertyType === 'TARLA') {
        updateData.zoningStatus = formData.zoningStatus;
        updateData.blockNumber = formData.blockNumber;
        updateData.parcelNumber = formData.parcelNumber;
        updateData.titleDeedStatus = formData.titleDeedStatus;
        
        // ARSA için ek özellikler
        if (formData.propertyType === 'ARSA') {
          updateData.far = formData.far;
          updateData.height = formData.height;
        }
      }

      if (formData.saleType === 'PAYLI') {
        const currentSoldShares = property.sharedSaleDetails?.soldShares || 0;
        const pricePerShare = formData.price / formData.totalShares;
        
        updateData.sharedSaleDetails = {
          totalShares: formData.totalShares,
          pricePerShare,
          soldShares: currentSoldShares,
          participants: property.sharedSaleDetails?.participants || []
        };
      }

      if (formData.saleType === 'ACIK_ARTIRMA') {
        updateData.auctionDetails = {
          startDate: formData.auctionStartDate,
          endDate: formData.auctionEndDate,
          startingBid: formData.startingBid,
          minBidIncrement: formData.minBidIncrement,
          currentBid: property.auctionDetails?.currentBid,
        };
      }

      await updateProperty(property.id, updateData);
      navigate(`/properties/${property.id}`);
    } catch (error) {
      console.error('Failed to update property:', error);
      alert('İlan güncellenirken hata oluştu!');
    } finally {
      setLoading(false);
    }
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

  if (!property) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900">İlan bulunamadı</h2>
          <p className="mt-2 text-gray-600">Bu ilan mevcut değil veya düzenleme yetkiniz yok.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center space-x-4 mb-8">
        <button
          onClick={() => navigate(`/properties/${property.id}`)}
          className="btn-outline flex items-center space-x-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>İlana Dön</span>
        </button>
        <div>
          <h1 className="text-3xl font-bold">İlan Düzenle</h1>
          <p className="text-gray-600">İlan No: {property.listingNumber}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card p-6 space-y-6">
          <div>
            <label htmlFor="title" className="form-label">İlan Başlığı</label>
            <input 
              type="text" 
              id="title" 
              className="form-input" 
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              required 
            />
          </div>

          <div>
            <label htmlFor="description" className="form-label">Açıklama</label>
            <textarea 
              id="description" 
              className="form-input min-h-[100px]"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              required 
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="propertyType" className="form-label">İlan Türü</label>
              <select 
                id="propertyType" 
                className="form-select"
                value={formData.propertyType}
                onChange={(e) => setFormData(prev => ({ ...prev, propertyType: e.target.value as PropertyType }))}
                required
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
                className="form-select"
                value={formData.saleType}
                onChange={(e) => setFormData(prev => ({ ...prev, saleType: e.target.value as SaleType }))}
                required
              >
                <option value="NORMAL">Normal</option>
                <option value="TAKAS">Takas</option>
                <option value="PAYLI">Paylı</option>
                <option value="ACIK_ARTIRMA">Açık Artırma</option>
              </select>
            </div>
          </div>

          {/* KONUT ÖZELLİKLERİ */}
          {formData.propertyType === 'KONUT' && (
            <div className="space-y-4 bg-blue-50 p-4 rounded-lg border border-blue-200">
              <h3 className="text-lg font-semibold text-blue-900">Konut Özellikleri</h3>
              
              <div>
                <label htmlFor="residentialType" className="form-label">Konut Tipi</label>
                <select 
                  id="residentialType" 
                  className="form-select"
                  value={formData.residentialType}
                  onChange={(e) => setFormData(prev => ({ ...prev, residentialType: e.target.value as ResidentialType }))}
                  required
                >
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
                  <select 
                    id="buildingAge" 
                    className="form-select"
                    value={formData.buildingAge}
                    onChange={(e) => setFormData(prev => ({ ...prev, buildingAge: Number(e.target.value) }))}
                    required
                  >
                    {buildingAges.map(age => (
                      <option key={age} value={age}>
                        {age}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="roomCount" className="form-label">Oda Sayısı</label>
                  <select 
                    id="roomCount" 
                    className="form-select"
                    value={formData.roomCount}
                    onChange={(e) => setFormData(prev => ({ ...prev, roomCount: e.target.value }))}
                    required
                  >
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

          {/* ARSA ÖZELLİKLERİ */}
          {formData.propertyType === 'ARSA' && (
            <div className="space-y-4 bg-green-50 p-4 rounded-lg border border-green-200">
              <h3 className="text-lg font-semibold text-green-900">Arsa Özellikleri</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="blockNumber" className="form-label">Ada No</label>
                  <input
                    type="number"
                    id="blockNumber"
                    className="form-input"
                    value={formData.blockNumber}
                    onChange={(e) => setFormData(prev => ({ ...prev, blockNumber: Number(e.target.value) }))}
                    min="1"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="parcelNumber" className="form-label">Parsel No</label>
                  <input
                    type="number"
                    id="parcelNumber"
                    className="form-input"
                    value={formData.parcelNumber}
                    onChange={(e) => setFormData(prev => ({ ...prev, parcelNumber: Number(e.target.value) }))}
                    min="1"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="zoningStatus" className="form-label">İmar Durumu</label>
                <select 
                  id="zoningStatus" 
                  className="form-select"
                  value={formData.zoningStatus}
                  onChange={(e) => setFormData(prev => ({ ...prev, zoningStatus: e.target.value as ZoningStatus }))}
                  required
                >
                  {zoningStatuses.map(status => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="titleDeedStatus" className="form-label">Tapu Durumu</label>
                <select 
                  id="titleDeedStatus" 
                  className="form-select"
                  value={formData.titleDeedStatus}
                  onChange={(e) => setFormData(prev => ({ ...prev, titleDeedStatus: e.target.value as TitleDeedStatus }))}
                  required
                >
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
                  <select 
                    id="far" 
                    className="form-select"
                    value={formData.far}
                    onChange={(e) => setFormData(prev => ({ ...prev, far: Number(e.target.value) }))}
                    required
                  >
                    {farOptions.map(far => (
                      <option key={far} value={far}>
                        {far.toFixed(2)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="height" className="form-label">Gabari (Yükseklik)</label>
                  <select 
                    id="height" 
                    className="form-select"
                    value={formData.height}
                    onChange={(e) => setFormData(prev => ({ ...prev, height: e.target.value }))}
                    required
                  >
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

          {/* TARLA ÖZELLİKLERİ */}
          {formData.propertyType === 'TARLA' && (
            <div className="space-y-4 bg-yellow-50 p-4 rounded-lg border border-yellow-200">
              <h3 className="text-lg font-semibold text-yellow-900">Tarla Özellikleri</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="blockNumber" className="form-label">Ada No</label>
                  <input
                    type="number"
                    id="blockNumber"
                    className="form-input"
                    value={formData.blockNumber}
                    onChange={(e) => setFormData(prev => ({ ...prev, blockNumber: Number(e.target.value) }))}
                    min="1"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="parcelNumber" className="form-label">Parsel No</label>
                  <input
                    type="number"
                    id="parcelNumber"
                    className="form-input"
                    value={formData.parcelNumber}
                    onChange={(e) => setFormData(prev => ({ ...prev, parcelNumber: Number(e.target.value) }))}
                    min="1"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="zoningStatus" className="form-label">İmar Durumu</label>
                <select 
                  id="zoningStatus" 
                  className="form-select"
                  value={formData.zoningStatus}
                  onChange={(e) => setFormData(prev => ({ ...prev, zoningStatus: e.target.value as ZoningStatus }))}
                  required
                >
                  {zoningStatuses.map(status => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="titleDeedStatus" className="form-label">Tapu Durumu</label>
                <select 
                  id="titleDeedStatus" 
                  className="form-select"
                  value={formData.titleDeedStatus}
                  onChange={(e) => setFormData(prev => ({ ...prev, titleDeedStatus: e.target.value as TitleDeedStatus }))}
                  required
                >
                  {titleDeedStatuses.map(status => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* PAYLI SATIŞ DETAYLARI */}
          {formData.saleType === 'PAYLI' && (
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
                  className="form-input"
                  value={formData.totalShares}
                  onChange={(e) => setFormData(prev => ({ ...prev, totalShares: Number(e.target.value) }))}
                  min="2"
                  max="100"
                  required
                />
                <p className="mt-1 text-sm text-gray-500">
                  Mülk kaç paya bölünecek? (2-100 arası)
                </p>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="font-medium text-blue-700">Pay Başına Düşen Fiyat</div>
                <div className="text-lg font-semibold text-blue-800">
                  {new Intl.NumberFormat('tr-TR', {
                    style: 'currency',
                    currency: 'TRY',
                    minimumFractionDigits: 0,
                  }).format(formData.price / formData.totalShares)}
                </div>
                <div className="text-sm text-blue-600 mt-1">
                  Toplam fiyat / pay sayısı = pay başına fiyat
                </div>
              </div>
            </div>
          )}

          {/* AÇIK ARTIRMA DETAYLARI */}
          {formData.saleType === 'ACIK_ARTIRMA' && (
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
                    className="form-input"
                    value={formData.auctionStartDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, auctionStartDate: e.target.value }))}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="auctionEndDate" className="form-label">Bitiş Tarihi</label>
                  <input
                    type="datetime-local"
                    id="auctionEndDate"
                    className="form-input"
                    value={formData.auctionEndDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, auctionEndDate: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="startingBid" className="form-label">Başlangıç Fiyatı</label>
                <input
                  type="number"
                  id="startingBid"
                  className="form-input"
                  value={formData.startingBid}
                  onChange={(e) => setFormData(prev => ({ ...prev, startingBid: Number(e.target.value) }))}
                  min="0"
                  required
                />
              </div>

              <div>
                <label htmlFor="minBidIncrement" className="form-label">Minimum Artırım Tutarı</label>
                <input
                  type="number"
                  id="minBidIncrement"
                  className="form-input"
                  value={formData.minBidIncrement}
                  onChange={(e) => setFormData(prev => ({ ...prev, minBidIncrement: Number(e.target.value) }))}
                  min="0"
                  required
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="price" className="form-label">
                {formData.saleType === 'ACIK_ARTIRMA' ? 'Piyasa Değeri' : 'Fiyat'}
              </label>
              <input 
                type="number" 
                id="price" 
                className="form-input"
                value={formData.price}
                onChange={(e) => setFormData(prev => ({ ...prev, price: Number(e.target.value) }))}
                required 
              />
            </div>

            <div>
              <label htmlFor="size" className="form-label">Alan (m²)</label>
              <input 
                type="number" 
                id="size" 
                className="form-input"
                value={formData.size}
                onChange={(e) => setFormData(prev => ({ ...prev, size: Number(e.target.value) }))}
                required 
              />
            </div>
          </div>

          {/* Fotoğraf Düzenleme Bölümü */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="form-label">Fotoğraflar</label>
              <label className="btn-primary cursor-pointer flex items-center space-x-2">
                <Upload className="w-4 h-4" />
                <span>Fotoğraf Ekle</span>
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
                <p className="text-gray-500 mb-2">Henüz fotoğraf yok</p>
                <p className="text-sm text-gray-400">
                  "Fotoğraf Ekle" butonunu kullanarak fotoğraf ekleyebilirsiniz
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="card p-6 space-y-6">
          <h2 className="text-xl font-semibold">Konum Bilgileri</h2>

          {/* Adres Seçimi */}
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center">
              <MapPin className="w-5 h-5 mr-2" />
              Adres Bilgileri
            </h3>
            <AddressSelect
              onAddressChange={handleAddressChange}
              initialValues={{
                city: addressData.city,
                district: addressData.district,
                neighborhood: addressData.neighborhood
              }}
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
                  Haritadan konum seçerek koordinat güncelleme
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMapPicker(true)}
                className="btn-primary flex items-center space-x-2"
              >
                <MapPin className="w-4 h-4" />
                <span>Haritadan Güncelle</span>
              </button>
            </div>

            {selectedCoordinates ? (
              <div className="bg-white p-4 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-green-700 mb-1">✓ Konum Seçili</div>
                    <div className="text-xs text-gray-600">
                      <div>Enlem: {selectedCoordinates.lat.toFixed(6)}</div>
                      <div>Boylam: {selectedCoordinates.lng.toFixed(6)}</div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center text-yellow-800">
                  <MapPin className="w-5 h-5 mr-2" />
                  <span className="text-sm font-medium">
                    Konum seçimi zorunludur.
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
            <select 
              id="commissionType" 
              className="form-select"
              value={formData.commissionType}
              onChange={(e) => setFormData(prev => ({ ...prev, commissionType: e.target.value as CommissionType }))}
              required
            >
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
              className="form-input"
              value={formData.commissionFee}
              onChange={(e) => setFormData(prev => ({ ...prev, commissionFee: Number(e.target.value) }))}
              placeholder="Komisyon ücreti giriniz"
              min="0"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-4">
          <button 
            type="button" 
            onClick={() => navigate(`/properties/${property.id}`)} 
            className="btn-outline"
          >
            İptal
          </button>
          <button 
            type="submit" 
            className="btn-primary flex items-center space-x-2" 
            disabled={loading}
          >
            <Save className="w-4 h-4" />
            <span>{loading ? 'Güncelleniyor...' : 'Değişiklikleri Kaydet'}</span>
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

export default PropertyEdit;