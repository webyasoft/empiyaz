import { useState } from 'react';
import { useProperty } from '../hooks/useProperty';
import { CircleDollarSign, TrendingUp } from 'lucide-react';
import type { PriceRating } from '../contexts/PropertyContext';

interface PropertyPriceRatingProps {
  propertyId: string;
  currentRating?: PriceRating;
  ratingCounts: {
    low: number;
    normal: number;
    high: number;
  };
  compact?: boolean;
}

const PropertyPriceRating = ({ propertyId, currentRating, ratingCounts, compact = true }: PropertyPriceRatingProps) => {
  const { ratePropertyPrice } = useProperty();
  const [isLoading, setIsLoading] = useState(false);

  const handleRate = async (rating: PriceRating) => {
    setIsLoading(true);
    try {
      await ratePropertyPrice(propertyId, rating);
    } catch (error) {
      console.error('Rating failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const totalVotes = ratingCounts.low + ratingCounts.normal;

  return (
    <div className={`space-y-2 ${compact ? 'text-sm' : ''}`}>
      {!compact && <h4 className="font-medium">Rayiç Oylaması</h4>}
      
      <div className="flex space-x-2">
        <button
          onClick={() => handleRate('LOW')}
          disabled={isLoading}
          className={`flex-1 flex items-center justify-center space-x-2 px-3 py-2 rounded-md transition-colors ${
            currentRating === 'LOW'
              ? 'bg-green-100 text-green-700 border border-green-200'
              : 'bg-white border border-gray-200 hover:bg-gray-50'
          }`}
          title="Fiyat değerinde"
        >
          <CircleDollarSign className={`${compact ? 'w-4 h-4' : 'w-5 h-5'}`} />
          <span className="whitespace-nowrap">Değerinde</span>
          <span className="opacity-75 ml-1">({ratingCounts.low})</span>
        </button>

        <button
          onClick={() => handleRate('NORMAL')}
          disabled={isLoading}
          className={`flex-1 flex items-center justify-center space-x-2 px-3 py-2 rounded-md transition-colors ${
            currentRating === 'NORMAL'
              ? 'bg-yellow-100 text-yellow-700 border border-yellow-200'
              : 'bg-white border border-gray-200 hover:bg-gray-50'
          }`}
          title="Fiyat yüksek"
        >
          <TrendingUp className={`${compact ? 'w-4 h-4' : 'w-5 h-5'}`} />
          <span className="whitespace-nowrap">Yüksek</span>
          <span className="opacity-75 ml-1">({ratingCounts.normal})</span>
        </button>
      </div>

      {!compact && (
        <div className="text-sm text-gray-500 text-center">
          Toplam {totalVotes} değerlendirme
        </div>
      )}
    </div>
  );
};

export default PropertyPriceRating;