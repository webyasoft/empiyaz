import { useState, useEffect } from 'react';
import { useProperty } from '../hooks/useProperty';
import { useAuth } from '../hooks/useAuth';
import { Calculator, Plus, X, MapPin, TrendingUp, Users, MessageSquare, Phone, Mail, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { PropertyType } from '../contexts/PropertyContext';
import AddressSelect from '../components/AddressSelect';
import MapCoordinatePicker from '../components/MapCoordinatePicker';
import { useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';

const PriceEstimation = () => {
  const { priceEstimations, createPriceEstimation, addEstimationResponse } = useProperty();
  const { user, getAllUsers } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [responseLoading, setResponseLoading] = useState<string | null>(null);
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [selectedCoordinates, setSelectedCoordinates] = useState<{ lat: number; lng: number } | null>(null);
  const [showResponseForm, setShowResponseForm] = useState<string | null>(null);
  const [responseFormData, setResponseFormData] = useState({
    price: '',
    comment: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState<PropertyType | ''>('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'OPEN' | 'CLOSED'>('ALL');
  const navigate = useNavigate();
  const itemsPerPage = 6;
  const [formData, setFormData] = useState({
    city: '',
    district: '',
    neighborhood: '',
    address: ''
  });
  const [allUsers, setAllUsers] = useState<any[]>([]);

  // Tüm kullanıcıları yükle
  useEffect(() => {
    setAllUsers(getAllUsers());
  }, [getAllUsers]);

  const handleAddressChange = (address: { city: string; district: string; neighborhood: string }) => {
    setFormData(prev => ({
      ...prev,
      city: address.city,
      district: address.district,
      neighborhood: address.neighborhood,
      address: `${address.neighborhood}, ${address.district}, ${address.city}`
    }));
  };

  const handleCoordinateSelect = (lat: number, lng: number) => {
    setSelectedCoordinates({ lat, lng });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const form = new FormData(e.currentTarget);
    
    if (!selectedCoordinates) {
      alert('Lütfen haritadan konum seçiniz!');
      setLoading(false);
      return;
    }
    
    if (!formData.city || !formData.district || !formData.neighborhood) {
      alert('Lütfen il, ilçe ve mahalle seçiniz!');
      setLoading(false);
      return;
    }
    
    try {
      await createPriceEstimation({
        agentId: user!.id,
        propertyType: form.get('propertyType') as PropertyType,
        address: formData.address,
        coordinates: selectedCoordinates,
        initialPrice: Number(form.get('initialPrice')),
        propertyDetails: {
          size: form.get('size') ? Number(form.get('size')) : undefined,
          description: form.get('description') as string,
        },
      });
      setShowForm(false);
      setSelectedCoordinates(null);
      setFormData({ city: '', district: '', neighborhood: '', address: '' });
      setCurrentPage(1);
    } catch (error) {
      console.error('Failed to create price estimation:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddResponse = async (estimationId: string, price: number, comment?: string) => {
    setResponseLoading(estimationId);
    try {
      await addEstimationResponse(estimationId, price, comment);
      setShowResponseForm(null);
      setResponseFormData({ price: '', comment: '' });
    } catch (error) {
      console.error('Failed to add response:', error);
    } finally {
      setResponseLoading(null);
    }
  };

  const handleResponseFormSubmit = (estimationId: string) => {
    const price = Number(responseFormData.price);
    if (!price || price <= 0) {
      alert('Lütfen geçerli bir fiyat giriniz!');
      return;
    }
    
    handleAddResponse(estimationId, price, responseFormData.comment || undefined);
  };

  const handleSendMessage = (agentId: string) => {
    navigate(`/messages?contact=${agentId}`);
  };

  // Filter estimations
  const filteredEstimations = priceEstimations.filter(estimation => {
    let matches = true;
    
    if (typeFilter) {
      matches = matches && estimation.propertyType === typeFilter;
    }
    
    if (statusFilter !== 'ALL') {
      matches = matches && estimation.status === statusFilter;
    }
    
    return matches;
  });

  // Calculate pagination
  const totalPages = Math.ceil(filteredEstimations.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentEstimations = filteredEstimations.slice(startIndex, endIndex);

  // Generate page numbers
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

  // Her talep için ayrı rapor oluşturma fonksiyonu
  const generateIndividualReport = (estimation: any) => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });
    
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPos = 25;

    // Header with organization name
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text('KAHTA EMLAKCILAR DERNEGI', pageWidth / 2, yPos, { align: 'center' });
    yPos += 8;

    doc.setFontSize(14);
    doc.text('Emlak Piyasa Yazilimi', pageWidth / 2, yPos, { align: 'center' });
    yPos += 20;

    // Report Title
    doc.setFillColor(240, 240, 240);
    doc.rect(20, yPos - 8, pageWidth - 40, 12, 'F');
    doc.setFontSize(18);
    doc.text('RAYIC DEGER DEGERLENDIRME RAPORU', pageWidth / 2, yPos, { align: 'center' });
    yPos += 25;

    const agent = allUsers.find(u => u.id === estimation.agentId);

    // Property Details Section
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setFillColor(240, 240, 240);
    doc.rect(20, yPos - 5, pageWidth - 40, 10, 'F');
    doc.text('GAYRIMENKUL BILGILERI', 22, yPos + 2);
    yPos += 15;
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.text(`Gayrimenkul Turu: ${estimation.propertyType}`, 20, yPos);
    yPos += 6;
    doc.text(`Gayrimenkul Adresi: ${estimation.address}`, 20, yPos);
    yPos += 6;
    doc.text(`Tahmini Deger: ${formatPrice(estimation.initialPrice)}`, 20, yPos);
    yPos += 6;
    
    if (estimation.propertyDetails?.size) {
      doc.text(`Gayrimenkul Buyuklugu: ${estimation.propertyDetails.size} metrekare`, 20, yPos);
      yPos += 6;
    }
    
    doc.text(`Talep Tarihi: ${new Date(estimation.createdAt).toLocaleDateString('tr-TR', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })}`, 20, yPos);
    yPos += 6;
    
    doc.text(`Talep Durumu: ${estimation.status === 'OPEN' ? 'Acik' : 'Kapali'}`, 20, yPos);
    yPos += 20;

    // Requester information
    if (agent) {
      doc.setFont('helvetica', 'bold');
      doc.setFillColor(240, 240, 240);
      doc.rect(20, yPos - 5, pageWidth - 40, 10, 'F');
      doc.setFontSize(14);
      doc.text('TALEP EDEN BILGILERI', 22, yPos + 2);
      yPos += 15;
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.text(`Ad Soyad/Unvan: ${agent.name}`, 20, yPos);
      yPos += 6;
      doc.text(`Firma/Kurum Adi: ${agent.companyName}`, 20, yPos);
      yPos += 6;
      doc.text(`Iletisim Telefonu: ${agent.phoneNumber}`, 20, yPos);
      yPos += 6;
      doc.text(`Elektronik Posta Adresi: ${agent.email}`, 20, yPos);
      yPos += 20;
    }

    // Property description - UZUN AÇIKLAMALAR İÇİN SAYFA SINIRI YOK
    if (estimation.propertyDetails?.description) {
      doc.setFont('helvetica', 'bold');
      doc.setFillColor(240, 240, 240);
      doc.rect(20, yPos - 5, pageWidth - 40, 10, 'F');
      doc.setFontSize(14);
      doc.text('GAYRIMENKUL ACIKLAMASI', 22, yPos + 2);
      yPos += 15;
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      const descriptionLines = doc.splitTextToSize(estimation.propertyDetails.description, pageWidth - 40);
      
      // Açıklama uzunsa yeni sayfa ekle
      if (yPos + (descriptionLines.length * 5) > 250) {
        doc.addPage();
        yPos = 25;
      }
      
      doc.text(descriptionLines, 20, yPos);
      yPos += descriptionLines.length * 5 + 20;
    }

    // Estimations/Responses - SAYFA SINIRI YOK
    doc.setFont('helvetica', 'bold');
    doc.setFillColor(240, 240, 240);
    doc.rect(20, yPos - 5, pageWidth - 40, 10, 'F');
    doc.setFontSize(14);
    doc.text('ALINAN DEGERLENDIRMELER', 22, yPos + 2);
    yPos += 15;

    if (estimation.estimations && estimation.estimations.length > 0) {
      estimation.estimations.forEach((response: any, respIndex: number) => {
        const responseAgent = allUsers.find(u => u.id === response.agentId);
        
        // Sayfa sonu kontrolü
        if (yPos > 250) {
          doc.addPage();
          yPos = 25;
        }
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.text(`${respIndex + 1}. DEGERLENDIRME`, 20, yPos);
        yPos += 8;
        
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(11);
        doc.text(`Degerlendirme Tutari: ${formatPrice(response.price)}`, 25, yPos);
        yPos += 6;
        
        if (responseAgent) {
          doc.text(`Degerlendiren: ${responseAgent.name}`, 25, yPos);
          yPos += 5;
          doc.text(`Firma: ${responseAgent.companyName}`, 25, yPos);
          yPos += 5;
          doc.text(`Telefon: ${responseAgent.phoneNumber}`, 25, yPos);
          yPos += 5;
          doc.text(`E-posta: ${responseAgent.email}`, 25, yPos);
          yPos += 5;
        }
        
        doc.text(`Tarih: ${new Date(response.createdAt).toLocaleDateString('tr-TR')}`, 25, yPos);
        yPos += 6;
        
        if (response.comment) {
          doc.text('Yorum:', 25, yPos);
          yPos += 5;
          const commentLines = doc.splitTextToSize(response.comment, pageWidth - 50);
          
          // Yorum uzunsa yeni sayfa ekle
          if (yPos + (commentLines.length * 5) > 250) {
            doc.addPage();
            yPos = 25;
          }
          
          doc.text(commentLines, 25, yPos);
          yPos += commentLines.length * 5 + 5;
        }
        
        yPos += 10;
      });
      
      // Calculate average
      const avgPrice = estimation.estimations.reduce((sum: number, r: any) => sum + r.price, 0) / estimation.estimations.length;
      
      // Sayfa sonu kontrolü
      if (yPos > 240) {
        doc.addPage();
        yPos = 25;
      }
      
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text(`ORTALAMA DEGERLENDIRME: ${formatPrice(avgPrice)}`, 20, yPos);
      yPos += 8;
      
      const difference = avgPrice - estimation.initialPrice;
      const differencePercent = (difference / estimation.initialPrice) * 100;
      doc.text(`TAHMINI DEGERDEN FARK: ${formatPrice(Math.abs(difference))} (${differencePercent >= 0 ? '+' : ''}${differencePercent.toFixed(1)}%)`, 20, yPos);
      yPos += 15;
    } else {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.text('Bu talep icin henuz degerlendirme yapilmamistir.', 20, yPos);
      yPos += 15;
    }

    // Disclaimer - yeni sayfa ekle
    doc.addPage();
    yPos = 25;
    
    doc.setFont('helvetica', 'bold');
    doc.setFillColor(240, 240, 240);
    doc.rect(20, yPos - 5, pageWidth - 40, 10, 'F');
    doc.setFontSize(14);
    doc.text('ONEMLI UYARILAR', 22, yPos + 2);
    yPos += 15;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 60, 60);
    const disclaimer = 
      "• Bu rapor, gayrimenkul uzmanlarinin gorusleri dogrultusunda hazirlanmistir.\n" +
      "• Kesin deger tespiti icin lisansli ekspertiz raporu alinmalidir.\n" +
      "• Piyasa kosullarina gore degerler degiskenlik gosterebilir.";
    
    const disclaimerLines = doc.splitTextToSize(disclaimer, pageWidth - 40);
    doc.text(disclaimerLines, 20, yPos);

    // Footer
    const footerY = 280;
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    
    const date = new Date().toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    doc.text(`Rapor Tarihi: ${date}`, 20, footerY);
    doc.text(`Sayfa: ${doc.internal.getNumberOfPages()}`, pageWidth - 20, footerY, { align: 'right' });

    // Save the PDF
    doc.save(`rayic-deger-raporu-${estimation.id}.pdf`);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center">
            <Calculator className="w-8 h-8 mr-3 text-primary-600" />
            Rayiç Değer Talepleri
          </h1>
          <p className="text-gray-600 mt-1">
            Toplam {filteredEstimations.length} talep • Sayfa {currentPage} / {totalPages}
          </p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni Rayiç Talebi</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              Mülk Tipi
            </label>
            <select
              className="form-select"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as PropertyType | '');
                setCurrentPage(1);
              }}
            >
              <option value="">Tüm Türler</option>
              <option value="KONUT">Konut</option>
              <option value="ARSA">Arsa</option>
              <option value="TARLA">Tarla</option>
              <option value="IS_YERI">İş Yeri</option>
            </select>
          </div>
          
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              Durum
            </label>
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'ALL' | 'OPEN' | 'CLOSED');
                setCurrentPage(1);
              }}
            >
              <option value="ALL">Tüm Durumlar</option>
              <option value="OPEN">Açık</option>
              <option value="CLOSED">Kapalı</option>
            </select>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold">Yeni Rayiç Değer Talebi</h2>
              <button 
                onClick={() => setShowForm(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="propertyType" className="form-label">Mülk Tipi</label>
                <select id="propertyType" name="propertyType" required className="form-select">
                  <option value="KONUT">Konut</option>
                  <option value="ARSA">Arsa</option>
                  <option value="TARLA">Tarla</option>
                  <option value="IS_YERI">İş Yeri</option>
                </select>
              </div>

              {/* Adres Seçimi */}
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center">
                  <MapPin className="w-5 h-5 mr-2" />
                  Konum Bilgileri
                </h3>
                <AddressSelect
                  onAddressChange={handleAddressChange}
                  initialValues={{}}
                />
              </div>

              {/* Harita Koordinat Seçici */}
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-green-900 flex items-center">
                      <MapPin className="w-5 h-5 mr-2" />
                      Harita Konumu
                    </h3>
                    <p className="text-sm text-green-700 mt-1">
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
                  <div className="bg-white p-4 rounded-lg border border-green-200">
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

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="initialPrice" className="form-label">Tahmini Fiyat</label>
                  <input
                    type="number"
                    id="initialPrice"
                    name="initialPrice"
                    required
                    className="form-input"
                    placeholder="Tahmini fiyatınızı giriniz"
                  />
                </div>
                <div>
                  <label htmlFor="size" className="form-label">Alan (m²)</label>
                  <input
                    type="number"
                    id="size"
                    name="size"
                    className="form-input"
                    placeholder="Metrekare (opsiyonel)"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="description" className="form-label">Açıklama</label>
                <textarea 
                  id="description" 
                  name="description" 
                  required 
                  className="form-input min-h-[100px]"
                  placeholder="Mülkün özelliklerini detaylı olarak belirtin..."
                />
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="btn-outline"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={loading || !selectedCoordinates}
                >
                  {loading ? 'Kaydediliyor...' : 'Rayiç Talebi Oluştur'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Response Form Modal */}
      {showResponseForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Değerlendirme Yap</h2>
              <button 
                onClick={() => {
                  setShowResponseForm(null);
                  setResponseFormData({ price: '', comment: '' });
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="form-label">Değerlendirme Tutarınız (TL)</label>
                <input
                  type="number"
                  value={responseFormData.price}
                  onChange={(e) => setResponseFormData(prev => ({ ...prev, price: e.target.value }))}
                  className="form-input"
                  placeholder="Örn: 850000"
                  required
                />
              </div>

              <div>
                <label className="form-label">Yorumunuz (Opsiyonel)</label>
                <textarea
                  value={responseFormData.comment}
                  onChange={(e) => setResponseFormData(prev => ({ ...prev, comment: e.target.value }))}
                  className="form-input min-h-[100px]"
                  placeholder="Değerlendirme gerekçenizi yazabilirsiniz..."
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowResponseForm(null);
                  setResponseFormData({ price: '', comment: '' });
                }}
                className="btn-outline"
              >
                İptal
              </button>
              <button
                onClick={() => handleResponseFormSubmit(showResponseForm)}
                className="btn-primary"
                disabled={responseLoading === showResponseForm}
              >
                {responseLoading === showResponseForm ? 'Gönderiliyor...' : 'Değerlendirme Gönder'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Map Coordinate Picker Modal */}
      <MapCoordinatePicker
        isOpen={showMapPicker}
        onClose={() => setShowMapPicker(false)}
        onCoordinateSelect={handleCoordinateSelect}
        initialCoordinates={selectedCoordinates || undefined}
      />

      {/* Estimations List - HER SATIRDA BİR TALEP */}
      <div className="space-y-4">
        {currentEstimations.map((estimation) => {
          const agent = allUsers.find(u => u.id === estimation.agentId);
          const responseCount = estimation.estimations?.length || 0;
          const avgPrice = responseCount > 0 
            ? estimation.estimations!.reduce((sum, r) => sum + r.price, 0) / responseCount 
            : null;

          return (
            <div key={estimation.id} className="card p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      estimation.propertyType === 'KONUT' ? 'bg-blue-100 text-blue-800' :
                      estimation.propertyType === 'ARSA' ? 'bg-green-100 text-green-800' :
                      estimation.propertyType === 'TARLA' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-purple-100 text-purple-800'
                    }`}>
                      {estimation.propertyType}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      estimation.status === 'OPEN' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {estimation.status === 'OPEN' ? 'Açık' : 'Kapalı'}
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-2 text-gray-600 mb-2">
                    <MapPin className="w-4 h-4" />
                    <span>{estimation.address}</span>
                  </div>
                  
                  <div className="text-sm text-gray-500">
                    {new Date(estimation.createdAt).toLocaleDateString('tr-TR')}
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-sm text-gray-500">Tahmini Fiyat</div>
                  <div className="text-xl font-semibold text-primary-600">
                    {formatPrice(estimation.initialPrice)}
                  </div>
                  {avgPrice && (
                    <div className="text-sm text-blue-600 mt-1">
                      Ortalama: {formatPrice(avgPrice)}
                    </div>
                  )}
                </div>
              </div>

              {estimation.propertyDetails?.description && (
                <div className="bg-gray-50 p-4 rounded-lg mb-4">
                  <h4 className="font-medium text-gray-900 mb-2">Açıklama</h4>
                  <p className="text-gray-700 text-sm">{estimation.propertyDetails.description}</p>
                </div>
              )}

              {agent && (
                <div className="bg-blue-50 p-4 rounded-lg mb-4">
                  <h4 className="font-semibold text-blue-900 mb-2">Talep Eden</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="space-y-1">
                        <div>
                          <span className="text-sm text-blue-700 font-medium">Ad Soyad:</span>
                          <div className="font-semibold text-blue-900">{agent.name}</div>
                        </div>
                        <div>
                          <span className="text-sm text-blue-700 font-medium">Firma:</span>
                          <div className="font-semibold text-blue-900">{agent.companyName}</div>
                        </div>
                      </div>
                    </div>
                    <div>
                      <div className="space-y-1">
                        <div>
                          <span className="text-sm text-blue-700 font-medium">Telefon:</span>
                          <div className="font-semibold text-blue-900">{agent.phoneNumber}</div>
                        </div>
                        <div>
                          <span className="text-sm text-blue-700 font-medium">E-posta:</span>
                          <div className="font-semibold text-blue-900">{agent.email}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Responses */}
              {estimation.estimations && estimation.estimations.length > 0 && (
                <div className="bg-green-50 p-4 rounded-lg mb-4">
                  <h4 className="font-semibold text-green-900 mb-3 flex items-center">
                    <Users className="w-5 h-5 mr-2" />
                    Değerlendirmeler ({responseCount})
                  </h4>
                  <div className="space-y-3">
                    {estimation.estimations.map((response) => {
                      const responseAgent = allUsers.find(u => u.id === response.agentId);
                      return (
                        <div key={response.agentId + response.createdAt} className="bg-white p-3 rounded-lg border border-green-100">
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center space-x-2">
                              <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                                <span className="text-xs font-medium text-green-600">
                                  {responseAgent?.name.charAt(0) || '?'}
                                </span>
                              </div>
                              <span className="text-sm font-medium text-green-900">
                                {responseAgent?.name || 'Bilinmeyen'}
                              </span>
                            </div>
                            <span className="text-lg font-semibold text-green-600">
                              {formatPrice(response.price)}
                            </span>
                          </div>
                          {response.comment && (
                            <p className="text-sm text-green-700 mb-2">{response.comment}</p>
                          )}
                          <div className="text-xs text-green-600">
                            {new Date(response.createdAt).toLocaleDateString('tr-TR')}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  {avgPrice && (
                    <div className="mt-3 pt-3 border-t border-green-200">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-green-700">Ortalama Değerlendirme:</span>
                        <span className="text-lg font-bold text-green-800">{formatPrice(avgPrice)}</span>
                      </div>
                      <div className="text-xs text-green-600 mt-1">
                        Fark: {formatPrice(Math.abs(avgPrice - estimation.initialPrice))} 
                        ({((avgPrice - estimation.initialPrice) / estimation.initialPrice * 100).toFixed(1)}%)
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => generateIndividualReport(estimation)}
                  className="btn-outline flex items-center space-x-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Rapor İndir</span>
                </button>
                
                {agent && agent.id !== user?.id && (
                  <>
                    <a
                      href={`tel:${agent.phoneNumber}`}
                      className="btn-outline flex items-center space-x-2"
                    >
                      <Phone className="w-4 h-4" />
                      <span>{agent.phoneNumber}</span>
                    </a>
                    <a
                      href={`mailto:${agent.email}`}
                      className="btn-outline flex items-center space-x-2"
                    >
                      <Mail className="w-4 h-4" />
                      <span>E-posta Gönder</span>
                    </a>
                    <button 
                      onClick={() => handleSendMessage(agent.id)}
                      className="btn-outline flex items-center space-x-2"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Mesaj Gönder</span>
                    </button>
                  </>
                )}
                
                {estimation.status === 'OPEN' && user?.id !== estimation.agentId && (
                  <button
                    onClick={() => setShowResponseForm(estimation.id)}
                    className="btn-primary"
                    disabled={responseLoading === estimation.id}
                  >
                    {responseLoading === estimation.id ? 'Yükleniyor...' : 'Değerlendirme Yap'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center space-x-2 mt-8">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="btn-outline p-2 disabled:opacity-50 disabled:cursor-not-allowed"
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
            >
              {pageNum}
            </button>
          ))}
          
          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="btn-outline p-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {filteredEstimations.length === 0 && (
        <div className="text-center py-12">
          <Calculator className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Rayiç değer talebi bulunamadı
          </h3>
          <p className="text-gray-500">
            {typeFilter || statusFilter !== 'ALL' ? 'Filtreleri değiştirerek daha fazla sonuç bulabilirsiniz.' : 'Henüz rayiç değer talebi eklenmemiş.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default PriceEstimation;