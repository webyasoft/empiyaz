import { SaleNotification } from '../contexts/PropertyContext';

export const mockNotifications: SaleNotification[] = [
  {
    id: '1',
    agentId: '1',
    propertyType: 'KONUT',
    address: 'Girne, Kahta, Adıyaman',
    coordinates: {
      lat: 37.7855,
      lng: 38.6242
    },
    price: 4200000,
    size: 145,
    rooms: 3,
    description: '3+1, yüksek katta, açık manzaralı daire satıldı.',
    saleDate: '2024-03-15T14:00:00Z',
    createdAt: '2024-03-15T15:00:00Z'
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
    price: 12000000,
    size: 350,
    description: 'İşlek caddede, köşe konumda dükkan satıldı.',
    saleDate: '2024-03-14T11:30:00Z',
    createdAt: '2024-03-14T12:00:00Z'
  },
  {
    id: '3',
    agentId: '3',
    propertyType: 'ARSA',
    address: 'Bodrum, Muğla',
    coordinates: {
      lat: 37.0344,
      lng: 27.4305
    },
    price: 7500000,
    size: 800,
    description: 'Deniz manzaralı, villa imarlı arsa satıldı.',
    saleDate: '2024-03-13T10:00:00Z',
    createdAt: '2024-03-13T10:30:00Z'
  },
  {
    id: '4',
    agentId: '4',
    propertyType: 'KONUT',
    address: 'Çankaya, Ankara',
    coordinates: {
      lat: 39.9027,
      lng: 32.8351
    },
    price: 5800000,
    size: 180,
    rooms: 4,
    description: '4+1, teraslı, lüks daire satıldı.',
    saleDate: '2024-03-12T15:45:00Z',
    createdAt: '2024-03-12T16:00:00Z'
  },
  {
    id: '5',
    agentId: '5',
    propertyType: 'TARLA',
    address: 'Akhisar, Manisa',
    coordinates: {
      lat: 38.9187,
      lng: 27.8157
    },
    price: 1800000,
    size: 12000,
    description: 'Verimli zeytin bahçesi satıldı.',
    saleDate: '2024-03-11T09:15:00Z',
    createdAt: '2024-03-11T10:00:00Z'
  }
];