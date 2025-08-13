import { useState } from 'react';
import { useProperty } from '../hooks/useProperty';
import { useAuth } from '../hooks/useAuth';
import { Gavel, TrendingUp, MapPin, Calendar, User, Phone, Mail, MessageSquare, Download } from 'lucide-react';
import { MOCK_USERS } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';

const AuctionBids = () => {
  const { getAuctionBidsForUser, getPropertyById } = useProperty();
  const { user, getAllUsers } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const auctionBids = getAuctionBidsForUser(user.id);
  const allUsers = getAllUsers();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'WINNING':
        return <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">En Yüksek Teklif</span>;
      case 'OUTBID':
        return <span className="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">Geçildi</span>;
      case 'ACTIVE':
        return <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">Aktif</span>;
      default:
        return null;
    }
  };

  const handleSendMessage = (bidderId: string) => {
    navigate(`/messages?contact=${bidderId}`);
  };

  const generateBidsReport = (propertyId: string, propertyBids: any[]) => {
    const property = getPropertyById(propertyId);
    if (!property) return;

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
    doc.text('ALINAN ACIK ARTIRMA TEKLIFLERI RAPORU', pageWidth / 2, yPos, { align: 'center' });
    yPos += 25;

    // REPORT SUMMARY SECTION - MOVED TO TOP
    const sortedBids = propertyBids.sort((a, b) => b.bidAmount - a.bidAmount);
    
    if (sortedBids.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setFillColor(240, 240, 240);
      doc.rect(margin, yPos - 5, pageWidth - (margin * 2), 10, 'F');
      doc.setFontSize(14);
      doc.text('RAPOR OZETI', margin + 2, yPos + 2);
      yPos += 15;

      const highestBid = Math.max(...sortedBids.map(b => b.bidAmount));
      const lowestBid = Math.min(...sortedBids.map(b => b.bidAmount));
      const avgBid = sortedBids.reduce((sum, bid) => sum + bid.bidAmount, 0) / sortedBids.length;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.text(`• Toplam Teklif Sayisi: ${sortedBids.length} adet`, margin, yPos);
      yPos += 6;
      doc.text(`• En Yuksek Teklif: ${formatPrice(highestBid)}`, margin, yPos);
      yPos += 6;
      doc.text(`• En Dusuk Teklif: ${formatPrice(lowestBid)}`, margin, yPos);
      yPos += 6;
      doc.text(`• Ortalama Teklif: ${formatPrice(avgBid)}`, margin, yPos);
      yPos += 6;
      doc.text(`• Baslangic Bedeline Gore Artis: ${formatPrice(highestBid - (property.auctionDetails?.startingBid || 0))}`, margin, yPos);
      yPos += 20;
    }

    // Property Details Section
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setFillColor(240, 240, 240);
    doc.rect(margin, yPos - 5, pageWidth - (margin * 2), 10, 'F');
    doc.text('GAYRIMENKUL BILGILERI', margin + 2, yPos + 2);
    yPos += 15;
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.text(`Gayrimenkul Adi: ${property.title}`, margin, yPos);
    yPos += 6;
    doc.text(`Gayrimenkul Adresi: ${property.address}`, margin, yPos);
    yPos += 6;
    doc.text(`Gayrimenkul Turu: ${property.propertyType}`, margin, yPos);
    yPos += 6;
    doc.text(`Gayrimenkul Buyuklugu: ${property.size} metrekare`, margin, yPos);
    yPos += 6;
    doc.text(`Acik Artirma Baslangic Bedeli: ${formatPrice(property.auctionDetails?.startingBid || 0)}`, margin, yPos);
    yPos += 6;
    doc.text(`Mevcut En Yuksek Teklif Bedeli: ${formatPrice(property.auctionDetails?.currentBid || property.auctionDetails?.startingBid || 0)}`, margin, yPos);
    yPos += 6;
    doc.text(`Acik Artirma Bitis Tarihi: ${property.auctionDetails?.endDate ? new Date(property.auctionDetails.endDate).toLocaleDateString('tr-TR', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }) : 'Belirtilmemistir'}`, margin, yPos);
    yPos += 20;

    // Bids Section
    doc.setFont('helvetica', 'bold');
    doc.setFillColor(240, 240, 240);
    doc.rect(margin, yPos - 5, pageWidth - (margin * 2), 10, 'F');
    doc.setFontSize(14);
    doc.text('ALINAN TEKLIFLER LISTESI', margin + 2, yPos + 2);
    yPos += 15;

    if (sortedBids.length === 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.text('Bu gayrimenkul icin henuz teklif alinmamistir.', margin, yPos);
      yPos += 10;
    } else {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.text(`Toplam ${sortedBids.length} adet teklif alinmistir.`, margin, yPos);
      yPos += 10;

      sortedBids.forEach((bid, index) => {
        const bidder = allUsers.find(u => u.id === bid.bidderId);
        
        // Check if we need a new page
        if (yPos > pageHeight - 80) {
          doc.addPage();
          yPos = 25;
        }

        // Bid header
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.text(`${bid.bidOrder}. SIRA TEKLIF`, margin, yPos);
        yPos += 8;

        // Bid details
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(11);
        doc.text(`Teklif Bedeli: ${formatPrice(bid.bidAmount)}`, margin + 5, yPos);
        yPos += 6;
        doc.text(`Teklif Durumu: ${bid.status === 'WINNING' ? 'En Yuksek Teklif' : bid.status === 'OUTBID' ? 'Gecilmis Teklif' : 'Aktif Teklif'}`, margin + 5, yPos);
        yPos += 6;
        doc.text(`Teklif Tarihi: ${new Date(bid.createdAt).toLocaleDateString('tr-TR', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        })} Saat: ${new Date(bid.createdAt).toLocaleTimeString('tr-TR', { 
          hour: '2-digit', 
          minute: '2-digit' 
        })}`, margin + 5, yPos);
        yPos += 8;

        // Bidder information
        if (bidder) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(11);
          doc.text('Teklif Veren Kisi/Kurum Bilgileri:', margin + 5, yPos);
          yPos += 6;
          
          doc.setFont('helvetica', 'normal');
          doc.text(`Ad Soyad/Unvan: ${bidder.name}`, margin + 10, yPos);
          yPos += 5;
          doc.text(`Firma/Kurum Adi: ${bidder.companyName}`, margin + 10, yPos);
          yPos += 5;
          doc.text(`Iletisim Telefonu: ${bidder.phoneNumber}`, margin + 10, yPos);
          yPos += 5;
          doc.text(`Elektronik Posta Adresi: ${bidder.email}`, margin + 10, yPos);
          yPos += 8;
        }

        // Bid message if exists
        if (bid.message) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(11);
          doc.text('Teklif Aciklamasi:', margin + 5, yPos);
          yPos += 6;
          
          doc.setFont('helvetica', 'normal');
          const messageLines = doc.splitTextToSize(bid.message, pageWidth - (margin * 2) - 10);
          doc.text(messageLines, margin + 10, yPos);
          yPos += messageLines.length * 5 + 5;
        }

        yPos += 8;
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
      "platform uzerinden alinan acik artirma tekliflerini icermektedir.\n\n" +
      "• Raporda yer alan bilgiler, teklif veren kisi/kurumlar tarafindan beyan edilmis " +
      "olup, dogrulugu teklif verenler sorumludur.\n\n" +
      "• Bu rapor, yasal bir belge niteligi tasimamakta olup, sadece bilgilendirme amaclidir.\n\n" +
      "• Acik artirma sureci ve yasal yukumlulukler icin ilgili mevzuata uyulmalidir.";
    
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
    doc.save(`acik-artirma-teklifleri-raporu-${property.id}.pdf`);
  };

  // Group bids by property
  const bidsByProperty = auctionBids.reduce((acc, bid) => {
    if (!acc[bid.propertyId]) {
      acc[bid.propertyId] = [];
    }
    acc[bid.propertyId].push(bid);
    return acc;
  }, {} as Record<string, typeof auctionBids>);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Alınan Açık Artırma Teklifleri</h1>
        <div className="flex items-center space-x-2 text-gray-600">
          <Gavel className="w-5 h-5" />
          <span>{auctionBids.length} Teklif</span>
        </div>
      </div>

      {auctionBids.length === 0 ? (
        <div className="text-center py-12">
          <Gavel className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Henüz açık artırma teklifi almadınız
          </h3>
          <p className="text-gray-500">
            Açık artırma ilanlarınız için gelen teklifler burada görünecektir.
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          {Object.entries(bidsByProperty).map(([propertyId, propertyBids]) => {
            const property = getPropertyById(propertyId);
            const sortedBids = propertyBids.sort((a, b) => b.bidAmount - a.bidAmount);
            
            return (
              <div key={propertyId} className="card p-6 space-y-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <Gavel className="w-8 h-8 text-red-600" />
                    <div>
                      <h3 className="text-xl font-semibold">{property?.title}</h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                        <div className="flex items-center">
                          <MapPin className="w-4 h-4 mr-1" />
                          <span>{property?.address}</span>
                        </div>
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          <span>
                            {property?.auctionDetails?.endDate && 
                              `Bitiş: ${new Date(property.auctionDetails.endDate).toLocaleDateString('tr-TR')}`
                            }
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => generateBidsReport(propertyId, propertyBids)}
                      className="btn-outline flex items-center space-x-2"
                    >
                      <Download className="w-4 h-4" />
                      <span>Rapor İndir</span>
                    </button>
                    <div className="text-right">
                      <div className="text-sm text-gray-500">Başlangıç Fiyatı</div>
                      <div className="text-lg font-semibold text-gray-800">
                        {property?.auctionDetails?.startingBid && formatPrice(property.auctionDetails.startingBid)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2" />
                    Gelen Teklifler ({sortedBids.length})
                  </h4>
                  
                  <div className="space-y-4">
                    {sortedBids.map((bid) => {
                      const bidder = allUsers.find(u => u.id === bid.bidderId);
                      
                      return (
                        <div key={bid.id} className="bg-white p-6 rounded-lg border shadow-sm">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center space-x-4">
                              <div className="bg-red-100 text-red-700 w-10 h-10 rounded-full flex items-center justify-center font-bold">
                                {bid.bidOrder}
                              </div>
                              <div>
                                <div className="flex items-center space-x-2">
                                  <span className="font-semibold text-xl text-red-600">
                                    {formatPrice(bid.bidAmount)}
                                  </span>
                                  {getStatusBadge(bid.status)}
                                </div>
                                <div className="text-sm text-gray-600 mt-1">
                                  {new Date(bid.createdAt).toLocaleDateString('tr-TR')} - {new Date(bid.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          {bidder && (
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
                                      <div className="font-semibold text-blue-900">{bidder.name}</div>
                                    </div>
                                    <div>
                                      <span className="text-sm text-blue-700 font-medium">Firma:</span>
                                      <div className="font-semibold text-blue-900">{bidder.companyName}</div>
                                    </div>
                                  </div>
                                </div>
                                <div>
                                  <div className="space-y-2">
                                    <div>
                                      <span className="text-sm text-blue-700 font-medium">Telefon:</span>
                                      <div className="font-semibold text-blue-900">{bidder.phoneNumber}</div>
                                    </div>
                                    <div>
                                      <span className="text-sm text-blue-700 font-medium">E-posta:</span>
                                      <div className="font-semibold text-blue-900">{bidder.email}</div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                          
                          {bid.message && (
                            <div className="bg-gray-50 p-4 rounded-lg mb-4">
                              <h5 className="font-medium text-gray-900 mb-2">Teklif Mesajı</h5>
                              <p className="text-gray-700">{bid.message}</p>
                            </div>
                          )}
                          
                          {bidder && (
                            <div className="flex justify-end space-x-3 pt-4 border-t">
                              <a
                                href={`tel:${bidder.phoneNumber}`}
                                className="btn-outline flex items-center space-x-2"
                              >
                                <Phone className="w-4 h-4" />
                                <span>{bidder.phoneNumber}</span>
                              </a>
                              <a
                                href={`mailto:${bidder.email}`}
                                className="btn-outline flex items-center space-x-2"
                              >
                                <Mail className="w-4 h-4" />
                                <span>E-posta Gönder</span>
                              </a>
                              <button 
                                onClick={() => handleSendMessage(bidder.id)}
                                className="btn-primary flex items-center space-x-2"
                              >
                                <MessageSquare className="w-4 h-4" />
                                <span>Mesaj Gönder</span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {property?.auctionDetails && (
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-blue-900 mb-2">Artırma Bilgileri</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-blue-700">Mevcut En Yüksek Teklif:</span>
                        <div className="font-semibold text-blue-800">
                          {formatPrice(property.auctionDetails.currentBid || property.auctionDetails.startingBid)}
                        </div>
                      </div>
                      <div>
                        <span className="text-blue-700">Minimum Artırım:</span>
                        <div className="font-semibold text-blue-800">
                          {formatPrice(property.auctionDetails.minBidIncrement)}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AuctionBids;