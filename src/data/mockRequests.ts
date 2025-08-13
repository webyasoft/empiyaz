import { PropertyRequest } from '../contexts/PropertyContext';

export const mockRequests: PropertyRequest[] = [
  {
    id: '1',
    agentId: '2',
    propertyType: 'KONUT',
    minPrice: 2000000,
    maxPrice: 3500000,
    city: 'Adıyaman',
    district: 'Kahta',
    size: {
      min: 120,
      max: 180
    },
    rooms: {
      min: 3,
      max: 4
    },
    description: '3+1 daire aranıyor.',
    createdAt: '2024-03-15T08:00:00Z'
  },
  {
    id: '2',
    agentId: '3',
    propertyType: 'ARSA',
    minPrice: 1500000,
    maxPrice: 4000000,
    city: 'Adıyaman',
    district: 'Kahta',
    size: {
      min: 500
    },
    description: 'İmarlı arsa aranıyor.',
    createdAt: '2024-03-14T15:30:00Z'
  },
  {
    id: '3',
    agentId: '4',
    propertyType: 'IS_YERI',
    minPrice: 5000000,
    city: 'Ankara',
    district: 'Çankaya',
    size: {
      min: 200
    },
    description: 'İşlek caddede dükkan veya ofis aranıyor.',
    createdAt: '2024-03-13T10:15:00Z'
  },
  {
    id: '4',
    agentId: '5',
    propertyType: 'TARLA',
    maxPrice: 2000000,
    city: 'Manisa',
    district: 'Akhisar',
    size: {
      min: 5000
    },
    description: 'Zeytinlik veya meyve bahçesi olarak kullanılabilecek tarım arazisi aranıyor.',
    createdAt: '2024-03-12T09:45:00Z'
  },
  {
    id: '5',
    agentId: '1',
    propertyType: 'KONUT',
    minPrice: 8000000,
    maxPrice: 12000000,
    city: 'İstanbul',
    district: 'Beşiktaş',
    size: {
      min: 200
    },
    rooms: {
      min: 5
    },
    description: 'Boğaz manzaralı, geniş, lüks daire aranıyor.',
    createdAt: '2024-03-11T14:20:00Z'
  }
];