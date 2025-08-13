import { Property } from '../contexts/PropertyContext';
import { Link } from 'react-router-dom';
import { MapPin, Timer, Gavel, Share2, Users, Percent, ArrowLeftRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import PropertyPriceRating from './PropertyPriceRating';
import AgentProfileCard from './AgentProfileCard';
import { useAuth } from '../hooks/useAuth';

interface PropertyCardProps {
  property: Property;
}

const PropertyCard = ({ property }: PropertyCardProps) => {
  const { getAllUsers } = useAuth();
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

  const agent = allUsers.find(user => user.id === property.agentId);

  useEffect(() => {
    if (property.saleType === 'ACIK_ARTIRMA' && property.auctionDetails) {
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

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getCommissionLabel = (type: string) => {
    if (type === 'NO_COMMISSION' || type === 'COMMISSION_FREE') {
      return 'Komisyonsuz';
    }
    if (type === 'EQUAL_SPLIT') {
      return 'Eşit Pay';
    }
    if (type === 'BUYER_ONLY') {
      return 'Alıcı Komisyonu';
    }
    if (type === 'SELLER_ONLY') {
      return 'Satıcı Komisyonu';
    }
    if (type.startsWith('OFFICE_PROPERTY_')) {
      return `Kar Payı ${type.split('_').pop()}%`;
    }
    // For numeric commission types (10, 20, 30, etc.), add % prefix
    if (/^\d+$/.test(type)) {
      return `${type}% Komisyon`;
    }
    return type;
  };

  const getCommissionColor = (type: string) => {
    if (type === 'NO_COMMISSION' || type === 'COMMISSION_FREE') {
      return 'bg-red-100 text-red-700';
    }
    if (type === 'EQUAL_SPLIT') {
      return 'bg-green-100 text-green-700';
    }
    if (type.startsWith('OFFICE_PROPERTY_')) {
      return 'bg-purple-100 text-purple-700';
    }
    return 'bg-blue-100 text-blue-700';
  };

  const isAuction = property.saleType === 'ACIK_ARTIRMA';
  const isSharedSale = property.saleType === 'PAYLI';
  const isExchange = property.saleType === 'TAKAS';

  return (
    <div className="card h-auto flex flex-col overflow-hidden">
      <Link to={`/properties/${property.id}`} className="block">
        <div className="relative">
          <img
            src={property.images[0]}
            alt={property.title}
            className="w-full h-48 object-cover"
          />
          
          {/* Commission Badge - Always visible */}
          <div className="absolute top-2 right-2">
            <div className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getCommissionColor(property.commission.type)}`}>
              <Percent className="w-3 h-3" />
              <span>{getCommissionLabel(property.commission.type)}</span>
            </div>
          </div>

          {/* Sale Type Badges */}
          <div className="absolute top-0 left-0 right-0">
            {isAuction && property.auctionDetails && (
              <div className="bg-red-600/90 text-white p-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1">
                    <Gavel className="w-4 h-4" />
                    <span className="font-semibold text-sm">Açık Artırma</span>
                  </div>
                  {timeLeft && (
                    <div className="flex items-center text-xs bg-white/20 px-2 py-1 rounded">
                      <Timer className="w-3 h-3 mr-1" />
                      <span>
                        {timeLeft.days}g {timeLeft.hours}s {timeLeft.minutes}d
                      </span>
                    </div>
                  )}
                </div>
                <div className="mt-1 text-xs">
                  <span className="opacity-80">Mevcut Teklif:</span>
                  <span className="font-semibold ml-1">
                    {formatPrice(property.auctionDetails.currentBid || property.auctionDetails.startingBid)}
                  </span>
                </div>
              </div>
            )}

            {isSharedSale && property.sharedSaleDetails && (
              <div className="bg-blue-600/90 text-white p-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1">
                    <Share2 className="w-4 h-4" />
                    <span className="font-semibold text-sm">Paylı Satış</span>
                  </div>
                  <div className="flex items-center text-xs bg-white/20 px-2 py-1 rounded">
                    <Users className="w-3 h-3 mr-1" />
                    <span>
                      {property.sharedSaleDetails.soldShares}/{property.sharedSaleDetails.totalShares} Pay
                    </span>
                  </div>
                </div>
                <div className="mt-1 text-xs">
                  <span className="opacity-80">Pay Başına:</span>
                  <span className="font-semibold ml-1">
                    {formatPrice(property.sharedSaleDetails.pricePerShare)}
                  </span>
                </div>
              </div>
            )}

            {isExchange && (
              <div style={{ backgroundColor: '#f8ee0b' }} className="text-black p-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1">
                    <ArrowLeftRight className="w-4 h-4" />
                    <span className="font-semibold text-sm">Takas</span>
                  </div>
                </div>
                <div className="mt-1 text-xs">
                  <span className="opacity-80">Takas Edilebilir</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </Link>
        
      <div className="p-4 flex-1 flex flex-col">
        <Link to={`/properties/${property.id}`} className="block flex-1">
          <div className="text-xs text-gray-500 mb-2 font-medium">
            İlan No: {property.listingNumber}
          </div>
          <h3 className="font-semibold text-lg mb-2 line-clamp-2 leading-tight">{property.title}</h3>
          <p className="text-gray-600 text-sm mb-3 line-clamp-2 leading-relaxed">{property.description}</p>
          
          <div className="flex items-center text-gray-600 mb-3">
            <MapPin className="w-4 h-4 mr-1 flex-shrink-0" />
            <span className="text-sm truncate">{property.district}, {property.city}</span>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-3 text-sm">
            <div>
              <span className="text-gray-500">Alan:</span>
              <span className="ml-1 font-medium">{property.size} m²</span>
            </div>
            {property.roomCount && (
              <div>
                <span className="text-gray-500">Oda:</span>
                <span className="ml-1 font-medium">{property.roomCount}</span>
              </div>
            )}
          </div>

          <div className="mb-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-primary-600 font-semibold text-lg">
                {formatPrice(property.price)}
              </span>
            </div>
            
            {/* Price Rating positioned right below price */}
            <PropertyPriceRating
              propertyId={property.id}
              currentRating={property.averageRating}
              ratingCounts={{
                low: property.priceRatings.filter(r => r.rating === 'LOW').length,
                normal: property.priceRatings.filter(r => r.rating === 'NORMAL').length,
                high: property.priceRatings.filter(r => r.rating === 'HIGH').length,
              }}
            />
          </div>
        </Link>

        {/* Agent information positioned right below price rating */}
        {agent && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <AgentProfileCard agent={agent} compact />
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertyCard;