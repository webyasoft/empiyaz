import { PriceEstimation } from '../contexts/PropertyContext';

export const mockEstimations: PriceEstimation[] = [
  {
    id: '1',
    agentId: '1',
    propertyType: 'KONUT',
    address: 'Girne, Kahta, Adıyaman',
    coordinates: {
      lat: 37.7855,
      lng: 38.6242
    },
    initialPrice: 3500000,
    estimations: [
      {
        agentId: '2',
        price: 3750000,
        comment: 'Bölgedeki benzer dairelerin fiyatları bu civarda.',
        createdAt: '2024-03-15T09:30:00Z'
      },
      {
        agentId: '3',
        price: 3600000,
        comment: 'Konum ve özelliklere göre makul bir fiyat.',
        createdAt: '2024-03-15T10:15:00Z'
      }
    ],
    createdAt: '2024-03-15T08:00:00Z',
    status: 'OPEN'
  },
  {
    id: '2',
    agentId: '2',
    propertyType: 'IS_YERI',
    address: 'Cumhuriyet, Kahta, Adıyaman',
    coordinates: {
      lat: 37.7885,
      lng: 38.6272
    },
    initialPrice: 8000000,
    estimations: [
      {
        agentId: '4',
        price: 8500000,
        comment: 'İşlek caddede, yüksek cirolu işletmelerin olduğu lokasyon.',
        createdAt: '2024-03-14T14:20:00Z'
      }
    ],
    createdAt: '2024-03-14T13:00:00Z',
    status: 'OPEN'
  },
  {
    id: '3',
    agentId: '3',
    propertyType: 'ARSA',
    address: 'Çeşme, İzmir',
    coordinates: {
      lat: 38.3239,
      lng: 26.3066
    },
    initialPrice: 4500000,
    estimations: [
      {
        agentId: '1',
        price: 5000000,
        comment: 'Deniz manzaralı, imarlı arsalar bu fiyat aralığında.',
        createdAt: '2024-03-13T11:45:00Z'
      },
      {
        agentId: '5',
        price: 4800000,
        comment: 'Bölgenin gelişim potansiyeli yüksek.',
        createdAt: '2024-03-13T15:30:00Z'
      }
    ],
    createdAt: '2024-03-13T10:00:00Z',
    status: 'CLOSED'
  },
  {
    id: '4',
    agentId: '4',
    propertyType: 'TARLA',
    address: 'Akhisar, Manisa',
    coordinates: {
      lat: 38.9187,
      lng: 27.8157
    },
    initialPrice: 1200000,
    estimations: [
      {
        agentId: '2',
        price: 1150000,
        comment: 'Verimli toprak yapısı, sulama imkanı var.',
        createdAt: '2024-03-12T16:20:00Z'
      }
    ],
    createdAt: '2024-03-12T15:00:00Z',
    status: 'OPEN'
  },
  {
    id: '5',
    agentId: '5',
    propertyType: 'KONUT',
    address: 'Karşıyaka, İzmir',
    coordinates: {
      lat: 38.4649,
      lng: 27.1204
    },
    initialPrice: 2800000,
    estimations: [
      {
        agentId: '1',
        price: 2900000,
        comment: 'Merkezi konum, ulaşım imkanları iyi.',
        createdAt: '2024-03-11T13:15:00Z'
      },
      {
        agentId: '3',
        price: 2750000,
        comment: 'Site içinde, bakımlı bir daire.',
        createdAt: '2024-03-11T14:45:00Z'
      }
    ],
    createdAt: '2024-03-11T12:00:00Z',
    status: 'CLOSED'
  },
  {
    id: '6',
    agentId: '1',
    propertyType: 'KONUT',
    address: 'Girne, Kahta, Adıyaman',
    coordinates: {
      lat: 37.7860,
      lng: 38.6245
    },
    initialPrice: 2800000,
    estimations: [
      {
        agentId: '3',
        price: 2950000,
        comment: 'Girne mahallesi son dönemde değer kazanıyor. Merkezi konum ve yeni yapılaşma avantajı var.',
        createdAt: '2024-03-16T10:30:00Z'
      },
      {
        agentId: '4',
        price: 2750000,
        comment: 'Bölgedeki benzer daireler bu fiyat aralığında. Makul bir değerlendirme.',
        createdAt: '2024-03-16T14:15:00Z'
      },
      {
        agentId: '5',
        price: 3100000,
        comment: 'Konum çok iyi, yatırım değeri yüksek. Bu fiyat bile düşük kalabilir.',
        createdAt: '2024-03-16T16:45:00Z'
      }
    ],
    createdAt: '2024-03-16T09:00:00Z',
    status: 'OPEN'
  },
  {
    id: '7',
    agentId: '2',
    propertyType: 'ARSA',
    address: 'Bayraktar, Kahta, Adıyaman',
    coordinates: {
      lat: 37.7865,
      lng: 38.6252
    },
    initialPrice: 3500000,
    propertyDetails: {
      size: 750,
      blockNumber: 125,
      parcelNumber: 8,
      zoningStatus: 'KONUT',
      titleDeedStatus: 'MUSTAKIL',
      far: 1.50,
      height: '12.50 m',
      description: 'Bayraktar mahallesinde, ana caddeye yakın konumda, konut imarlı arsa. Elektrik, su, doğalgaz altyapısı mevcut. Çevre tamamen yerleşim alanı, okul ve sağlık ocağına 200m mesafede. Eğimli arazi, güney cepheli, manzaralı. İmar planında 4 katlı yapılaşma izni var.',
      propertyListingUrl: 'https://example.com/arsa-ilan-125-8'
    },
    estimations: [
      {
        agentId: '1',
        price: 3750000,
        comment: 'Bayraktar mahallesi gelişen bir bölge. Konut imarlı, altyapısı hazır arsalar bu fiyat seviyesinde. Konumu ve 1.50 KAKS değeri ile cazip bir yatırım.',
        createdAt: '2024-03-17T10:15:00Z'
      },
      {
        agentId: '3',
        price: 3600000,
        comment: 'Bölgedeki son satışlar dikkate alındığında makul bir fiyat. Ana caddeye yakınlık ve altyapı avantajı var.',
        createdAt: '2024-03-17T14:30:00Z'
      },
      {
        agentId: '4',
        price: 3900000,
        comment: 'Kahta\'da konut imarlı arsa fiyatları yükselişte. Bu konum ve özellikler için değerinin altında bile olabilir.',
        createdAt: '2024-03-17T16:45:00Z'
      },
      {
        agentId: '5',
        price: 3450000,
        comment: 'Eğimli arazi olması fiyatı biraz düşürüyor ama genel olarak bölge değerleri bu seviyede.',
        createdAt: '2024-03-17T18:20:00Z'
      }
    ],
    createdAt: '2024-03-17T09:00:00Z',
    status: 'OPEN'
  }
];