import { useState } from 'react';
import { useProperty } from '../hooks/useProperty';
import { useAuth } from '../hooks/useAuth';
import { ArrowLeftRight, Check, X, MapPin, Calendar, User } from 'lucide-react';

const ExchangeOffers = () => {
  const { getExchangeOffersForUser, updateExchangeOfferStatus, getPropertyById } = useProperty();
  const { user, getAllUsers } = useAuth();
  const [loading, setLoading] = useState<string | null>(null);

  if (!user) return null;

  const exchangeOffers = getExchangeOffersForUser(user.id);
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
      await updateExchangeOfferStatus(offerId, status);
    } catch (error) {
      console.error('Failed to update offer status:', error);
    } finally {
      setLoading(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <span className="px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">Beklemede</span>;
      case 'ACCEPTED':
        return <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">Kabul Edildi</span>;
      case 'REJECTED':
        return <span className="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">Reddedildi</span>;
      default:
        return null;
    }
  };

  const getExchangeTypeLabel = (type: string) => {
    switch (type) {
      case 'TASINMAZ_NAKIT':
        return 'Taşınmaz + Nakit';
      case 'TASINMAZ_ALTIN':
        return 'Taşınmaz + Altın';
      case 'TASINMAZ_ARAC':
        return 'Taşınmaz + Araç';
      case 'TASINMAZ_SADECE':
        return 'Sadece Taşınmaz';
      default:
        return type;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Alınan Takas Teklifleri</h1>
        <div className="flex items-center space-x-2 text-gray-600">
          <ArrowLeftRight className="w-5 h-5" />
          <span>{exchangeOffers.length} Teklif</span>
        </div>
      </div>

      {exchangeOffers.length === 0 ? (
        <div className="text-center py-12">
          <ArrowLeftRight className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Henüz takas teklifi almadınız
          </h3>
          <p className="text-gray-500">
            Takas ilanlarınız için gelen teklifler burada görünecektir.
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          {exchangeOffers.map((offer) => {
            const targetProperty = getPropertyById(offer.targetPropertyId);
            const offerUser = allUsers.find(u => u.id === offer.fromUserId);
            
            return (
              <div key={offer.id} className="card p-6 space-y-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <ArrowLeftRight className="w-8 h-8 text-amber-600" />
                    <div>
                      <h3 className="text-xl font-semibold">Takas Teklifi</h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                        <div className="flex items-center">
                          <User className="w-4 h-4 mr-1" />
                          <span>{offerUser?.name}</span>
                        </div>
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          <span>{new Date(offer.createdAt).toLocaleDateString('tr-TR')}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  {getStatusBadge(offer.status)}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Target Property */}
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-blue-900 mb-3">Takas İstenen Mülkünüz</h4>
                    {targetProperty && (
                      <div className="space-y-2">
                        <h5 className="font-medium">{targetProperty.title}</h5>
                        <div className="flex items-center text-sm text-blue-700">
                          <MapPin className="w-4 h-4 mr-1" />
                          <span>{targetProperty.address}</span>
                        </div>
                        <div className="text-lg font-semibold text-blue-800">
                          {formatPrice(targetProperty.price)}
                        </div>
                        <div className="text-sm text-blue-600">
                          {targetProperty.size} m² • {targetProperty.propertyType}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Offered Property */}
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-green-900 mb-3">Teklif Edilen Mülk</h4>
                    <div className="space-y-2">
                      <div className="flex items-center text-sm text-green-700">
                        <MapPin className="w-4 h-4 mr-1" />
                        <span>
                          {offer.offeredProperty.address.neighborhood}, {offer.offeredProperty.address.district}, {offer.offeredProperty.address.city}
                        </span>
                      </div>
                      <div className="text-lg font-semibold text-green-800">
                        {formatPrice(offer.offeredProperty.price)}
                      </div>
                      <div className="text-sm text-green-600">
                        {offer.offeredProperty.size} m² • {offer.offeredProperty.propertyType}
                        {offer.offeredProperty.roomCount && ` • ${offer.offeredProperty.roomCount}`}
                      </div>
                      <div className="text-sm text-green-600">
                        <span className="font-medium">Takas Tipi:</span> {getExchangeTypeLabel(offer.exchangeType)}
                      </div>
                      {offer.additionalPayment && (
                        <div className="text-sm text-green-600">
                          <span className="font-medium">Ek Ödeme:</span> {formatPrice(offer.additionalPayment)}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {offer.message && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-2">Teklif Mesajı</h4>
                    <p className="text-gray-700">{offer.message}</p>
                  </div>
                )}

                {offer.status === 'PENDING' && (
                  <div className="flex justify-end space-x-3 pt-4 border-t">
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
                      {offer.status === 'ACCEPTED' ? 'kabul edildi' : 'reddedildi'}.
                    </p>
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

export default ExchangeOffers;