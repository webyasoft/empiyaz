import { useParams, Link } from 'react-router-dom';
import { useProperty } from '../hooks/useProperty';
import { useAuth } from '../hooks/useAuth';
import { MapPin, Home, Building2, Trees, Calendar, User, Percent, Timer, ArrowUp, Gavel, Share2, ArrowLeftRight, Edit, X, Pause, Trash2, Play, Settings } from 'lucide-react';
import PropertyPriceRating from '../components/PropertyPriceRating';
import { useState, useEffect } from 'react';
import CommissionDetails from '../components/CommissionDetails';
import ExchangeForm from '../components/ExchangeForm';
import AgentProfileCard from '../components/AgentProfileCard';
import { useNavigate } from 'react-router-dom';

const PropertyDetail = () => {
  const { id } = useParams();
  const { getPropertyById, joinSharedSale, createExchangeOffer, createAuctionBid, updateProperty, deleteProperty, createSharedSaleOffer } = useProperty();
  const { user, getAllUsers } = useAuth();
  const navigate = useNavigate();
  const property = getPropertyById(id!);
  const [shareCount, setShareCount] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showExchangeForm, setShowExchangeForm] = useState(false);
  const [exchangeLoading, setExchangeLoading] = useState(false);
  const [showBidForm, setShowBidForm] = useState(false);
  const [bidAmount, setBidAmount] = useState('');
  const [bidMessage, setBidMessage] = useState('');
  const [bidLoading, setBidLoading] = useState(false);
  const [propertyActionLoading, setPropertyActionLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);

  const [allUsers, setAllUsers] = useState<any[]>([]);

  // Tüm kullanıcıları yükle
  useEffect(() => {
    setAllUsers(getAllUsers());
  }, [getAllUsers]);

  const agent = allUsers.find(u => u.id === property?.agentId);
  const isOwner = user?.id === property?.agentId;

  useEffect(() => {
    if (property?.auctionDetails?.endDate) {
      const timer = setInterval(() => {
        const now = new Date().getTime();
        const end = new Date(property.auctionDetails.endDate).getTime();
        const distance = end - now;

        if (distance < 0) {
          setTimeLeft(null);
          clearInterval(timer);
        } else {
          setTimeLeft({
            days: Math.floor(distance / (1000 * 60 * 60 * 24)),
            hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
            minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
            seconds: Math.floor((distance % (1000 * 60)) / 1000),
          });
        }
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [property]);

  const handleJoinSharedSale = async () => {
    if (!property?.sharedSaleDetails) return;
    
    setLoading(true);
    setError(null);
    
    try {
      // Create a shared sale offer instead of directly joining
      const { createSharedSaleOffer } = useProperty();
      await createSharedSaleOffer({
        propertyId: property.id,
        buyerId: user!.id,
        propertyOwnerId: property.agentId,
        shares: shareCount,
        totalAmount: shareCount * property.sharedSaleDetails.pricePerShare,
        pricePerShare: property.sharedSaleDetails.pricePerShare,
        message: `${shareCount} pay satın almak istiyorum.`
      });
      
      alert('Paylı satış teklifiniz başarıyla gönderildi!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Paya katılım başarısız oldu');
    } finally {
      setLoading(false);
    }
  };

  const handleExchangeOffer = async (offerData: any) => {
    if (!property || !user) return;
    
    setExchangeLoading(true);
    setError(null);
    
    try {
      await createExchangeOffer({
        fromUserId: user.id,
        toUserId: property.agentId,
        targetPropertyId: property.id,
        offeredProperty: {
          propertyType: offerData.propertyType,
          residentialType: offerData.residentialType,
          address: {
            city: offerData.address.city,
            district: offerData.address.district,
            neighborhood: offerData.address.neighborhood,
          },
          size: offerData.size,
          price: offerData.estimatedValue,
          description: offerData.description || '',
          roomCount: offerData.roomCount,
          buildingAge: offerData.buildingAge,
          blockNumber: offerData.blockNo ? Number(offerData.blockNo) : undefined,
          parcelNumber: offerData.parcelNo ? Number(offerData.parcelNo) : undefined,
          zoningStatus: offerData.zoningStatus,
          titleDeedStatus: offerData.titleDeedStatus,
        },
        exchangeType: offerData.exchangeType,
        additionalPayment: offerData.additionalPayment,
        message: offerData.description,
      });
      
      setShowExchangeForm(false);
      alert('Takas teklifiniz başarıyla gönderildi!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Takas teklifi gönderilemedi');
    } finally {
      setExchangeLoading(false);
    }
  };

  const handleAuctionBid = async () => {
    if (!property?.auctionDetails || !user) return;
    
    const bidAmountNum = Number(bidAmount);
    const currentBid = property.auctionDetails.currentBid || property.auctionDetails.startingBid;
    const minNextBid = currentBid + property.auctionDetails.minBidIncrement;
    
    if (bidAmountNum < minNextBid) {
      setError(`Minimum teklif tutarı: ${new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: 'TRY',
        minimumFractionDigits: 0,
      }).format(minNextBid)}`);
      return;
    }
    
    setBidLoading(true);
    setError(null);
    
    try {
      await createAuctionBid({
        propertyId: property.id,
        bidderId: user.id,
        bidAmount: bidAmountNum,
        message: bidMessage,
      });
      
      setShowBidForm(false);
      setBidAmount('');
      setBidMessage('');
      alert('Teklifiniz başarıyla gönderildi!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Teklif gönderilemedi');
    } finally {
      setBidLoading(false);
    }
  };

  if (!property) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900">İlan bulunamadı</h2>
          <p className="mt-2 text-gray-600">Bu ilan silinmiş veya mevcut değil.</p>
        </div>
      </div>
    );
  }

  const handleSuspendProperty = async () => {
    if (!property || !isOwner) return;
    
    const action = property.status === 'ACTIVE' ? 'askıya almak' : 'yayına almak';
    const newStatus = property.status === 'ACTIVE' ? 'PENDING' : 'ACTIVE';
    
    if (confirm(`Bu ilanı ${action} istediğinizden emin misiniz?`)) {
      setPropertyActionLoading(true);
      try {
        await updateProperty(property.id, { status: newStatus });
        alert(`İlan başarıyla ${property.status === 'ACTIVE' ? 'askıya alındı' : 'yayına alındı'}!`);
      } catch (error) {
        console.error('Failed to update property status:', error);
        alert('İşlem başarısız oldu. Lütfen tekrar deneyin.');
      } finally {
        setPropertyActionLoading(false);
      }
    }
  };

  const handleDeleteProperty = async () => {
    if (!property || !isOwner) return;
    
    if (confirm('Bu ilanı kalıcı olarak silmek istediğinizden emin misiniz? Bu işlem geri alınamaz!')) {
      setPropertyActionLoading(true);
      try {
        await deleteProperty(property.id);
        alert('İlan başarıyla silindi!');
        navigate('/properties');
      } catch (error) {
        console.error('Failed to delete property:', error);
        alert('Silme işlemi başarısız oldu. Lütfen tekrar deneyin.');
      } finally {
        setPropertyActionLoading(false);
      }
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getPropertyIcon = (type: string) => {
    switch (type) {
      case 'KONUT':
        return <Home className="w-6 h-6" />;
      case 'IS_YERI':
        return <Building2 className="w-6 h-6" />;
      case 'ARSA':
      case 'TARLA':
        return <Trees className="w-6 h-6" />;
      default:
        return <Home className="w-6 h-6" />;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {property.saleType === 'PAYLI' && property.sharedSaleDetails && (
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Share2 className="w-8 h-8" />
              <h2 className="text-2xl font-bold">Paylı Satış</h2>
            </div>
            <div className="text-lg">
              Kalan Pay: {property.sharedSaleDetails.totalShares - property.sharedSaleDetails.soldShares} / {property.sharedSaleDetails.totalShares}
            </div>
          </div>
          
          <div className="mt-4 grid grid-cols-2 gap-6">
            <div className="bg-white/10 p-4 rounded-lg backdrop-blur-sm">
              <div className="text-sm opacity-80">Pay Başına Fiyat</div>
              <div className="text-xl font-semibold mt-1">
                {formatPrice(property.sharedSaleDetails.pricePerShare)}
              </div>
            </div>
            <div className="bg-white/10 p-4 rounded-lg backdrop-blur-sm">
              <div className="text-sm opacity-80">Toplam Katılımcı</div>
              <div className="text-xl font-semibold mt-1">
                {property.sharedSaleDetails.participants.length} kişi
              </div>
            </div>
          </div>
          
          <div className="mt-6 space-y-4">
            <div className="flex items-center space-x-4">
              <label className="text-sm">Pay Adedi:</label>
              <input
                type="number"
                min="1"
                max={property.sharedSaleDetails.totalShares - property.sharedSaleDetails.soldShares}
                value={shareCount}
                onChange={(e) => setShareCount(Number(e.target.value))}
                className="bg-white/20 text-white px-3 py-2 rounded-lg w-24"
              />
            </div>
            
            {error && (
              <div className="bg-red-500/20 text-white px-4 py-2 rounded-lg">
                {error}
              </div>
            )}
            
            <button
              onClick={handleJoinSharedSale}
              disabled={loading || shareCount < 1}
              className="w-full bg-white text-blue-600 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors flex items-center justify-center disabled:opacity-50"
            >
              {loading ? 'İşleniyor...' : 'Teklif Gönder'}
            </button>
          </div>
        </div>
      )}

      {property.saleType === 'ACIK_ARTIRMA' && property.auctionDetails && (
        <div className="bg-gradient-to-r from-red-600 to-red-800 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Gavel className="w-8 h-8" />
              <h2 className="text-2xl font-bold">Açık Artırma</h2>
            </div>
            {timeLeft && (
              <div className="text-lg">
                Kalan Süre: {timeLeft.days}g {timeLeft.hours}s {timeLeft.minutes}d {timeLeft.seconds}s
              </div>
            )}
          </div>
          
          <div className="mt-4 grid grid-cols-3 gap-6">
            <div className="bg-white/10 p-4 rounded-lg backdrop-blur-sm">
              <div className="text-sm opacity-80">Başlangıç Fiyatı</div>
              <div className="text-xl font-semibold mt-1">
                {formatPrice(property.auctionDetails.startingBid)}
              </div>
            </div>
            <div className="bg-white/10 p-4 rounded-lg backdrop-blur-sm">
              <div className="text-sm opacity-80">Mevcut Teklif</div>
              <div className="text-xl font-semibold mt-1">
                {formatPrice(property.auctionDetails.currentBid || property.auctionDetails.startingBid)}
              </div>
            </div>
            <div className="bg-white/10 p-4 rounded-lg backdrop-blur-sm">
              <div className="text-sm opacity-80">Minimum Artırım</div>
              <div className="text-xl font-semibold mt-1">
                {formatPrice(property.auctionDetails.minBidIncrement)}
              </div>
            </div>
          </div>
          
          {!isOwner && (
            <button 
              onClick={() => setShowBidForm(true)}
              className="w-full mt-6 bg-white text-red-600 py-3 rounded-lg font-semibold hover:bg-red-50 transition-colors flex items-center justify-center"
            >
              <ArrowUp className="w-5 h-5 mr-2" />
              Teklif Ver
            </button>
          )}
        </div>
      )}

      {property.saleType === 'TAKAS' && !isOwner && (
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <ArrowLeftRight className="w-8 h-8" />
              <h2 className="text-2xl font-bold">Takas</h2>
            </div>
          </div>
          
          <div className="mt-4">
            <p className="text-white/90">
              Bu mülk takas tekliflerine açıktır. Aşağıdaki butonu kullanarak takas teklifinizi iletebilirsiniz.
            </p>
            <button
              onClick={() => setShowExchangeForm(true)}
              className="mt-4 w-full bg-white text-amber-600 py-3 rounded-lg font-semibold hover:bg-amber-50 transition-colors flex items-center justify-center"
            >
              <ArrowLeftRight className="w-5 h-5 mr-2" />
              Takas Teklifi Ver
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="relative h-96">
          {property.images && property.images.length > 0 ? (
            <img
              src={property.images[0]}
              alt={property.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
              <Home className="w-16 h-16 text-gray-400" />
            </div>
          )}
          {property.saleType === 'ACIK_ARTIRMA' && (
            <div className="absolute top-4 right-4 bg-red-600 text-white px-6 py-3 rounded-full font-semibold text-lg animate-pulse">
              Açık Artırma
            </div>
          )}
          {isOwner && (
            <div className="absolute top-4 right-4 flex space-x-2">
              <Link
                to={`/properties/edit/${property.id}`}
                className="bg-blue-500/90 text-white px-4 py-2 rounded-full font-medium flex items-center space-x-2 hover:bg-blue-600 transition-colors"
                title="İlanı Düzenle"
              >
                <Edit className="w-4 h-4" />
                <span>Düzenle</span>
              </Link>
              
              <button
                onClick={handleSuspendProperty}
                disabled={propertyActionLoading}
                className={`px-4 py-2 rounded-full font-medium flex items-center space-x-2 transition-colors disabled:opacity-50 ${
                  property.status === 'ACTIVE'
                    ? 'bg-yellow-500/90 text-white hover:bg-yellow-600'
                    : 'bg-green-500/90 text-white hover:bg-green-600'
                }`}
                title={property.status === 'ACTIVE' ? 'İlanı Askıya Al' : 'İlanı Yayına Al'}
              >
                {property.status === 'ACTIVE' ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
                <span>{property.status === 'ACTIVE' ? 'Askıya Al' : 'Yayına Al'}</span>
              </button>
              
              <button
                onClick={handleDeleteProperty}
                disabled={propertyActionLoading}
                className="bg-red-500/90 text-white px-4 py-2 rounded-full font-medium flex items-center space-x-2 hover:bg-red-600 transition-colors disabled:opacity-50"
                title="İlanı Sil"
              >
                <Trash2 className="w-4 h-4" />
                <span>Sil</span>
              </button>
            </div>
          )}
        </div>

        <div className="p-6 space-y-6">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-sm text-gray-500 mb-2 font-medium">
                İlan No: {property.listingNumber}
              </div>
              <h1 className="text-3xl font-bold">{property.title}</h1>
              <div className="flex items-center mt-2 text-gray-600">
                <MapPin className="w-5 h-5 mr-2" />
                <span>{property.address}</span>
              </div>
              <div className="flex items-center">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  property.status === 'ACTIVE' 
                    ? 'bg-green-100 text-green-800' 
                    : property.status === 'PENDING'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {property.status === 'ACTIVE' ? 'Yayında' : 
                   property.status === 'PENDING' ? 'Askıda' : 'Satıldı'}
                </span>
              </div>
            </div>
            <div className="text-right space-y-4">
              <div className="text-3xl font-bold text-primary-600">
                {formatPrice(property.price)}
              </div>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800 mt-2">
                {property.propertyType}
              </span>
              
              {/* Owner Management Controls */}
              {isOwner && (
                <div className="mt-4 space-y-3">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="text-sm font-semibold text-blue-900 mb-3 flex items-center">
                      <Settings className="w-4 h-4 mr-2" />
                      İlan Yönetimi
                    </h3>
                    
                    <div className="grid grid-cols-1 gap-2">
                      <Link
                        to={`/properties/edit/${property.id}`}
                        className="w-full bg-blue-500 text-white px-4 py-2 rounded-lg font-medium flex items-center justify-center space-x-2 hover:bg-blue-600 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                        <span>İlanı Düzenle</span>
                      </Link>
                      
                      <button
                        onClick={handleSuspendProperty}
                        disabled={propertyActionLoading}
                        className={`w-full px-4 py-2 rounded-lg font-medium flex items-center justify-center space-x-2 transition-colors disabled:opacity-50 ${
                          property.status === 'ACTIVE'
                            ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                            : 'bg-green-500 text-white hover:bg-green-600'
                        }`}
                      >
                        {property.status === 'ACTIVE' ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4" />
                        )}
                        <span>
                          {propertyActionLoading 
                            ? 'İşleniyor...' 
                            : property.status === 'ACTIVE' 
                              ? 'Yayından Kaldır' 
                              : 'Yayına Al'
                          }
                        </span>
                      </button>
                      
                      <button
                        onClick={handleDeleteProperty}
                        disabled={propertyActionLoading}
                        className="w-full bg-red-500 text-white px-4 py-2 rounded-lg font-medium flex items-center justify-center space-x-2 hover:bg-red-600 transition-colors disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>{propertyActionLoading ? 'Siliniyor...' : 'İlanı Sil'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Owner Management Controls - Moved to separate section */}
          {isOwner && (
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-blue-900 mb-4 flex items-center">
                <Settings className="w-5 h-5 mr-2" />
                İlan Yönetim Paneli
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Link
                  to={`/properties/edit/${property.id}`}
                  className="bg-blue-500 text-white px-6 py-3 rounded-lg font-medium flex items-center justify-center space-x-2 hover:bg-blue-600 transition-colors"
                >
                  <Edit className="w-5 h-5" />
                  <span>İlanı Düzenle</span>
                </Link>
                
                <button
                  onClick={handleSuspendProperty}
                  disabled={propertyActionLoading}
                  className={`px-6 py-3 rounded-lg font-medium flex items-center justify-center space-x-2 transition-colors disabled:opacity-50 ${
                    property.status === 'ACTIVE'
                      ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                      : 'bg-green-500 text-white hover:bg-green-600'
                  }`}
                >
                  {property.status === 'ACTIVE' ? (
                    <Pause className="w-5 h-5" />
                  ) : (
                    <Play className="w-5 h-5" />
                  )}
                  <span>
                    {propertyActionLoading 
                      ? 'İşleniyor...' 
                      : property.status === 'ACTIVE' 
                        ? 'Yayından Kaldır' 
                        : 'Yayına Al'
                    }
                  </span>
                </button>
                
                <button
                  onClick={handleDeleteProperty}
                  disabled={propertyActionLoading}
                  className="bg-red-500 text-white px-6 py-3 rounded-lg font-medium flex items-center justify-center space-x-2 hover:bg-red-600 transition-colors disabled:opacity-50"
                >
                  <Trash2 className="w-5 h-5" />
                  <span>{propertyActionLoading ? 'Siliniyor...' : 'İlanı Kalıcı Sil'}</span>
                </button>
              </div>
              
              <div className="mt-4 text-sm text-blue-700">
                <p>• <strong>Düzenle:</strong> İlan bilgilerini güncelleyin</p>
                <p>• <strong>Yayından Kaldır:</strong> İlanı geçici olarak gizleyin</p>
                <p>• <strong>Sil:</strong> İlanı kalıcı olarak sistemden kaldırın</p>
              </div>
            </div>
          )}

          {/* Owner Management Panel - Below Image */}
          {isOwner && (
            <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm rounded-lg p-4 border border-gray-200 shadow-lg">
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium text-gray-700">
                  İlan Yönetimi
                </div>
                <div className="flex space-x-2">
                  <Link
                    to={`/properties/edit/${property.id}`}
                    className="bg-blue-500 text-white px-3 py-1 rounded-md text-sm font-medium flex items-center space-x-1 hover:bg-blue-600 transition-colors"
                  >
                    <Edit className="w-3 h-3" />
                    <span>Düzenle</span>
                  </Link>
                  
                  <button
                    onClick={handleSuspendProperty}
                    disabled={propertyActionLoading}
                    className={`px-3 py-1 rounded-md text-sm font-medium flex items-center space-x-1 transition-colors disabled:opacity-50 ${
                      property.status === 'ACTIVE'
                        ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                        : 'bg-green-500 text-white hover:bg-green-600'
                    }`}
                  >
                    {property.status === 'ACTIVE' ? (
                      <Pause className="w-3 h-3" />
                    ) : (
                      <Play className="w-3 h-3" />
                    )}
                    <span>
                      {propertyActionLoading 
                        ? 'İşleniyor...' 
                        : property.status === 'ACTIVE' 
                          ? 'Askıya Al' 
                          : 'Yayına Al'
                      }
                    </span>
                  </button>
                  
                  <button
                    onClick={handleDeleteProperty}
                    disabled={propertyActionLoading}
                    className="bg-red-500 text-white px-3 py-1 rounded-md text-sm font-medium flex items-center space-x-1 hover:bg-red-600 transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>{propertyActionLoading ? 'Siliniyor...' : 'Sil'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Price Rating moved here - directly below price */}
          <div>
            <h2 className="text-xl font-semibold mb-3">Fiyat Değerlendirmesi</h2>
            <PropertyPriceRating
              propertyId={property.id}
              currentRating={property.averageRating}
              ratingCounts={{
                low: property.priceRatings.filter(r => r.rating === 'LOW').length,
                normal: property.priceRatings.filter(r => r.rating === 'NORMAL').length,
                high: property.priceRatings.filter(r => r.rating === 'HIGH').length,
              }}
              compact={false}
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-t border-b py-4">
            <div>
              <span className="text-gray-500">Alan</span>
              <div className="font-semibold">{property.size} m²</div>
            </div>
            {property.roomCount && (
              <div>
                <span className="text-gray-500">Oda Sayısı</span>
                <div className="font-semibold">{property.roomCount}</div>
              </div>
            )}
            {property.buildingAge && (
              <div>
                <span className="text-gray-500">Bina Yaşı</span>
                <div className="font-semibold">{property.buildingAge}</div>
              </div>
            )}
            <div>
              <span className="text-gray-500">İlan Tarihi</span>
              <div className="font-semibold">
                {new Date(property.createdAt).toLocaleDateString('tr-TR')}
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-3">Açıklama</h2>
            <p className="text-gray-600">{property.description}</p>
          </div>

          {(property.saleType === 'NORMAL' || property.saleType === 'TAKAS') && (
            <div>
              <h2 className="text-xl font-semibold mb-3">Komisyon Bilgileri</h2>
              <CommissionDetails 
                commissionType={property.commission.type}
                saleType={property.saleType}
                fee={property.commission.fee}
              />
            </div>
          )}

          {agent && (
            <div>
              <h2 className="text-xl font-semibold mb-3">İlan Sahibi</h2>
              <AgentProfileCard agent={agent} />
            </div>
          )}
        </div>
      </div>

      {/* Exchange Form Modal */}
      {showExchangeForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold">Takas Teklifi</h2>
              <button 
                onClick={() => setShowExchangeForm(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <ExchangeForm 
              propertyType={property.propertyType} 
              onSubmit={handleExchangeOffer}
            />

            {error && (
              <div className="mt-4 bg-red-50 border border-red-200 text-red-600 px-4 py-2 rounded-lg">
                {error}
              </div>
            )}

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowExchangeForm(false)}
                className="btn-outline"
                disabled={exchangeLoading}
              >
                İptal
              </button>
              <button 
                onClick={() => {
                  const form = document.querySelector('form') as HTMLFormElement;
                  if (form) {
                    form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
                  }
                }}
                className="btn-primary"
                disabled={exchangeLoading}
              >
                {exchangeLoading ? 'Gönderiliyor...' : 'Teklifi Gönder'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Auction Bid Form Modal */}
      {showBidForm && property.auctionDetails && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold">Teklif Ver</h2>
              <button 
                onClick={() => setShowBidForm(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600">Mevcut En Yüksek Teklif</div>
                <div className="text-xl font-semibold">
                  {formatPrice(property.auctionDetails.currentBid || property.auctionDetails.startingBid)}
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  Minimum yeni teklif: {formatPrice((property.auctionDetails.currentBid || property.auctionDetails.startingBid) + property.auctionDetails.minBidIncrement)}
                </div>
              </div>

              <div>
                <label htmlFor="bidAmount" className="form-label">Teklif Tutarı (TL)</label>
                <input
                  type="number"
                  id="bidAmount"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  className="form-input"
                  placeholder="Teklif tutarınızı giriniz"
                  min={(property.auctionDetails.currentBid || property.auctionDetails.startingBid) + property.auctionDetails.minBidIncrement}
                />
              </div>

              <div>
                <label htmlFor="bidMessage" className="form-label">Mesaj (İsteğe Bağlı)</label>
                <textarea
                  id="bidMessage"
                  value={bidMessage}
                  onChange={(e) => setBidMessage(e.target.value)}
                  className="form-input min-h-[80px]"
                  placeholder="Teklifiniz hakkında ek bilgi..."
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-2 rounded-lg">
                  {error}
                </div>
              )}

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  onClick={() => setShowBidForm(false)}
                  className="btn-outline"
                  disabled={bidLoading}
                >
                  İptal
                </button>
                <button 
                  onClick={handleAuctionBid}
                  className="btn-primary"
                  disabled={bidLoading || !bidAmount}
                >
                  {bidLoading ? 'Gönderiliyor...' : 'Teklifi Gönder'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PropertyDetail;