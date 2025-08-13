import { useState } from 'react';
import { useProperty } from '../hooks/useProperty';
import { useAuth } from '../hooks/useAuth';
import { Share2, Check, X, MapPin, Calendar, User, Users, Download, MessageSquare, Phone, Mail, AlertCircle, Eye, Edit } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import jsPDF from 'jspdf';

const SharedSaleOffers = () => {
  const { getSharedSaleOffersForUser, updateSharedSaleOfferStatus, getPropertyById } = useProperty();
  const { user, getAllUsers } = useAuth();
  const { properties, getSharedSaleOffersForProperty } = useProperty();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<string | null>(null);

  if (!user) return null;

  const sharedSaleOffers = getSharedSaleOffersForUser(user.id);
  
  // Kullanıcının tüm paylı satış ilanlarını al
  const userSharedSaleProperties = properties.filter(
    property => property.agentId === user.id && property.saleType === 'PAYLI'
  );
  
  // Her paylı satış ilanı için teklif bilgilerini hazırla
  const propertiesWithOffers = userSharedSaleProperties.map(property => {
    const propertyOffers = sharedSaleOffers.filter(offer => offer.propertyId === property.id);
    return {
      property,
      offers: propertyOffers,
      hasOffers: propertyOffers.length > 0
    };
  });
  
  const allUsers = getAllUsers();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const handleOfferResponse = async (offerId: string, status: 'ACCEPTED' | 'REJECTED') => {
    setLoading(offerId);
    try {
      await updateSharedSaleOfferStatus(offerId, status);
    } catch (error) {
      console.error('Failed to update offer status:', error);
    } finally {
      setLoading(null);
    }
  };

  const handleSendMessage = (buyerId: string) => {
    navigate(`/messages?contact=${buyerId}`);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <span className="px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">Beklemede</span>;
      case 'COMPLETED':
        return <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">Tamamlandı</span>;
      case 'REJECTED':
        return <span className="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">Reddedildi</span>;
      default:
        return null;
    }
  };

  const generateOffersReport = () => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });
    
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    let yPos = 25;

    // Header with organization name
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text('KAHTA EMLAKCILAR DERNEGI', pageWidth / 2, yPos, { align: 'center' });
    yPos += 8;

    doc.setFontSize(14);
    doc.text('Emlak Piyasa Yazilimi', pageWidth / 2, yPos, { align: 'center' });
    yPos += 20;

    // Report Title - matching section name
    doc.setFillColor(240, 240, 240);
    doc.rect(margin, yPos - 8, pageWidth - (margin * 2), 12, 'F');
    doc.setFontSize(18);
    doc.text('ALINAN PAYLI SATIS TEKLIFLERI RAPORU', pageWidth / 2, yPos, { align: 'center' });
    yPos += 25;

    // REPORT SUMMARY SECTION - MOVED TO TOP
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setFillColor(240, 240, 240);
    doc.rect(margin, yPos - 5, pageWidth - (margin * 2), 10, 'F');
    doc.text('RAPOR OZETI', margin + 2, yPos + 2);
    yPos += 15;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(`• Toplam Alinan Teklif Sayisi: ${sharedSaleOffers.length} adet`, margin, yPos);
    yPos += 6;
    doc.text(`• Beklemede Olan Teklifler: ${sharedSaleOffers.filter(o => o.status === 'PENDING').length} adet`, margin, yPos);
    yPos += 6;
    doc.text(`• Kabul Edilen ve Tamamlanan Teklifler: ${sharedSaleOffers.filter(o => o.status === 'COMPLETED').length} adet`, margin, yPos);
    yPos += 6;
    doc.text(`• Reddedilen Teklifler: ${sharedSaleOffers.filter(o => o.status === 'REJECTED').length} adet`, margin, yPos);
    yPos += 6;

    const totalAmount = sharedSaleOffers
      .filter(o => o.status === 'COMPLETED')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    doc.text(`• Toplam Gerceklesen Satis Tutari: ${formatPrice(totalAmount)}`, margin, yPos);
    yPos += 6;

    // Statistical summary
    if (sharedSaleOffers.length > 0) {
      const completedOffers = sharedSaleOffers.filter(o => o.status === 'COMPLETED');
      if (completedOffers.length > 0) {
        const avgAmount = completedOffers.reduce((sum, o) => sum + o.totalAmount, 0) / completedOffers.length;
        doc.text(`• Ortalama Teklif Tutari: ${formatPrice(avgAmount)}`, margin, yPos);
        yPos += 6;
      }

      const completionRate = (sharedSaleOffers.filter(o => o.status === 'COMPLETED').length / sharedSaleOffers.length) * 100;
      doc.text(`• Kabul Orani: %${completionRate.toFixed(1)}`, margin, yPos);
      yPos += 20;
    }

    // Individual Offers Section
    doc.setFont('helvetica', 'bold');
    doc.setFillColor(240, 240, 240);
    doc.rect(margin, yPos - 5, pageWidth - (margin * 2), 10, 'F');
    doc.setFontSize(14);
    doc.text('DETAYLI TEKLIF LISTESI', margin + 2, yPos + 2);
    yPos += 15;

    if (sharedSaleOffers.length === 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.text('Henuz payli satis teklifi alinmamistir.', margin, yPos);
      yPos += 10;
    } else {
      sharedSaleOffers.forEach((offer, index) => {
        const property = getPropertyById(offer.propertyId);
        const buyer = allUsers.find(u => u.id === offer.buyerId);
        
        // Check if we need a new page
        if (yPos > pageHeight - 100) {
          doc.addPage();
          yPos = 25;
        }

        // Offer header
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.text(`${index + 1}. PAYLI SATIS TEKLIFI`, margin, yPos);
        yPos += 10;

        // Property information
        if (property) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(11);
          doc.text('Gayrimenkul Bilgileri:', margin + 5, yPos);
          yPos += 6;
          
          doc.setFont('helvetica', 'normal');
          doc.text(`Gayrimenkul Adi: ${property.title}`, margin + 10, yPos);
          yPos += 5;
          doc.text(`Gayrimenkul Adresi: ${property.address}`, margin + 10, yPos);
          yPos += 5;
          doc.text(`Gayrimenkul Turu: ${property.propertyType}`, margin + 10, yPos);
          yPos += 5;
          doc.text(`Gayrimenkul Buyuklugu: ${property.size} metrekare`, margin + 10, yPos);
          yPos += 5;
          doc.text(`Toplam Gayrimenkul Degeri: ${formatPrice(property.price)}`, margin + 10, yPos);
          yPos += 8;

          if (property.sharedSaleDetails) {
            doc.text(`Toplam Pay Sayisi: ${property.sharedSaleDetails.totalShares} pay`, margin + 10, yPos);
            yPos += 5;
            doc.text(`Pay Basina Deger: ${formatPrice(property.sharedSaleDetails.pricePerShare)}`, margin + 10, yPos);
            yPos += 8;
          }
        }

        // Buyer information
        if (buyer) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(11);
          doc.text('Alici Bilgileri:', margin + 5, yPos);
          yPos += 6;
          
          doc.setFont('helvetica', 'normal');
          doc.text(`Ad Soyad/Unvan: ${buyer.name}`, margin + 10, yPos);
          yPos += 5;
          doc.text(`Firma/Kurum Adi: ${buyer.companyName}`, margin + 10, yPos);
          yPos += 5;
          doc.text(`Iletisim Telefonu: ${buyer.phoneNumber}`, margin + 10, yPos);
          yPos += 5;
          doc.text(`Elektronik Posta Adresi: ${buyer.email}`, margin + 10, yPos);
          yPos += 8;
        }

        // Offer details
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.text('Teklif Detaylari:', margin + 5, yPos);
        yPos += 6;
        
        doc.setFont('helvetica', 'normal');
        doc.text(`Talep Edilen Pay Sayisi: ${offer.shares} pay`, margin + 10, yPos);
        yPos += 5;
        doc.text(`Pay Basina Teklif Edilen Bedel: ${formatPrice(offer.pricePerShare)}`, margin + 10, yPos);
        yPos += 5;
        doc.text(`Toplam Teklif Tutari: ${formatPrice(offer.totalAmount)}`, margin + 10, yPos);
        yPos += 5;
        doc.text(`Teklif Durumu: ${offer.status === 'PENDING' ? 'Degerlendirme Bekliyor' : 
          offer.status === 'COMPLETED' ? 'Kabul Edildi ve Tamamlandi' : 'Reddedildi'}`, margin + 10, yPos);
        yPos += 5;
        doc.text(`Teklif Tarihi: ${new Date(offer.createdAt).toLocaleDateString('tr-TR', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        })}`, margin + 10, yPos);
        yPos += 5;
        
        if (offer.status !== 'PENDING') {
          doc.text(`Karar Tarihi: ${new Date(offer.updatedAt).toLocaleDateString('tr-TR', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}`, margin + 10, yPos);
          yPos += 5;
        }
        yPos += 3;

        // Offer message if exists
        if (offer.message) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(11);
          doc.text('Alici Mesaji:', margin + 5, yPos);
          yPos += 6;
          
          doc.setFont('helvetica', 'normal');
          const messageLines = doc.splitTextToSize(offer.message, pageWidth - (margin * 2) - 15);
          doc.text(messageLines, margin + 10, yPos);
          yPos += messageLines.length * 5 + 8;
        }

        yPos += 10;
      });
    }

    // DISCLAIMER SECTION - MOVED TO WITHIN CONTENT AREA
    yPos += 15;
    doc.setFont('helvetica', 'bold');
    doc.setFillColor(240, 240, 240);
    doc.rect(margin, yPos - 5, pageWidth - (margin * 2), 10, 'F');
    doc.setFontSize(14);
    doc.text('ONEMLI UYARILAR VE ACIKLAMALAR', margin + 2, yPos + 2);
    yPos += 15;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 60, 60);
    const disclaimer = 
      "• Isbu rapor, Kahta Emlakcilar Dernegi uyesi gayrimenkul uzmanlari tarafindan " +
      "platform uzerinden alinan payli satis tekliflerini icermektedir.\n\n" +
      "• Raporda yer alan bilgiler, teklif veren kisi/kurumlar tarafindan beyan edilmis " +
      "olup, dogrulugundan teklif verenler sorumludur.\n\n" +
      "• Bu rapor, yasal bir belge niteligi tasimamakta olup, sadece bilgilendirme ve " +
      "istatistiksel degerlendirme amaclidir.\n\n" +
      "• Payli satis islemleri ve yasal yukumlulukler icin ilgili mevzuata uyulmalidir.";
    
    const disclaimerLines = doc.splitTextToSize(disclaimer, pageWidth - (margin * 2));
    doc.text(disclaimerLines, margin, yPos);
    yPos += disclaimerLines.length * 4 + 10;

    // Footer with date and page number
    yPos = pageHeight - 15;
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    
    const date = new Date().toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    doc.text(`Rapor Duzenleme Tarihi: ${date}`, margin, yPos);
    doc.text(`Sayfa: 1/1`, pageWidth - margin, yPos, { align: 'right' });

    // Save the PDF
    doc.save(`payli-satis-teklifleri-raporu.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Alınan Paylı Satış Teklifleri</h1>
        <div className="flex items-center space-x-4">
          {propertiesWithOffers.length > 0 && (
            <button
              onClick={generateOffersReport}
              className="btn-outline flex items-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>Tüm Teklifler Raporu</span>
            </button>
          )}
          <div className="flex items-center space-x-2 text-gray-600">
            <Share2 className="w-5 h-5" />
            <span>{userSharedSaleProperties.length} Paylı İlan • {sharedSaleOffers.length} Teklif</span>
          </div>
        </div>
      </div>

      {propertiesWithOffers.length === 0 ? (
        <div className="text-center py-12">
          <Share2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Henüz paylı satış ilanınız yok
          </h3>
          <p className="text-gray-500">
            Paylı satış ilanı eklediğinizde, gelen teklifler burada görünecektir.
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          {propertiesWithOffers.map(({ property, offers, hasOffers }) => (
            <div key={property.id} className="card p-6 space-y-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <Share2 className="w-8 h-8 text-blue-600" />
                  <div>
                    <h3 className="text-xl font-semibold">{property.title}</h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 mr-1" />
                        <span>{property.address}</span>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        <span>{new Date(property.createdAt).toLocaleDateString('tr-TR')}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-500">Toplam Değer</div>
                  <div className="text-lg font-semibold text-blue-600">
                    {formatPrice(property.price)}
                  </div>
                </div>
              </div>

              {/* Property Details */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-2">Paylı Satış Bilgileri</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-blue-700">Toplam Pay:</span>
                    <div className="font-semibold text-blue-800">
                      {property.sharedSaleDetails?.totalShares || 0}
                    </div>
                  </div>
                  <div>
                    <span className="text-blue-700">Pay Başına Fiyat:</span>
                    <div className="font-semibold text-blue-800">
                      {formatPrice(property.sharedSaleDetails?.pricePerShare || 0)}
                    </div>
                  </div>
                  <div>
                    <span className="text-blue-700">Satılan Pay:</span>
                    <div className="font-semibold text-blue-800">
                      {property.sharedSaleDetails?.soldShares || 0}
                    </div>
                  </div>
                  <div>
                    <span className="text-blue-700">Kalan Pay:</span>
                    <div className="font-semibold text-blue-800">
                      {(property.sharedSaleDetails?.totalShares || 0) - (property.sharedSaleDetails?.soldShares || 0)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Offers Section */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Gelen Teklifler ({offers.length})
                </h4>
                
                {hasOffers ? (
                  <div className="space-y-4">
                    {offers.map((offer) => {
                      const buyer = allUsers.find(u => u.id === offer.buyerId);
                      
                      return (
                        <div key={offer.id} className="bg-white p-6 rounded-lg border shadow-sm">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center space-x-4">
                              <div className="bg-blue-100 text-blue-700 w-10 h-10 rounded-full flex items-center justify-center font-bold">
                                {offer.shares}
                              </div>
                              <div>
                                <div className="flex items-center space-x-2">
                                  <span className="font-semibold text-xl text-blue-600">
                                    {formatPrice(offer.totalAmount)}
                                  </span>
                                  {getStatusBadge(offer.status)}
                                </div>
                                <div className="text-sm text-gray-600 mt-1">
                                  {offer.shares} pay × {formatPrice(offer.pricePerShare)} = {formatPrice(offer.totalAmount)}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {new Date(offer.createdAt).toLocaleDateString('tr-TR')} - {new Date(offer.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          {buyer && (
                            <div className="bg-blue-50 p-4 rounded-lg mb-4">
                              <h5 className="font-semibold text-blue-900 mb-3 flex items-center">
                                <User className="w-5 h-5 mr-2" />
                                Teklif Veren Bilgileri
                              </h5>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <div className="space-y-2">
                                    <div>
                                      <span className="text-sm text-blue-700 font-medium">Ad Soyad:</span>
                                      <div className="font-semibold text-blue-900">{buyer.name}</div>
                                    </div>
                                    <div>
                                      <span className="text-sm text-blue-700 font-medium">Firma:</span>
                                      <div className="font-semibold text-blue-900">{buyer.companyName}</div>
                                    </div>
                                  </div>
                                </div>
                                <div>
                                  <div className="space-y-2">
                                    <div>
                                      <span className="text-sm text-blue-700 font-medium">Telefon:</span>
                                      <div className="font-semibold text-blue-900">{buyer.phoneNumber}</div>
                                    </div>
                                    <div>
                                      <span className="text-sm text-blue-700 font-medium">E-posta:</span>
                                      <div className="font-semibold text-blue-900">{buyer.email}</div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                          
                          {offer.message && (
                            <div className="bg-gray-50 p-4 rounded-lg mb-4">
                              <h5 className="font-medium text-gray-900 mb-2">Teklif Mesajı</h5>
                              <p className="text-gray-700">{offer.message}</p>
                            </div>
                          )}
                          
                          {buyer && offer.status === 'PENDING' && (
                            <div className="flex justify-end space-x-3 pt-4 border-t">
                              <a
                                href={`tel:${buyer.phoneNumber}`}
                                className="btn-outline flex items-center space-x-2"
                              >
                                <Phone className="w-4 h-4" />
                                <span>{buyer.phoneNumber}</span>
                              </a>
                              <a
                                href={`mailto:${buyer.email}`}
                                className="btn-outline flex items-center space-x-2"
                              >
                                <Mail className="w-4 h-4" />
                                <span>E-posta Gönder</span>
                              </a>
                              <button 
                                onClick={() => handleSendMessage(buyer.id)}
                                className="btn-outline flex items-center space-x-2"
                              >
                                <MessageSquare className="w-4 h-4" />
                                <span>Mesaj Gönder</span>
                              </button>
                              <button
                                onClick={() => handleOfferResponse(offer.id, 'REJECTED')}
                                disabled={loading === offer.id}
                                className="btn-outline flex items-center space-x-2 text-red-600 border-red-200 hover:bg-red-50"
                              >
                                <X className="w-4 h-4" />
                                <span>{loading === offer.id ? 'İşleniyor...' : 'Reddet'}</span>
                              </button>
                              <button
                                onClick={() => handleOfferResponse(offer.id, 'ACCEPTED')}
                                disabled={loading === offer.id}
                                className="btn-primary flex items-center space-x-2"
                              >
                                <Check className="w-4 h-4" />
                                <span>{loading === offer.id ? 'İşleniyor...' : 'Kabul Et'}</span>
                              </button>
                            </div>
                          )}

                          {offer.status !== 'PENDING' && (
                            <div className="pt-4 border-t">
                              <p className="text-sm text-gray-600">
                                Bu teklif {new Date(offer.updatedAt).toLocaleDateString('tr-TR')} tarihinde{' '}
                                {offer.status === 'ACCEPTED' || offer.status === 'COMPLETED' ? 'kabul edildi' : 'reddedildi'}.
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
                    <div className="flex items-center justify-center text-yellow-600 mb-2">
                      <AlertCircle className="w-6 h-6 mr-2" />
                      <span className="font-medium">Henüz teklif alınmadı</span>
                    </div>
                    <p className="text-yellow-700 text-sm">
                      Bu paylı satış ilanı için henüz teklif gelmemiştir. 
                      İlan aktif durumda ve teklifler geldiğinde burada görünecektir.
                    </p>
                    <div className="mt-3 text-xs text-yellow-600">
                      İlan Tarihi: {new Date(property.createdAt).toLocaleDateString('tr-TR')}
                    </div>
                  </div>
                )}
              </div>

              {/* Property Management Actions */}
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <Link
                  to={`/properties/${property.id}`}
                  className="btn-outline flex items-center space-x-2"
                >
                  <Eye className="w-4 h-4" />
                  <span>İlanı Görüntüle</span>
                </Link>
                <Link
                  to={`/properties/edit/${property.id}`}
                  className="btn-primary flex items-center space-x-2"
                >
                  <Edit className="w-4 h-4" />
                  <span>İlanı Düzenle</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SharedSaleOffers;