import { createContext, useState, useEffect, ReactNode } from 'react';
import { mockProperties } from '../data/mockProperties';
import { mockRequests } from '../data/mockRequests';
import { mockEstimations } from '../data/mockEstimations';
import { mockNotifications } from '../data/mockNotifications';

export type PropertyType = 'KONUT' | 'ARSA' | 'TARLA' | 'IS_YERI';
export type SaleType = 'NORMAL' | 'TAKAS' | 'PAYLI' | 'ACIK_ARTIRMA';
export type PriceRating = 'LOW' | 'NORMAL' | 'HIGH';
export type ResidentialType = 
  'DAIRE' | 'DUBLEKS' | 'TRIPLEX' | 'MUSTAKIL_EV' | 'VILLA' | 'RESIDENCE' | 
  'LOFT' | 'STUDYO' | 'CATI_DUBLEKSI' | 'BAHCE_DUBLEKSI' | 'KOSK' | 
  'YALI' | 'DAG_EVI' | 'TINY_HOUSE';

export type ZoningStatus = 
  'KONUT' | 'TICARET' | 'SANAYI' | 'TARIM' | 'TURIZM' | 'EGITIM' | 
  'SAGLIK' | 'SOSYAL_TESIS' | 'PARK' | 'REKREASYON' | 'SPOR_ALANI' | 
  'DEPOLAMA' | 'AKARYAKIT' | 'RESMI_KURUM' | 'ASKERI_ALAN';

export type TitleDeedStatus = 
  'HISSELI' | 'MUSTAKIL' | 'KAT_IRTIFAKI' | 'KAT_MULKIYETI' | 
  'IFRAZLI' | 'TEVHIDLI' | 'SUYULU' | 'IPOTEKLI';

export type CommissionType = 
  | '10' | '20' | '30' | '40' | '50' | '60' | '70' | '80' | '90' | '100'
  | 'NO_COMMISSION'
  | 'BUYER_ONLY'
  | 'SELLER_ONLY'
  | 'EQUAL_SPLIT'
  | 'COMMISSION_FREE'
  | 'OFFICE_PROPERTY_5'
  | 'OFFICE_PROPERTY_10'
  | 'OFFICE_PROPERTY_15'
  | 'OFFICE_PROPERTY_20'
  | 'OFFICE_PROPERTY_25'
  | 'OFFICE_PROPERTY_30'
  | 'OFFICE_PROPERTY_35';

export interface ShareParticipant {
  userId: string;
  shares: number;
  joinedAt: string;
}

export interface SharedSaleDetails {
  totalShares: number;
  pricePerShare: number;
  soldShares: number;
  participants: ShareParticipant[];
}

export interface SharedSaleOffer {
  id: string;
  propertyId: string;
  buyerId: string;
  propertyOwnerId: string;
  shares: number;
  totalAmount: number;
  pricePerShare: number;
  message?: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED';
  createdAt: string;
  updatedAt: string;
}

export interface ExchangeOffer {
  id: string;
  fromUserId: string;
  toUserId: string;
  targetPropertyId: string;
  offeredProperty: {
    propertyType: PropertyType;
    residentialType?: ResidentialType;
    address: {
      city: string;
      district: string;
      neighborhood: string;
    };
    size: number;
    price: number;
    description: string;
    images?: string[];
    // Property specific fields
    roomCount?: string;
    buildingAge?: number;
    blockNumber?: number;
    parcelNumber?: number;
    zoningStatus?: ZoningStatus;
    titleDeedStatus?: TitleDeedStatus;
    far?: number;
    height?: string;
  };
  exchangeType: 'TASINMAZ_NAKIT' | 'TASINMAZ_ALTIN' | 'TASINMAZ_ARAC' | 'TASINMAZ_SADECE';
  additionalPayment?: number;
  message?: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  createdAt: string;
  updatedAt: string;
}

export interface AuctionBid {
  id: string;
  propertyId: string;
  bidderId: string;
  bidAmount: number;
  bidOrder: number;
  message?: string;
  createdAt: string;
  status: 'ACTIVE' | 'OUTBID' | 'WINNING';
}

export interface Property {
  id: string;
  listingNumber: number;
  title: string;
  description: string;
  price: number;
  propertyType: PropertyType;
  residentialType?: ResidentialType;
  buildingAge?: number;
  roomCount?: string;
  zoningStatus?: ZoningStatus;
  blockNumber?: number;
  parcelNumber?: number;
  titleDeedStatus?: TitleDeedStatus;
  far?: number;
  height?: string;
  saleType: SaleType;
  images: string[];
  address: string;
  city: string;
  district: string;
  neighborhood: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  size: number;
  agentId: string;
  createdAt: string;
  updatedAt: string;
  commission: {
    type: CommissionType;
    fee?: number;
  };
  exchangeRequirements?: {
    propertyTypes: PropertyType[];
    cashPercentage: number;
    exchangePercentage: number;
  };
  sharedSaleDetails?: SharedSaleDetails;
  auctionDetails?: {
    startDate: string;
    endDate: string;
    startingBid: number;
    currentBid?: number;
    minBidIncrement: number;
  };
  status: 'ACTIVE' | 'PENDING' | 'SOLD';
  priceRatings: {
    userId: string;
    rating: PriceRating;
    createdAt: string;
  }[];
  averageRating?: PriceRating;
}

export interface PropertyRequest {
  id: string;
  agentId: string;
  propertyType: PropertyType;
  minPrice?: number;
  maxPrice?: number;
  city: string;
  district?: string;
  size?: {
    min?: number;
    max?: number;
  };
  rooms?: {
    min?: number;
    max?: number;
  };
  description: string;
  createdAt: string;
}

export interface PriceEstimation {
  id: string;
  agentId: string;
  propertyType: PropertyType;
  address: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  initialPrice: number;
  propertyDetails?: {
    size?: number;
    // Konut için
    residentialType?: ResidentialType;
    roomCount?: string;
    buildingAge?: number;
    titleDeedStatus?: TitleDeedStatus;
    // Arsa için
    blockNumber?: number;
    parcelNumber?: number;
    zoningStatus?: ZoningStatus;
    far?: number;
    height?: string;
    // Tarla için
    soilType?: string;
    waterAccess?: string;
    // İş yeri için
    commercialType?: string;
    usageStatus?: string;
    floorNumber?: number;
    totalFloors?: number;
    licenseStatus?: string;
    // Ortak alanlar
    description?: string;
    propertyListingUrl?: string;
  };
  estimations?: {
    agentId: string;
    price: number;
    comment?: string;
    createdAt: string;
  }[];
  responses?: {
    id: string;
    agentId: string;
    price: number;
    comment?: string;
    createdAt: string;
  }[];
  createdAt: string;
  status: 'OPEN' | 'CLOSED';
}

export interface SaleNotification {
  id: string;
  agentId: string;
  propertyType: PropertyType;
  address: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  price: number;
  size: number;
  rooms?: number;
  description?: string;
  saleDate: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  type: 'SHARE_JOINED' | 'AUCTION_BID' | 'PROPERTY_SOLD' | 'EXCHANGE_OFFER_RECEIVED' | 'EXCHANGE_OFFER_ACCEPTED' | 'EXCHANGE_OFFER_REJECTED' | 'AUCTION_BID_RECEIVED' | 'AUCTION_BID_OUTBID' | 'SHARED_SALE_OFFER_RECEIVED' | 'SHARED_SALE_COMPLETED';
  propertyId?: string;
  exchangeOfferId?: string;
  auctionBidId?: string;
  sharedSaleOfferId?: string;
  userId: string;
  message: string;
  createdAt: string;
  read: boolean;
}

interface PropertyContextType {
  properties: Property[];
  propertyRequests: PropertyRequest[];
  priceEstimations: PriceEstimation[];
  saleNotifications: SaleNotification[];
  notifications: Notification[];
  exchangeOffers: ExchangeOffer[];
  auctionBids: AuctionBid[];
  sharedSaleOffers: SharedSaleOffer[];
  loading: boolean;
  getPropertyById: (id: string) => Property | undefined;
  createProperty: (property: Omit<Property, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'priceRatings'>) => Promise<Property>;
  updateProperty: (id: string, property: Partial<Property>) => Promise<Property>;
  deleteProperty: (id: string) => Promise<void>;
  createPropertyRequest: (request: Omit<PropertyRequest, 'id' | 'createdAt'>) => Promise<PropertyRequest>;
  createPriceEstimation: (estimation: Omit<PriceEstimation, 'id' | 'estimations' | 'createdAt' | 'status'>) => Promise<PriceEstimation>;
  addEstimationResponse: (estimationId: string, price: number, comment?: string) => Promise<void>;
  createSaleNotification: (notification: Omit<SaleNotification, 'id' | 'createdAt'>) => Promise<SaleNotification>;
  filterProperties: (filters: Partial<{
    propertyType: PropertyType;
    saleType: SaleType;
    minPrice: number;
    maxPrice: number;
    city: string;
    district: string;
  }>) => Property[];
  ratePropertyPrice: (propertyId: string, rating: PriceRating) => Promise<void>;
  getAreaPriceAnalysis: (city: string, district: string, propertyType: PropertyType) => {
    averagePrice: number;
    priceRange: { min: number; max: number };
    ratingDistribution: { low: number; normal: number; high: number };
  };
  joinSharedSale: (propertyId: string, shares: number) => Promise<void>;
  getNotifications: () => Notification[];
  markNotificationAsRead: (notificationId: string) => Promise<void>;
  createExchangeOffer: (offer: Omit<ExchangeOffer, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => Promise<ExchangeOffer>;
  getExchangeOffersForUser: (userId: string) => ExchangeOffer[];
  updateExchangeOfferStatus: (offerId: string, status: 'ACCEPTED' | 'REJECTED') => Promise<void>;
  createAuctionBid: (bid: Omit<AuctionBid, 'id' | 'createdAt' | 'bidOrder' | 'status'>) => Promise<AuctionBid>;
  getAuctionBidsForProperty: (propertyId: string) => AuctionBid[];
  getAuctionBidsForUser: (userId: string) => AuctionBid[];
  createSharedSaleOffer: (offer: Omit<SharedSaleOffer, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => Promise<SharedSaleOffer>;
  getSharedSaleOffersForUser: (userId: string) => SharedSaleOffer[];
  updateSharedSaleOfferStatus: (offerId: string, status: 'ACCEPTED' | 'REJECTED') => Promise<void>;
}

export const PropertyContext = createContext<PropertyContextType | undefined>(undefined);

interface PropertyProviderProps {
  children: ReactNode;
}

export const PropertyProvider = ({ children }: PropertyProviderProps) => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [propertyRequests, setPropertyRequests] = useState<PropertyRequest[]>([]);
  const [priceEstimations, setPriceEstimations] = useState<PriceEstimation[]>([]);
  const [saleNotifications, setSaleNotifications] = useState<SaleNotification[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [exchangeOffers, setExchangeOffers] = useState<ExchangeOffer[]>([]);
  const [auctionBids, setAuctionBids] = useState<AuctionBid[]>([]);
  const [sharedSaleOffers, setSharedSaleOffers] = useState<SharedSaleOffer[]>([]);
  const [loading, setLoading] = useState(true);

  // İlan numarası sayacı - localStorage'dan al veya 1'den başlat
  const getNextListingNumber = () => {
    const currentNumber = parseInt(localStorage.getItem('lastListingNumber') || '0');
    const nextNumber = currentNumber + 1;
    localStorage.setItem('lastListingNumber', nextNumber.toString());
    return nextNumber;
  };

  useEffect(() => {
    // Load data from localStorage or use mock data for demo
    const savedProperties = localStorage.getItem('properties');
    const savedRequests = localStorage.getItem('propertyRequests');
    const savedEstimations = localStorage.getItem('priceEstimations');
    const savedNotifications = localStorage.getItem('saleNotifications');
    const savedExchangeOffers = localStorage.getItem('exchangeOffers');
    const savedAuctionBids = localStorage.getItem('auctionBids');
    const savedSharedSaleOffers = localStorage.getItem('sharedSaleOffers');
    
    // Önce localStorage'dan yükle, yoksa demo verileri kullan
    setProperties(savedProperties ? JSON.parse(savedProperties) : mockProperties);
    
    setPropertyRequests(savedRequests ? JSON.parse(savedRequests) : mockRequests);
    setPriceEstimations(savedEstimations ? JSON.parse(savedEstimations) : mockEstimations);
    setSaleNotifications(savedNotifications ? JSON.parse(savedNotifications) : mockNotifications);
    setExchangeOffers(savedExchangeOffers ? JSON.parse(savedExchangeOffers) : []);
    setAuctionBids(savedAuctionBids ? JSON.parse(savedAuctionBids) : []);
    
    // Test shared sale offer için örnek veri ekle
    const testSharedSaleOffers = savedSharedSaleOffers ? JSON.parse(savedSharedSaleOffers) : [];
    
    setSharedSaleOffers(testSharedSaleOffers);
    
    setLoading(false);
  }, []);

  // Verileri localStorage'a kaydetme fonksiyonu
  const saveToLocalStorage = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  // Properties değiştiğinde localStorage'a kaydet
  useEffect(() => {
    if (!loading) {
      saveToLocalStorage('properties', properties);
    }
  }, [properties, loading]);

  // Property requests değiştiğinde localStorage'a kaydet
  useEffect(() => {
    if (!loading) {
      saveToLocalStorage('propertyRequests', propertyRequests);
    }
  }, [propertyRequests, loading]);

  // Price estimations değiştiğinde localStorage'a kaydet
  useEffect(() => {
    if (!loading) {
      saveToLocalStorage('priceEstimations', priceEstimations);
    }
  }, [priceEstimations, loading]);

  // Sale notifications değiştiğinde localStorage'a kaydet
  useEffect(() => {
    if (!loading) {
      saveToLocalStorage('saleNotifications', saleNotifications);
    }
  }, [saleNotifications, loading]);

  // Exchange offers değiştiğinde localStorage'a kaydet
  useEffect(() => {
    if (!loading) {
      saveToLocalStorage('exchangeOffers', exchangeOffers);
    }
  }, [exchangeOffers, loading]);

  // Auction bids değiştiğinde localStorage'a kaydet
  useEffect(() => {
    if (!loading) {
      saveToLocalStorage('auctionBids', auctionBids);
    }
  }, [auctionBids, loading]);

  // Shared sale offers değiştiğinde localStorage'a kaydet
  useEffect(() => {
    if (!loading) {
      saveToLocalStorage('sharedSaleOffers', sharedSaleOffers);
    }
  }, [sharedSaleOffers, loading]);

  // Demo veri yükleme fonksiyonu (sadece admin için)
  const loadDemoData = () => {
    const enhancedProperties = mockProperties.map((property, index) => ({
      ...property,
      listingNumber: index + 1,
      priceRatings: [],
      averageRating: undefined
    }));
    
    localStorage.setItem('lastListingNumber', enhancedProperties.length.toString());
    localStorage.setItem('properties', JSON.stringify(enhancedProperties));
    localStorage.setItem('propertyRequests', JSON.stringify(mockRequests));
    localStorage.setItem('priceEstimations', JSON.stringify(mockEstimations));
    localStorage.setItem('saleNotifications', JSON.stringify(mockNotifications));
    localStorage.setItem('exchangeOffers', JSON.stringify([]));
    localStorage.setItem('auctionBids', JSON.stringify([]));
    localStorage.setItem('sharedSaleOffers', JSON.stringify([]));
    
    setProperties(enhancedProperties);
    setPropertyRequests(mockRequests);
    setPriceEstimations(mockEstimations);
    setSaleNotifications(mockNotifications);
    setExchangeOffers([]);
    
    // Sample auction bid
    const sampleBid: AuctionBid = {
      id: 'bid-1',
      propertyId: '4', // The auction property
      bidderId: '2', // Ayşe Demir
      bidAmount: 3950000,
      bidOrder: 1,
      message: 'Bu lokasyon için çok uygun bir fiyat. Hemen karar verebilirim.',
      createdAt: new Date().toISOString(),
      status: 'WINNING'
    };
    setAuctionBids([sampleBid]);
    
    // Sample shared sale offers
    const sampleSharedSaleOffers: SharedSaleOffer[] = [
      {
        id: 'shared-offer-1',
        propertyId: '5', // The shared sale property (Karşıyaka Plaza)
        buyerId: '3', // Mehmet Kaya
        propertyOwnerId: '2', // Ayşe Demir (property owner)
        shares: 2,
        totalAmount: 3000000, // 2 shares × 1,500,000 per share
        pricePerShare: 1500000,
        message: 'Bu plaza için 2 pay satın almak istiyorum. Lokasyon çok iyi ve yatırım potansiyeli yüksek.',
        status: 'PENDING',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
        updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'shared-offer-2',
        propertyId: '5', // Same property
        buyerId: '4', // Another user
        propertyOwnerId: '2', // Same property owner
        shares: 1,
        totalAmount: 1500000, // 1 share × 1,500,000 per share
        pricePerShare: 1500000,
        message: 'Tek pay almak istiyorum. Ödeme hazır.',
        status: 'COMPLETED',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
        updatedAt: new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString(), // 23 hours ago
      },
      {
        id: 'shared-offer-3',
        propertyId: '5', // Same property
        buyerId: '5', // Another user
        propertyOwnerId: '2', // Same property owner
        shares: 3,
        totalAmount: 4500000, // 3 shares × 1,500,000 per share
        pricePerShare: 1500000,
        message: 'Büyük bir yatırım yapmak istiyorum. 3 pay için teklifim.',
        status: 'REJECTED',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
      }
    ];
    setSharedSaleOffers(sampleSharedSaleOffers);
    
    // localStorage'a da kaydet
    localStorage.setItem('auctionBids', JSON.stringify([sampleBid]));
    localStorage.setItem('sharedSaleOffers', JSON.stringify(sampleSharedSaleOffers));
    
    setLoading(false);
  };

  const getPropertyById = (id: string) => {
    return properties.find(property => property.id === id);
  };

  const createProperty = async (propertyData: Omit<Property, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'priceRatings'>) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newProperty: Property = {
      ...propertyData,
      id: `property-${properties.length + 1}`,
      listingNumber: getNextListingNumber(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'ACTIVE',
      priceRatings: [],
      averageRating: undefined
    };
    
    setProperties(prev => [...prev, newProperty]);
    return newProperty;
  };

  const updateProperty = async (id: string, propertyData: Partial<Property>) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const updatedProperties = properties.map(property => 
      property.id === id 
        ? { ...property, ...propertyData, updatedAt: new Date().toISOString() } 
        : property
    );
    
    setProperties(updatedProperties);
    localStorage.setItem('properties', JSON.stringify(updatedProperties));
    return updatedProperties.find(p => p.id === id)!;
  };

  const deleteProperty = async (id: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    const filteredProperties = properties.filter(property => property.id !== id);
    setProperties(filteredProperties);
    localStorage.setItem('properties', JSON.stringify(filteredProperties));
  };

  const createPropertyRequest = async (requestData: Omit<PropertyRequest, 'id' | 'createdAt'>) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newRequest: PropertyRequest = {
      ...requestData,
      id: `request-${propertyRequests.length + 1}`,
      createdAt: new Date().toISOString(),
    };
    
    setPropertyRequests(prev => [...prev, newRequest]);
    return newRequest;
  };

  const createPriceEstimation = async (estimationData: Omit<PriceEstimation, 'id' | 'estimations' | 'createdAt' | 'status'>) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newEstimation: PriceEstimation = {
      ...estimationData,
      id: `estimation-${priceEstimations.length + 1}`,
      estimations: [],
      createdAt: new Date().toISOString(),
      status: 'OPEN',
    };
    
    setPriceEstimations(prev => [...prev, newEstimation]);
    return newEstimation;
  };

  const addEstimationResponse = async (estimationId: string, price: number, comment?: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setPriceEstimations(prev => prev.map(estimation => {
      if (estimation.id === estimationId) {
        return {
          ...estimation,
          estimations: [
            ...estimation.estimations,
            {
              agentId: '1',
              price,
              comment,
              createdAt: new Date().toISOString(),
            }
          ]
        };
      }
      return estimation;
    }));
  };

  const createSaleNotification = async (notificationData: Omit<SaleNotification, 'id' | 'createdAt'>) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newNotification: SaleNotification = {
      ...notificationData,
      id: `notification-${saleNotifications.length + 1}`,
      createdAt: new Date().toISOString(),
    };
    
    setSaleNotifications(prev => [...prev, newNotification]);
    return newNotification;
  };

  const filterProperties = (filters: Partial<{
    propertyType: PropertyType;
    saleType: SaleType;
    minPrice: number;
    maxPrice: number;
    city: string;
    district: string;
  }>) => {
    return properties.filter(property => {
      let match = true;
      
      if (filters.propertyType && property.propertyType !== filters.propertyType) {
        match = false;
      }
      
      if (filters.saleType && property.saleType !== filters.saleType) {
        match = false;
      }
      
      if (filters.minPrice && property.price < filters.minPrice) {
        match = false;
      }
      
      if (filters.maxPrice && property.price > filters.maxPrice) {
        match = false;
      }
      
      if (filters.city && property.city !== filters.city) {
        match = false;
      }
      
      if (filters.district && property.district !== filters.district) {
        match = false;
      }
      
      return match;
    });
  };

  const ratePropertyPrice = async (propertyId: string, rating: PriceRating) => {
    const userId = '1';
    
    setProperties(prev => prev.map(property => {
      if (property.id === propertyId) {
        const newRatings = [
          ...property.priceRatings.filter(r => r.userId !== userId),
          { userId, rating, createdAt: new Date().toISOString() }
        ];
        
        const ratingCounts = {
          LOW: newRatings.filter(r => r.rating === 'LOW').length,
          NORMAL: newRatings.filter(r => r.rating === 'NORMAL').length,
          HIGH: newRatings.filter(r => r.rating === 'HIGH').length,
        };
        
        const maxRating = Math.max(ratingCounts.LOW, ratingCounts.NORMAL, ratingCounts.HIGH);
        let averageRating: PriceRating | undefined;
        
        if (maxRating > 0) {
          if (ratingCounts.LOW === maxRating) averageRating = 'LOW';
          else if (ratingCounts.NORMAL === maxRating) averageRating = 'NORMAL';
          else averageRating = 'HIGH';
        }

        return {
          ...property,
          priceRatings: newRatings,
          averageRating
        };
      }
      return property;
    }));
  };

  const getAreaPriceAnalysis = (city: string, district: string, propertyType: PropertyType) => {
    const areaProperties = properties.filter(p => 
      p.city === city && 
      p.district === district && 
      p.propertyType === propertyType
    );

    const prices = areaProperties.map(p => p.price);
    const averagePrice = prices.length > 0 
      ? prices.reduce((a, b) => a + b, 0) / prices.length 
      : 0;

    const priceRange = {
      min: Math.min(...prices, Number.MAX_SAFE_INTEGER),
      max: Math.max(...prices, 0)
    };

    const ratingDistribution = {
      low: areaProperties.filter(p => p.averageRating === 'LOW').length,
      normal: areaProperties.filter(p => p.averageRating === 'NORMAL').length,
      high: areaProperties.filter(p => p.averageRating === 'HIGH').length,
    };

    return {
      averagePrice,
      priceRange,
      ratingDistribution
    };
  };

  const joinSharedSale = async (propertyId: string, shares: number) => {
    const userId = '1';
    const property = properties.find(p => p.id === propertyId);
    
    if (!property || !property.sharedSaleDetails) {
      throw new Error('Property not found or not a shared sale');
    }

    if (property.sharedSaleDetails.soldShares + shares > property.sharedSaleDetails.totalShares) {
      throw new Error('Not enough shares available');
    }

    const participant: ShareParticipant = {
      userId,
      shares,
      joinedAt: new Date().toISOString(),
    };

    const updatedProperty = {
      ...property,
      sharedSaleDetails: {
        ...property.sharedSaleDetails,
        soldShares: property.sharedSaleDetails.soldShares + shares,
        participants: [...property.sharedSaleDetails.participants, participant],
      },
    };

    // Create shared sale offer
    const sharedSaleOffer: SharedSaleOffer = {
      id: `shared-offer-${sharedSaleOffers.length + 1}`,
      propertyId,
      buyerId: userId,
      propertyOwnerId: property.agentId,
      shares,
      totalAmount: shares * property.sharedSaleDetails.pricePerShare,
      pricePerShare: property.sharedSaleDetails.pricePerShare,
      status: 'COMPLETED',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const notification: Notification = {
      id: `notification-${Date.now()}`,
      type: 'SHARED_SALE_COMPLETED',
      propertyId,
      sharedSaleOfferId: sharedSaleOffer.id,
      userId: property.agentId,
      message: `Paylı satış ilanınızda ${shares} pay satın alındı: ${property.title}`,
      createdAt: new Date().toISOString(),
      read: false,
    };

    setProperties(prev => prev.map(p => p.id === propertyId ? updatedProperty : p));
    setSharedSaleOffers(prev => [...prev, sharedSaleOffer]);
    setNotifications(prev => [...prev, notification]);
  };

  const createExchangeOffer = async (offerData: Omit<ExchangeOffer, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newOffer: ExchangeOffer = {
      ...offerData,
      id: `exchange-${exchangeOffers.length + 1}`,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    setExchangeOffers(prev => [...prev, newOffer]);
    
    // Create notification for the property owner
    const notification: Notification = {
      id: `notification-${Date.now()}`,
      type: 'EXCHANGE_OFFER_RECEIVED',
      propertyId: offerData.targetPropertyId,
      exchangeOfferId: newOffer.id,
      userId: offerData.toUserId,
      message: `Yeni bir takas teklifi aldınız`,
      createdAt: new Date().toISOString(),
      read: false,
    };
    
    setNotifications(prev => [...prev, notification]);
    
    return newOffer;
  };

  const getExchangeOffersForUser = (userId: string) => {
    return exchangeOffers.filter(offer => offer.toUserId === userId);
  };

  const updateExchangeOfferStatus = async (offerId: string, status: 'ACCEPTED' | 'REJECTED') => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    setExchangeOffers(prev => prev.map(offer => {
      if (offer.id === offerId) {
        const updatedOffer = {
          ...offer,
          status,
          updatedAt: new Date().toISOString(),
        };
        
        // Create notification for the offer sender
        const notification: Notification = {
          id: `notification-${Date.now()}`,
          type: status === 'ACCEPTED' ? 'EXCHANGE_OFFER_ACCEPTED' : 'EXCHANGE_OFFER_REJECTED',
          propertyId: offer.targetPropertyId,
          exchangeOfferId: offerId,
          userId: offer.fromUserId,
          message: status === 'ACCEPTED' 
            ? `Takas teklifiniz kabul edildi!` 
            : `Takas teklifiniz reddedildi.`,
          createdAt: new Date().toISOString(),
          read: false,
        };
        
        setNotifications(prev => [...prev, notification]);
        
        return updatedOffer;
      }
      return offer;
    }));
  };

  const createAuctionBid = async (bidData: Omit<AuctionBid, 'id' | 'createdAt' | 'bidOrder' | 'status'>) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const propertyBids = auctionBids.filter(bid => bid.propertyId === bidData.propertyId);
    const bidOrder = propertyBids.length + 1;
    
    const newBid: AuctionBid = {
      ...bidData,
      id: `bid-${auctionBids.length + 1}`,
      bidOrder,
      status: 'WINNING',
      createdAt: new Date().toISOString(),
    };
    
    // Update previous bids to OUTBID status
    setAuctionBids(prev => prev.map(bid => {
      if (bid.propertyId === bidData.propertyId && bid.status === 'WINNING') {
        return { ...bid, status: 'OUTBID' };
      }
      return bid;
    }));
    
    setAuctionBids(prev => [...prev, newBid]);
    
    // Update property's current bid
    setProperties(prev => prev.map(property => {
      if (property.id === bidData.propertyId && property.auctionDetails) {
        return {
          ...property,
          auctionDetails: {
            ...property.auctionDetails,
            currentBid: bidData.bidAmount,
          },
        };
      }
      return property;
    }));
    
    // Create notification for the property owner
    const property = properties.find(p => p.id === bidData.propertyId);
    if (property) {
      const notification: Notification = {
        id: `notification-${Date.now()}`,
        type: 'AUCTION_BID_RECEIVED',
        propertyId: bidData.propertyId,
        auctionBidId: newBid.id,
        userId: property.agentId,
        message: `Açık artırma ilanınıza yeni teklif: ${new Intl.NumberFormat('tr-TR', {
          style: 'currency',
          currency: 'TRY',
          minimumFractionDigits: 0,
        }).format(bidData.bidAmount)}`,
        createdAt: new Date().toISOString(),
        read: false,
      };
      
      setNotifications(prev => [...prev, notification]);
    }
    
    // Notify previous highest bidder if they were outbid
    if (propertyBids.length > 0) {
      const previousWinningBid = propertyBids.find(bid => bid.status === 'WINNING');
      if (previousWinningBid) {
        const outbidNotification: Notification = {
          id: `notification-${Date.now() + 1}`,
          type: 'AUCTION_BID_OUTBID',
          propertyId: bidData.propertyId,
          auctionBidId: previousWinningBid.id,
          userId: previousWinningBid.bidderId,
          message: `Açık artırmada teklifiniz geçildi. Yeni teklif: ${new Intl.NumberFormat('tr-TR', {
            style: 'currency',
            currency: 'TRY',
            minimumFractionDigits: 0,
          }).format(bidData.bidAmount)}`,
          createdAt: new Date().toISOString(),
          read: false,
        };
        
        setNotifications(prev => [...prev, outbidNotification]);
      }
    }
    
    return newBid;
  };

  const getAuctionBidsForProperty = (propertyId: string) => {
    return auctionBids
      .filter(bid => bid.propertyId === propertyId)
      .sort((a, b) => b.bidAmount - a.bidAmount);
  };

  const getAuctionBidsForUser = (userId: string) => {
    return auctionBids.filter(bid => {
      const property = properties.find(p => p.id === bid.propertyId);
      return property?.agentId === userId;
    });
  };

  const createSharedSaleOffer = async (offerData: Omit<SharedSaleOffer, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newOffer: SharedSaleOffer = {
      ...offerData,
      id: `shared-offer-${sharedSaleOffers.length + 1}`,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    setSharedSaleOffers(prev => [...prev, newOffer]);
    
    // Create notification for the property owner
    const notification: Notification = {
      id: `notification-${Date.now()}`,
      type: 'SHARED_SALE_OFFER_RECEIVED',
      propertyId: offerData.propertyId,
      sharedSaleOfferId: newOffer.id,
      userId: offerData.propertyOwnerId,
      message: `Paylı satış ilanınız için yeni teklif: ${offerData.shares} pay`,
      createdAt: new Date().toISOString(),
      read: false,
    };
    
    setNotifications(prev => [...prev, notification]);
    
    return newOffer;
  };

  const getSharedSaleOffersForUser = (userId: string) => {
    return sharedSaleOffers.filter(offer => offer.propertyOwnerId === userId);
  };

  const updateSharedSaleOfferStatus = async (offerId: string, status: 'ACCEPTED' | 'REJECTED') => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    setSharedSaleOffers(prev => prev.map(offer => {
      if (offer.id === offerId) {
        const updatedOffer = {
          ...offer,
          status: status === 'ACCEPTED' ? 'COMPLETED' : 'REJECTED',
          updatedAt: new Date().toISOString(),
        };
        
        // If accepted, update the property's shared sale details
        if (status === 'ACCEPTED') {
          setProperties(prevProps => prevProps.map(property => {
            if (property.id === offer.propertyId && property.sharedSaleDetails) {
              const participant: ShareParticipant = {
                userId: offer.buyerId,
                shares: offer.shares,
                joinedAt: new Date().toISOString(),
              };

              return {
                ...property,
                sharedSaleDetails: {
                  ...property.sharedSaleDetails,
                  soldShares: property.sharedSaleDetails.soldShares + offer.shares,
                  participants: [...property.sharedSaleDetails.participants, participant],
                },
              };
            }
            return property;
          }));
        }
        
        // Create notification for the offer sender
        const notification: Notification = {
          id: `notification-${Date.now()}`,
          type: status === 'ACCEPTED' ? 'SHARED_SALE_COMPLETED' : 'EXCHANGE_OFFER_REJECTED',
          propertyId: offer.propertyId,
          sharedSaleOfferId: offerId,
          userId: offer.buyerId,
          message: status === 'ACCEPTED' 
            ? `Paylı satış teklifiniz kabul edildi! ${offer.shares} pay satın aldınız.` 
            : `Paylı satış teklifiniz reddedildi.`,
          createdAt: new Date().toISOString(),
          read: false,
        };
        
        setNotifications(prev => [...prev, notification]);
        
        return updatedOffer;
      }
      return offer;
    }));
  };

  const getNotifications = () => {
    return notifications;
  };

  const markNotificationAsRead = async (notificationId: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
    );
  };

  const value = {
    properties,
    propertyRequests,
    priceEstimations,
    saleNotifications,
    notifications,
    exchangeOffers,
    auctionBids,
    sharedSaleOffers,
    loading,
    getPropertyById,
    createProperty,
    updateProperty,
    deleteProperty,
    createPropertyRequest,
    createPriceEstimation,
    addEstimationResponse,
    createSaleNotification,
    filterProperties,
    ratePropertyPrice,
    getAreaPriceAnalysis,
    joinSharedSale,
    getNotifications,
    markNotificationAsRead,
    createExchangeOffer,
    getExchangeOffersForUser,
    updateExchangeOfferStatus,
    createAuctionBid,
    getAuctionBidsForProperty,
    getAuctionBidsForUser,
    createSharedSaleOffer,
    getSharedSaleOffersForUser,
    updateSharedSaleOfferStatus
  };

  return <PropertyContext.Provider value={value}>{children}</PropertyContext.Provider>;
};