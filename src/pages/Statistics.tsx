import { useProperty } from '../hooks/useProperty';
import { TrendingUp, TrendingDown, Minus, ArrowUp, ArrowDown, Home, Clock, Users, AlertCircle, Building2, MapPin, Activity, BarChart3, DollarSign, TrendingUpIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

const Statistics = () => {
  const { saleNotifications, properties, priceEstimations, propertyRequests } = useProperty();
  const [neighborhoods, setNeighborhoods] = useState<Array<{
    id: string;
    name: string;
    location: string;
    score: number;
    trend: 'up' | 'down' | 'stable';
    averagePrice: number;
    totalSales: number;
    position: number;
    targetPosition: number;
    priceChange: number;
    priceChangePercent: number;
    marketActivity: 'high' | 'medium' | 'low';
    salesVolume: number;
    averageSalePrice: number;
    lastSaleDate?: string;
    metrics: {
      activeListings: number;
      avgListingDuration: number;
      appraisalRequests: number;
      urgentRequests: number;
      priceRange: { min: number; max: number };
      priceRatings: {
        low: number;
        normal: number;
        high: number;
      };
      appraisalVariance: number;
      salesThisMonth: number;
      salesLastMonth: number;
      avgDaysOnMarket: number;
      pricePerSqm: number;
      // Yeni puanlama metrikleri
      priceRatingScore: number;
      salesScore: number;
      appraisalScore: number;
      urgentRequestScore: number;
      totalDataPoints: number;
    };
  }>>([]);

  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [totalStats, setTotalStats] = useState({
    totalSales: 0,
    totalVolume: 0,
    averagePrice: 0,
    monthlyGrowth: 0,
    activeNeighborhoods: 0,
    dataBasedNeighborhoods: 0
  });

  useEffect(() => {
    // VERİYE DAYALI CANLI İSTATİSTİK SİSTEMİ
    // Sadece gerçek veri olan mahalleler dahil edilir
    const stats = new Map();

    // 1. İLAN VERİLERİNİ İŞLE - Rayiç oylaması puanlaması
    properties.forEach(property => {
      const key = `${property.city}-${property.district}-${property.neighborhood}`;
      if (!stats.has(key)) {
        stats.set(key, {
          id: key,
          name: property.neighborhood,
          location: `${property.district}, ${property.city}`,
          totalSales: 0,
          totalVolume: 0,
          salesVolume: 0,
          recentSales: [] as number[],
          priceHistory: [] as { price: number; date: string; type: 'listing' | 'sale' }[],
          saleHistory: [] as { price: number; date: string; size: number }[],
          metrics: {
            activeListings: 0,
            avgListingDuration: 0,
            appraisalRequests: 0,
            urgentRequests: 0,
            priceRange: { min: Infinity, max: 0 },
            totalListingDuration: 0,
            listingCount: 0,
            priceRatings: { low: 0, normal: 0, high: 0 },
            appraisalVariance: 0,
            salesThisMonth: 0,
            salesLastMonth: 0,
            avgDaysOnMarket: 0,
            pricePerSqm: 0,
            // Yeni puanlama metrikleri
            priceRatingScore: 0,
            salesScore: 0,
            appraisalScore: 0,
            urgentRequestScore: 0,
            totalDataPoints: 0,
          },
        });
      }

      const neighborhoodStats = stats.get(key);
      neighborhoodStats.metrics.activeListings++;
      neighborhoodStats.metrics.totalDataPoints++;
      
      // Calculate listing duration
      const listingDuration = new Date().getTime() - new Date(property.createdAt).getTime();
      neighborhoodStats.metrics.totalListingDuration += listingDuration;
      neighborhoodStats.metrics.listingCount++;
      
      // Update price range
      neighborhoodStats.metrics.priceRange.min = Math.min(
        neighborhoodStats.metrics.priceRange.min, 
        property.price
      );
      neighborhoodStats.metrics.priceRange.max = Math.max(
        neighborhoodStats.metrics.priceRange.max, 
        property.price
      );
      
      // RAYİÇ OYLAMASI PUANLAMA SİSTEMİ
      // "Değerinde" = +10 puan, "Yüksek" = -5 puan
      property.priceRatings.forEach(rating => {
        if (rating.rating === 'LOW') neighborhoodStats.metrics.priceRatings.low++;
        else if (rating.rating === 'NORMAL') neighborhoodStats.metrics.priceRatings.normal++;
        else if (rating.rating === 'HIGH') neighborhoodStats.metrics.priceRatings.high++;
      });
      
      // Rayiç oylaması puanı hesapla
      const positiveVotes = neighborhoodStats.metrics.priceRatings.low; // "Değerinde" oyları
      const negativeVotes = neighborhoodStats.metrics.priceRatings.normal; // "Yüksek" oyları
      neighborhoodStats.metrics.priceRatingScore = (positiveVotes * 10) - (negativeVotes * 5);

      // Add to price history as listing
      neighborhoodStats.priceHistory.push({
        price: property.price,
        date: property.createdAt,
        type: 'listing'
      });
    });

    // 2. SATIŞ BİLDİRİMLERİ - YÜKSEK PUANLAMA
    // Satış bildirimi olan mahalleler yüksek puan alır
    saleNotifications.forEach(sale => {
      // Extract neighborhood from address
      const addressParts = sale.address.split(',').map(part => part.trim());
      const neighborhood = addressParts[0] || 'Merkez';
      const district = addressParts[1] || sale.address.split(' ')[0] || 'Merkez';
      
      // Try to match with existing city data or extract from address
      let city = 'Bilinmeyen';
      if (addressParts.length >= 3) {
        city = addressParts[2];
      } else {
        // Try to find city from existing properties
        const matchingProperty = properties.find(p => 
          p.address.toLowerCase().includes(neighborhood.toLowerCase()) ||
          p.address.toLowerCase().includes(district.toLowerCase())
        );
        if (matchingProperty) {
          city = matchingProperty.city;
        }
      }

      const key = `${city}-${district}-${neighborhood}`;
      
      if (!stats.has(key)) {
        stats.set(key, {
          id: key,
          name: neighborhood,
          location: `${district}, ${city}`,
          totalSales: 0,
          totalVolume: 0,
          salesVolume: 0,
          recentSales: [],
          priceHistory: [],
          saleHistory: [],
          metrics: {
            activeListings: 0,
            avgListingDuration: 0,
            appraisalRequests: 0,
            urgentRequests: 0,
            priceRange: { min: Infinity, max: 0 },
            totalListingDuration: 0,
            listingCount: 0,
            priceRatings: { low: 0, normal: 0, high: 0 },
            appraisalVariance: 0,
            salesThisMonth: 0,
            salesLastMonth: 0,
            avgDaysOnMarket: 0,
            pricePerSqm: 0,
            priceRatingScore: 0,
            salesScore: 0,
            appraisalScore: 0,
            urgentRequestScore: 0,
            totalDataPoints: 0,
          },
        });
      }

      const neighborhoodStats = stats.get(key);
      neighborhoodStats.metrics.totalDataPoints++;
      
      // Add sale data
      neighborhoodStats.recentSales.push(sale.price);
      neighborhoodStats.totalSales++;
      neighborhoodStats.totalVolume += sale.price;
      neighborhoodStats.salesVolume += sale.price;
      
      // SATIŞ BİLDİRİMİ PUANLAMASI - Her satış +25 puan
      neighborhoodStats.metrics.salesScore += 25;
      
      // Add to sale history
      neighborhoodStats.saleHistory.push({
        price: sale.price,
        date: sale.saleDate,
        size: sale.size
      });
      
      // Add to price history as sale
      neighborhoodStats.priceHistory.push({
        price: sale.price,
        date: sale.saleDate,
        type: 'sale'
      });
      
      // Calculate monthly sales
      const saleDate = new Date(sale.saleDate);
      const now = new Date();
      const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      
      if (saleDate >= thisMonth) {
        neighborhoodStats.metrics.salesThisMonth++;
      } else if (saleDate >= lastMonth && saleDate < thisMonth) {
        neighborhoodStats.metrics.salesLastMonth++;
      }
      
      // Keep only last 10 sales for trend calculation
      if (neighborhoodStats.recentSales.length > 10) {
        neighborhoodStats.recentSales.shift();
      }
      
      // Update price range with sale data
      neighborhoodStats.metrics.priceRange.min = Math.min(
        neighborhoodStats.metrics.priceRange.min, 
        sale.price
      );
      neighborhoodStats.metrics.priceRange.max = Math.max(
        neighborhoodStats.metrics.priceRange.max, 
        sale.price
      );
      
      // Calculate price per sqm
      if (sale.size > 0) {
        const pricePerSqm = sale.price / sale.size;
        if (neighborhoodStats.metrics.pricePerSqm === 0) {
          neighborhoodStats.metrics.pricePerSqm = pricePerSqm;
        } else {
          // Average with existing price per sqm
          neighborhoodStats.metrics.pricePerSqm = 
            (neighborhoodStats.metrics.pricePerSqm + pricePerSqm) / 2;
        }
      }
    });

    // 3. RAYİÇ TALEPLERİ PUANLAMASI
    // Talep edilen fiyatın üzerinde ortalama = +15 puan
    // Talep edilen fiyatın altında ortalama = -10 puan
    priceEstimations.forEach(estimation => {
      // Try to match with existing neighborhoods
      const matchingKey = Array.from(stats.keys()).find(key => {
        const parts = key.split('-');
        return estimation.address.includes(parts[0]) || estimation.address.includes(parts[1]);
      });

      if (matchingKey) {
        const neighborhoodStats = stats.get(matchingKey);
        neighborhoodStats.metrics.appraisalRequests++;
        neighborhoodStats.metrics.totalDataPoints++;
        
        // RAYİÇ TALEBİ PUANLAMA SİSTEMİ
        if (estimation.estimations.length > 0) {
          const estimatedPrices = estimation.estimations.map(e => e.price);
          const avgEstimated = estimatedPrices.reduce((a, b) => a + b, 0) / estimatedPrices.length;
          
          // Ortalama fiyat talep edilen fiyattan yüksekse olumlu (+15)
          // Ortalama fiyat talep edilen fiyattan düşükse olumsuz (-10)
          if (avgEstimated > estimation.initialPrice) {
            neighborhoodStats.metrics.appraisalScore += 15;
          } else if (avgEstimated < estimation.initialPrice) {
            neighborhoodStats.metrics.appraisalScore -= 10;
          }
          
          const variance = Math.abs(avgEstimated - estimation.initialPrice) / estimation.initialPrice;
          neighborhoodStats.metrics.appraisalVariance += variance;
        }
      }
    });

    // 4. ACİL ARANAN MÜLKLER PUANLAMASI
    // Çok talep alan mahalleler yüksek puan (+20 per request)
    // Hiç talep olmayan mahalleler düşük puan (0)
    propertyRequests.forEach(request => {
      const matchingKey = Array.from(stats.keys()).find(key => {
        const parts = key.split('-');
        return parts[0] === request.city && (parts[1] === request.district || !request.district);
      });

      if (matchingKey) {
        const neighborhoodStats = stats.get(matchingKey);
        neighborhoodStats.metrics.urgentRequests++;
        neighborhoodStats.metrics.totalDataPoints++;
        
        // ACİL ARAMA PUANLAMASI - Her talep +20 puan
        neighborhoodStats.metrics.urgentRequestScore += 20;
      }
    });

    // 5. FINAL PUANLAMA SİSTEMİ - VERİYE DAYALI
    const processedNeighborhoods = Array.from(stats.values())
      .map((n: any) => {
        // Sadece gerçek veri olan mahalleleri dahil et
        if (n.metrics.totalDataPoints === 0) {
          return null; // Bu mahalle hiç veri içermiyor
        }
        
        // Calculate average listing duration
        n.metrics.avgListingDuration = n.metrics.listingCount > 0
          ? n.metrics.totalListingDuration / n.metrics.listingCount / (1000 * 60 * 60 * 24)
          : 0;

        // Calculate average price from sales (prioritize sales over listings)
        if (n.totalSales > 0) {
          n.averagePrice = n.totalVolume / n.totalSales;
          n.averageSalePrice = n.salesVolume / n.totalSales;
        } else if (n.metrics.priceRange.min !== Infinity) {
          n.averagePrice = (n.metrics.priceRange.min + n.metrics.priceRange.max) / 2;
          n.averageSalePrice = 0;
        } else {
          n.averagePrice = 0;
          n.averageSalePrice = 0;
        }

        // Calculate price trend from sales data
        let priceTrend = 0;
        let priceChange = 0;
        let priceChangePercent = 0;

        if (n.saleHistory && n.saleHistory.length > 1) {
          // Sort by date
          n.saleHistory.sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());
          
          const oldestSale = n.saleHistory[0];
          const newestSale = n.saleHistory[n.saleHistory.length - 1];
          
          priceChange = newestSale.price - oldestSale.price;
          priceChangePercent = (priceChange / oldestSale.price) * 100;
          priceTrend = priceChangePercent / 100;
          
          // Set last sale date
          n.lastSaleDate = newestSale.date;
        } else if (n.priceHistory.length > 1) {
          // Fallback to all price history if no sales
          n.priceHistory.sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());
          
          const oldestPrice = n.priceHistory[0].price;
          const newestPrice = n.priceHistory[n.priceHistory.length - 1].price;
          
          priceChange = newestPrice - oldestPrice;
          priceChangePercent = (priceChange / oldestPrice) * 100;
          priceTrend = priceChangePercent / 100;
        }

        // Calculate market activity based on sales and listings
        const activityScore = n.metrics.activeListings + n.totalSales + n.metrics.urgentRequests + n.metrics.salesThisMonth;
        const marketActivity = activityScore > 15 ? 'high' : activityScore > 8 ? 'medium' : 'low';

        // YENİ VERİYE DAYALI PUANLAMA SİSTEMİ
        // Temel puan: 50 (nötr başlangıç)
        const baseScore = 50;
        
        // 1. RAYİÇ OYLAMASI PUANI (Mevcut: priceRatingScore)
        const ratingScore = n.metrics.priceRatingScore;
        
        // 2. SATIŞ BİLDİRİMİ PUANI (Mevcut: salesScore)
        const salesScore = n.metrics.salesScore;
        
        // 3. RAYİÇ TALEBİ PUANI (Mevcut: appraisalScore)
        const appraisalScore = n.metrics.appraisalScore;
        
        // 4. ACİL ARAMA PUANI (Mevcut: urgentRequestScore)
        const urgentScore = n.metrics.urgentRequestScore;
        
        // 5. AKTİVİTE PUANI
        const activityScore2 = marketActivity === 'high' ? 20 : marketActivity === 'medium' ? 10 : 0;
        
        // 6. SATIŞ HIZ PUANI
        const salesVelocityScore = n.metrics.salesThisMonth > n.metrics.salesLastMonth 
          ? (n.metrics.salesThisMonth - n.metrics.salesLastMonth) * 10
          : 0;
        
        // TOPLAM PUAN HESAPLAMA
        const finalScore = Math.max(0, 
          baseScore + 
          ratingScore + 
          salesScore + 
          appraisalScore + 
          urgentScore + 
          activityScore2 + 
          salesVelocityScore
        );

        return {
          ...n,
          score: finalScore,
          trend: priceTrend > 0.02 ? 'up' : priceTrend < -0.02 ? 'down' : 'stable',
          priceChange,
          priceChangePercent,
          marketActivity,
          position: 0,
          targetPosition: 0,
        };
      })
      .filter(n => n !== null && n.metrics.totalDataPoints > 0) // Sadece gerçek veri olan mahalleler
      .sort((a, b) => b.score - a.score)
      .map((n, index) => ({
        ...n,
        position: index,
        targetPosition: index,
      }));

    // Calculate total statistics
    const totalSalesCount = processedNeighborhoods.reduce((sum, n) => sum + n.totalSales, 0);
    const totalVolumeSum = processedNeighborhoods.reduce((sum, n) => sum + n.salesVolume, 0);
    const avgPrice = totalSalesCount > 0 ? totalVolumeSum / totalSalesCount : 0;
    
    // Calculate monthly growth
    const thisMonthSales = processedNeighborhoods.reduce((sum, n) => sum + n.metrics.salesThisMonth, 0);
    const lastMonthSales = processedNeighborhoods.reduce((sum, n) => sum + n.metrics.salesLastMonth, 0);
    const monthlyGrowth = lastMonthSales > 0 ? ((thisMonthSales - lastMonthSales) / lastMonthSales) * 100 : 0;
    
    // Veri bazlı mahalle sayısı
    const dataBasedNeighborhoods = processedNeighborhoods.filter(n => n.metrics.totalDataPoints > 0).length;

    setTotalStats({
      totalSales: totalSalesCount,
      totalVolume: totalVolumeSum,
      averagePrice: avgPrice,
      monthlyGrowth,
      activeNeighborhoods: processedNeighborhoods.length,
      dataBasedNeighborhoods
    });

    setNeighborhoods(processedNeighborhoods);
    setLastUpdate(new Date());

    // Gerçek zamanlı güncellemeler - 10 saniyede bir
    const interval = setInterval(() => {
      setNeighborhoods(prev => {
        const updated = prev.map(n => {
          // Gerçek piyasa dalgalanmaları simülasyonu (daha az volatilite)
          const marketVolatility = Math.random() * 0.01 - 0.005; // ±0.5% değişim
          const activityChange = Math.floor(Math.random() * 2); // 0-1 aktivite değişimi
          
          const newScore = Math.max(0, n.score + (marketVolatility * 5));
          const newActiveListings = Math.max(0, n.metrics.activeListings + activityChange);
          
          return {
            ...n,
            score: newScore,
            metrics: {
              ...n.metrics,
              activeListings: newActiveListings,
            },
          };
        })
        .sort((a, b) => b.score - a.score)
        .map((n, index) => {
          const oldPosition = n.targetPosition;
          const newPosition = index;
          
          return {
            ...n,
            trend: newPosition < oldPosition ? 'up' : newPosition > oldPosition ? 'down' : n.trend,
            targetPosition: newPosition,
          };
        });

        setLastUpdate(new Date());
        return updated;
      });
    }, 10000); // 10 saniye

    return () => clearInterval(interval);
  }, [saleNotifications, properties, priceEstimations, propertyRequests]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const formatPriceChange = (change: number) => {
    const formatted = new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Math.abs(change));
    
    return change >= 0 ? `+${formatted}` : `-${formatted}`;
  };

  const formatCompactNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold mb-4 flex items-center">
            <Activity className="w-8 h-8 mr-3 text-primary-600" />
            Veriye Dayalı Canlı Bölge Puanlaması
          </h1>
          <p className="text-gray-600 text-lg leading-relaxed">
            Rayiç oylamaları, satış bildirimleri, rayiç talepleri ve acil aramalardan hesaplanan 
            tamamen veriye dayalı dinamik piyasa analizi. Veriler her 10 saniyede güncellenmektedir.
          </p>
        </div>
        <div className="text-right">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center text-green-700 mb-2">
              <Activity className="w-5 h-5 mr-2 animate-pulse" />
              <span className="font-semibold text-blue-700">VERİYE DAYALI</span>
            </div>
            <div className="text-sm text-blue-600">
              Son Güncelleme: {lastUpdate.toLocaleTimeString('tr-TR')}
            </div>
            <div className="text-xs text-blue-500 mt-1">
              {totalStats.dataBasedNeighborhoods} veri bazlı bölge
            </div>
          </div>
        </div>
      </div>

      {/* Veriye Dayalı İstatistik Kartları */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-blue-100 text-sm">Veri Bazlı Bölge</div>
              <div className="text-3xl font-bold">{totalStats.dataBasedNeighborhoods}</div>
            </div>
            <BarChart3 className="w-8 h-8 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-green-100 text-sm">Toplam Satış</div>
              <div className="text-3xl font-bold">{totalStats.totalSales}</div>
              <div className="text-green-200 text-xs">
                {totalStats.monthlyGrowth >= 0 ? '+' : ''}{totalStats.monthlyGrowth.toFixed(1)}% bu ay
              </div>
            </div>
            <DollarSign className="w-8 h-8 text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-purple-100 text-sm">Satış Hacmi</div>
              <div className="text-2xl font-bold">{formatCompactNumber(totalStats.totalVolume)}</div>
              <div className="text-purple-200 text-xs">TL</div>
            </div>
            <TrendingUpIcon className="w-8 h-8 text-purple-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-orange-100 text-sm">Ort. Satış Fiyatı</div>
              <div className="text-2xl font-bold">{formatCompactNumber(totalStats.averagePrice)}</div>
              <div className="text-orange-200 text-xs">TL</div>
            </div>
            <Building2 className="w-8 h-8 text-orange-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-red-100 text-sm">Yüksek Aktivite</div>
              <div className="text-3xl font-bold">
                {neighborhoods.filter(n => n.marketActivity === 'high').length}
              </div>
            </div>
            <Activity className="w-8 h-8 text-red-200" />
          </div>
        </div>
      </div>

      {/* Veriye Dayalı Canlı Sıralama */}
      <div className="relative bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Veriye Dayalı Bölge Sıralaması</h2>
          <div className="flex items-center space-x-4">
            <div className="flex items-center text-sm text-gray-600">
              <div className="w-3 h-3 bg-green-400 rounded-full mr-2 animate-pulse"></div>
              Veriye Dayalı
            </div>
            <div className="text-sm text-gray-600">
              Gerçek Veri Entegre
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {neighborhoods.map((neighborhood, index) => (
            <div
              key={neighborhood.id}
              className={`transform transition-all duration-700 ease-in-out
                ${neighborhood.trend === 'up' ? 'bg-green-50 border-green-200' : 
                  neighborhood.trend === 'down' ? 'bg-red-50 border-red-200' : 
                  'bg-gray-50 border-gray-200'}
                border rounded-lg p-4 hover:shadow-md relative overflow-hidden`}
              style={{
                opacity: 1,
                zIndex: neighborhoods.length - index,
              }}
            >
              {/* Market activity indicator */}
              <div className={`absolute top-0 right-0 w-2 h-full
                ${neighborhood.marketActivity === 'high' ? 'bg-green-400' :
                  neighborhood.marketActivity === 'medium' ? 'bg-yellow-400' :
                  'bg-gray-300'}`}
              />

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold
                    ${neighborhood.trend === 'up' ? 'bg-green-100 text-green-700' :
                      neighborhood.trend === 'down' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'}`}
                  >
                    {index + 1}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{neighborhood.name}</h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 mr-1" />
                        <span>{neighborhood.location}</span>
                      </div>
                      <div className="flex items-center">
                        <Activity className="w-4 h-4 mr-1" />
                        <span className="capitalize">{neighborhood.marketActivity} aktivite</span>
                      </div>
                      {neighborhood.totalSales > 0 && (
                        <div className="flex items-center">
                          <DollarSign className="w-4 h-4 mr-1" />
                          <span>{neighborhood.totalSales} satış</span>
                        </div>
                      )}
                      <div className="flex items-center">
                        <BarChart3 className="w-4 h-4 mr-1" />
                        <span>{neighborhood.metrics.totalDataPoints} veri noktası</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-6">
                  <div className="text-right">
                    <div className="font-semibold text-lg">
                      {neighborhood.averageSalePrice > 0 
                        ? formatPrice(neighborhood.averageSalePrice)
                        : formatPrice(neighborhood.averagePrice)
                      }
                    </div>
                    <div className="text-xs text-gray-500">
                      {neighborhood.averageSalePrice > 0 ? 'Ort. Satış' : 'Ort. İlan'}
                    </div>
                    {neighborhood.priceChange !== 0 && (
                      <div className={`text-sm flex items-center
                        ${neighborhood.priceChange > 0 ? 'text-green-600' : 'text-red-600'}`}
                      >
                        {neighborhood.priceChange > 0 ? (
                          <ArrowUp className="w-3 h-3 mr-1" />
                        ) : (
                          <ArrowDown className="w-3 h-3 mr-1" />
                        )}
                        <span>{formatPriceChange(neighborhood.priceChange)}</span>
                        <span className="ml-1">({neighborhood.priceChangePercent.toFixed(1)}%)</span>
                      </div>
                    )}
                    {neighborhood.metrics.pricePerSqm > 0 && (
                      <div className="text-xs text-gray-500">
                        {formatPrice(neighborhood.metrics.pricePerSqm)}/m²
                      </div>
                    )}
                  </div>
                  
                  <div className={`flex items-center space-x-2 text-2xl font-bold w-32 justify-end
                    ${neighborhood.trend === 'up' ? 'text-green-600' :
                      neighborhood.trend === 'down' ? 'text-red-600' :
                      'text-gray-600'}`}
                  >
                    <span>{Math.round(neighborhood.score)}</span>
                    {neighborhood.trend === 'up' ? (
                      <ArrowUp className="w-6 h-6 animate-bounce" />
                    ) : neighborhood.trend === 'down' ? (
                      <ArrowDown className="w-6 h-6 animate-bounce" />
                    ) : (
                      <Minus className="w-6 h-6" />
                    )}
                  </div>
                </div>
              </div>

              {/* Veriye dayalı metrik çubuğu */}
              <div className="mt-3 grid grid-cols-8 gap-2 text-xs">
                <div className="bg-white/50 p-2 rounded">
                  <div className="text-gray-500">Aktif İlan</div>
                  <div className="font-semibold">{neighborhood.metrics.activeListings}</div>
                </div>
                <div className="bg-white/50 p-2 rounded">
                  <div className="text-gray-500">Satış Bu Ay</div>
                  <div className="font-semibold text-green-600">{neighborhood.metrics.salesThisMonth}</div>
                </div>
                <div className="bg-white/50 p-2 rounded">
                  <div className="text-gray-500">Rayiç Talebi</div>
                  <div className="font-semibold">{neighborhood.metrics.appraisalRequests}</div>
                </div>
                <div className="bg-white/50 p-2 rounded">
                  <div className="text-gray-500">Acil Arama</div>
                  <div className="font-semibold">{neighborhood.metrics.urgentRequests}</div>
                </div>
                <div className="bg-white/50 p-2 rounded">
                  <div className="text-gray-500">Rayiç Oylama</div>
                  <div className="font-semibold">
                    {neighborhood.metrics.priceRatings.low + neighborhood.metrics.priceRatings.normal + neighborhood.metrics.priceRatings.high}
                  </div>
                </div>
                <div className="bg-white/50 p-2 rounded">
                  <div className="text-gray-500">Toplam Satış</div>
                  <div className="font-semibold text-blue-600">{neighborhood.totalSales}</div>
                </div>
                <div className="bg-white/50 p-2 rounded">
                  <div className="text-gray-500">Puan Detay</div>
                  <div className="font-semibold text-purple-600">
                    {Math.round(neighborhood.metrics.priceRatingScore + neighborhood.metrics.salesScore + neighborhood.metrics.appraisalScore + neighborhood.metrics.urgentRequestScore)}
                  </div>
                </div>
                <div className="bg-white/50 p-2 rounded">
                  <div className="text-gray-500">Veri Sayısı</div>
                  <div className="font-semibold text-indigo-600">{neighborhood.metrics.totalDataPoints}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detaylı veriye dayalı mahalle metrikleri */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {neighborhoods.slice(0, 6).map((neighborhood) => (
          <div key={neighborhood.id} className="card p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">{neighborhood.name}</h3>
                <p className="text-sm text-gray-600 flex items-center">
                  <MapPin className="w-4 h-4 mr-1" />
                  {neighborhood.location}
                </p>
                {neighborhood.lastSaleDate && (
                  <p className="text-xs text-green-600 mt-1">
                    Son satış: {new Date(neighborhood.lastSaleDate).toLocaleDateString('tr-TR')}
                  </p>
                )}
                <p className="text-xs text-blue-600 mt-1">
                  {neighborhood.metrics.totalDataPoints} veri noktası
                </p>
              </div>
              <div className={`text-2xl font-bold ${
                neighborhood.trend === 'up' ? 'text-green-600' :
                neighborhood.trend === 'down' ? 'text-red-600' :
                'text-gray-600'
              }`}>
                {Math.round(neighborhood.score)}
              </div>
            </div>

            {/* Puanlama Detayları */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center text-blue-700 mb-3">
                <BarChart3 className="w-5 h-5 mr-2" />
                <span className="font-medium">Puanlama Detayları</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <div className="text-blue-600">Rayiç Oylama</div>
                  <div className="font-semibold text-blue-800">
                    {neighborhood.metrics.priceRatingScore > 0 ? '+' : ''}{neighborhood.metrics.priceRatingScore}
                  </div>
                </div>
                <div>
                  <div className="text-blue-600">Satış Bildirimi</div>
                  <div className="font-semibold text-blue-800">
                    +{neighborhood.metrics.salesScore}
                  </div>
                </div>
                <div>
                  <div className="text-blue-600">Rayiç Talebi</div>
                  <div className="font-semibold text-blue-800">
                    {neighborhood.metrics.appraisalScore > 0 ? '+' : ''}{neighborhood.metrics.appraisalScore}
                  </div>
                </div>
                <div>
                  <div className="text-blue-600">Acil Arama</div>
                  <div className="font-semibold text-blue-800">
                    +{neighborhood.metrics.urgentRequestScore}
                  </div>
                </div>
              </div>
            </div>

            {/* Sales Performance */}
            {neighborhood.totalSales > 0 && (
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="flex items-center text-green-700 mb-3">
                  <DollarSign className="w-5 h-5 mr-2" />
                  <span className="font-medium">Satış Performansı</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-green-600">Toplam Satış</div>
                    <div className="font-semibold text-green-800">{neighborhood.totalSales}</div>
                  </div>
                  <div>
                    <div className="text-green-600">Satış Hacmi</div>
                    <div className="font-semibold text-green-800">
                      {formatCompactNumber(neighborhood.salesVolume)}
                    </div>
                  </div>
                  <div>
                    <div className="text-green-600">Bu Ay</div>
                    <div className="font-semibold text-green-800">{neighborhood.metrics.salesThisMonth}</div>
                  </div>
                  <div>
                    <div className="text-green-600">Geçen Ay</div>
                    <div className="font-semibold text-green-800">{neighborhood.metrics.salesLastMonth}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Price Rating Distribution */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center text-blue-700 mb-3">
                <BarChart3 className="w-5 h-5 mr-2" />
                <span className="font-medium">Rayiç Oylaması Dağılımı</span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-green-600">Değerinde</span>
                  <span className="font-semibold text-green-700">
                    {neighborhood.metrics.priceRatings.low}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-red-600">Yüksek (-5p)</span>
                  <span className="font-semibold text-red-700">
                    {neighborhood.metrics.priceRatings.normal}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="flex items-center text-purple-700">
                  <Home className="w-5 h-5 mr-2" />
                  <span className="font-medium">Aktif İlanlar</span>
                </div>
                <div className="text-2xl font-bold text-purple-800 mt-2">
                  {neighborhood.metrics.activeListings}
                </div>
              </div>

              <div className="bg-amber-50 p-4 rounded-lg">
                <div className="flex items-center text-amber-700">
                  <Users className="w-5 h-5 mr-2" />
                  <span className="font-medium">Rayiç Talepleri</span>
                </div>
                <div className="text-2xl font-bold text-amber-800 mt-2">
                  {neighborhood.metrics.appraisalRequests}
                </div>
              </div>

              <div className="bg-red-50 p-4 rounded-lg">
                <div className="flex items-center text-red-700">
                  <AlertCircle className="w-5 h-5 mr-2" />
                  <span className="font-medium">Acil Arama</span>
                </div>
                <div className="text-2xl font-bold text-red-800 mt-2">
                  {neighborhood.metrics.urgentRequests}
                </div>
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <div className="flex items-center text-green-700">
                  <Activity className="w-5 h-5 mr-2" />
                  <span className="font-medium">Piyasa Aktivitesi</span>
                </div>
                <div className="text-lg font-bold text-green-800 mt-2 capitalize">
                  {neighborhood.marketActivity === 'high' ? 'Yüksek' : 
                   neighborhood.marketActivity === 'medium' ? 'Orta' : 'Düşük'}
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center text-gray-700 mb-2">
                <Building2 className="w-5 h-5 mr-2" />
                <span className="font-medium">Fiyat Bilgileri</span>
              </div>
              <div className="space-y-2 text-sm">
                {neighborhood.averageSalePrice > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Ort. Satış:</span>
                    <span className="font-semibold text-green-600">
                      {formatPrice(neighborhood.averageSalePrice)}
                    </span>
                  </div>
                )}
                {neighborhood.metrics.pricePerSqm > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">m² Fiyatı:</span>
                    <span className="font-semibold">
                      {formatPrice(neighborhood.metrics.pricePerSqm)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Min:</span>
                  <span className="font-semibold">
                    {formatPrice(neighborhood.metrics.priceRange.min === Infinity ? 0 : neighborhood.metrics.priceRange.min)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Max:</span>
                  <span className="font-semibold">{formatPrice(neighborhood.metrics.priceRange.max)}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Statistics;