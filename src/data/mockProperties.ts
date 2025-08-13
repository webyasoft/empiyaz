import { Property } from '../contexts/PropertyContext';

export const mockProperties: Property[] = [
  {
    id: '1',
    listingNumber: 1,
    title: 'Girne\'de 3+1 Daire',
    description: 'Merkezi konumda, yeni bina, asansörlü, güvenlikli site içerisinde. Açık mutfak, geniş balkon, şehir manzaralı.',
    price: 1850000,
    propertyType: 'KONUT',
    residentialType: 'DAIRE',
    buildingAge: 2,
    roomCount: '3+1',
    saleType: 'NORMAL',
    images: ['https://images.pexels.com/photos/1396132/pexels-photo-1396132.jpeg'],
    address: 'Girne Mahallesi, 1023. Sokak No:15, Kahta, Adıyaman',
    city: 'Adıyaman',
    district: 'Kahta',
    neighborhood: 'Girne',
    coordinates: {
      lat: 37.7855,
      lng: 38.6242
    },
    size: 145,
    agentId: '1',
    createdAt: '2024-03-15T08:00:00Z',
    updatedAt: '2024-03-15T08:00:00Z',
    commission: {
      type: '50',
      fee: 95000
    },
    status: 'ACTIVE',
    priceRatings: [
      {
        userId: '2',
        rating: 'LOW',
        createdAt: '2024-03-15T10:30:00Z'
      },
      {
        userId: '3',
        rating: 'LOW',
        createdAt: '2024-03-15T11:15:00Z'
      }
    ],
    averageRating: 'LOW'
  },
  {
    id: '2',
    listingNumber: 2,
    title: 'Bayraktar\'da Villa',
    description: 'Müstakil bahçeli villa, özel havuz, kapalı garaj, güvenlik sistemi. 4+1 ana villa + 1+1 misafirhane.',
    price: 4500000,
    propertyType: 'KONUT',
    residentialType: 'VILLA',
    buildingAge: 1,
    roomCount: '5+2',
    saleType: 'NORMAL',
    images: ['https://images.pexels.com/photos/1438832/pexels-photo-1438832.jpeg'],
    address: 'Bayraktar Mahallesi, 2045. Sokak No:8, Kahta, Adıyaman',
    city: 'Adıyaman',
    district: 'Kahta',
    neighborhood: 'Bayraktar',
    coordinates: {
      lat: 37.7865,
      lng: 38.6252
    },
    size: 320,
    agentId: '2',
    createdAt: '2024-03-14T10:30:00Z',
    updatedAt: '2024-03-14T10:30:00Z',
    commission: {
      type: 'EQUAL_SPLIT'
    },
    status: 'ACTIVE',
    priceRatings: [
      {
        userId: '1',
        rating: 'NORMAL',
        createdAt: '2024-03-14T12:00:00Z'
      }
    ],
    averageRating: 'NORMAL'
  },
  {
    id: '3',
    listingNumber: 3,
    title: 'Çobanlı Arsa',
    description: 'İmarlı arsa, konut yapımına uygun, elektrik-su-doğalgaz altyapısı mevcut. Ana caddeye 50m mesafede.',
    price: 2200000,
    propertyType: 'ARSA',
    zoningStatus: 'KONUT',
    blockNumber: 125,
    parcelNumber: 8,
    titleDeedStatus: 'MUSTAKIL',
    far: 1.50,
    height: '12.50 m',
    saleType: 'TAKAS',
    images: ['https://images.pexels.com/photos/280221/pexels-photo-280221.jpeg'],
    address: 'Çobanlı Mahallesi, 3012. Sokak, Kahta, Adıyaman',
    city: 'Adıyaman',
    district: 'Kahta',
    neighborhood: 'Çobanlı',
    coordinates: {
      lat: 37.7875,
      lng: 38.6262
    },
    size: 500,
    agentId: '3',
    createdAt: '2024-03-13T14:15:00Z',
    updatedAt: '2024-03-13T14:15:00Z',
    commission: {
      type: '60'
    },
    exchangeRequirements: {
      propertyTypes: ['KONUT'],
      cashPercentage: 30,
      exchangePercentage: 70
    },
    status: 'ACTIVE',
    priceRatings: [
      {
        userId: '4',
        rating: 'LOW',
        createdAt: '2024-03-13T16:20:00Z'
      }
    ],
    averageRating: 'LOW'
  },
  {
    id: '4',
    listingNumber: 4,
    title: 'Cumhuriyet İş Yeri',
    description: 'İşlek cadde üzerinde köşe konumda dükkan. Yüksek tavan, geniş vitrin, depo alanı mevcut.',
    price: 3800000,
    propertyType: 'IS_YERI',
    saleType: 'ACIK_ARTIRMA',
    images: ['https://images.pexels.com/photos/264507/pexels-photo-264507.jpeg'],
    address: 'Cumhuriyet Mahallesi, Atatürk Caddesi No:45, Kahta, Adıyaman',
    city: 'Adıyaman',
    district: 'Kahta',
    neighborhood: 'Cumhuriyet',
    coordinates: {
      lat: 37.7885,
      lng: 38.6272
    },
    size: 180,
    agentId: '1',
    createdAt: '2024-03-12T09:45:00Z',
    updatedAt: '2024-03-12T09:45:00Z',
    commission: {
      type: '70'
    },
    auctionDetails: {
      startDate: '2024-01-15T00:00:00Z',
      endDate: '2024-01-22T23:59:59Z',
      startingBid: 3800000,
      currentBid: 3900000,
      minBidIncrement: 50000
    },
    status: 'ACTIVE',
    priceRatings: [],
    averageRating: undefined
  },
  {
    id: '5',
    listingNumber: 5,
    title: 'Karşıyaka\'da Paylı Satılık Plaza',
    description: 'Modern plaza, 10 katlı, her katta 4 ofis. Merkezi konumda, otopark mevcut, 24 saat güvenlik.',
    price: 15000000,
    propertyType: 'IS_YERI',
    saleType: 'PAYLI',
    images: ['https://images.pexels.com/photos/373912/pexels-photo-373912.jpeg'],
    address: 'Karşıyaka Mahallesi, İnönü Caddesi No:78, Kahta, Adıyaman',
    city: 'Adıyaman',
    district: 'Kahta',
    neighborhood: 'Karşıyaka',
    coordinates: {
      lat: 37.7895,
      lng: 38.6282
    },
    size: 2000,
    agentId: '2',
    createdAt: '2024-03-11T11:20:00Z',
    updatedAt: '2024-03-11T11:20:00Z',
    commission: {
      type: '80'
    },
    sharedSaleDetails: {
      totalShares: 10,
      pricePerShare: 1500000,
      soldShares: 3,
      participants: [
        {
          userId: '4',
          shares: 2,
          joinedAt: '2024-03-12T10:00:00Z'
        },
        {
          userId: '5',
          shares: 1,
          joinedAt: '2024-03-12T14:30:00Z'
        }
      ]
    },
    status: 'ACTIVE',
    priceRatings: [],
    averageRating: undefined
  }
];