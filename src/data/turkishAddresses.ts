import { Address } from '../types/address';

export const turkishAddresses: Address[] = [
  {
    id: '1',
    city: 'Adıyaman',
    districts: [
      {
        id: '1-1',
        name: 'Kahta',
        neighborhoods: [
          { id: '1-1-1', name: 'Girne' },
          { id: '1-1-2', name: 'Bayraktar' },
          { id: '1-1-3', name: 'Çobanlı' },
          { id: '1-1-4', name: 'Cumhuriyet' },
          { id: '1-1-5', name: 'Karşıyaka' },
          { id: '1-1-6', name: 'Merkez' },
        ]
      },
      {
        id: '1-2',
        name: 'Merkez',
        neighborhoods: [
          { id: '1-2-1', name: 'Atatürk' },
          { id: '1-2-2', name: 'Siteler' },
          { id: '1-2-3', name: 'Yukarı' },
          { id: '1-2-4', name: 'Aşağı' },
        ]
      }
    ]
  },
  {
    id: '2',
    city: 'İstanbul',
    districts: [
      {
        id: '2-1',
        name: 'Kadıköy',
        neighborhoods: [
          { id: '2-1-1', name: 'Caferağa' },
          { id: '2-1-2', name: 'Fenerbahçe' },
          { id: '2-1-3', name: 'Göztepe' },
          { id: '2-1-4', name: 'Kozyatağı' },
        ]
      },
      {
        id: '2-2',
        name: 'Beşiktaş',
        neighborhoods: [
          { id: '2-2-1', name: 'Levent' },
          { id: '2-2-2', name: 'Etiler' },
          { id: '2-2-3', name: 'Arnavutköy' },
          { id: '2-2-4', name: 'Bebek' },
        ]
      }
    ]
  },
  {
    id: '3',
    city: 'Ankara',
    districts: [
      {
        id: '3-1',
        name: 'Çankaya',
        neighborhoods: [
          { id: '3-1-1', name: 'Kızılay' },
          { id: '3-1-2', name: 'Bahçelievler' },
          { id: '3-1-3', name: 'Çayyolu' },
          { id: '3-1-4', name: 'Oran' },
        ]
      },
      {
        id: '3-2',
        name: 'Keçiören',
        neighborhoods: [
          { id: '3-2-1', name: 'Aktepe' },
          { id: '3-2-2', name: 'Esertepe' },
          { id: '3-2-3', name: 'Osmangazi' },
          { id: '3-2-4', name: 'Şenlik' },
        ]
      }
    ]
  },
  {
    id: '4',
    city: 'İzmir',
    districts: [
      {
        id: '4-1',
        name: 'Konak',
        neighborhoods: [
          { id: '4-1-1', name: 'Alsancak' },
          { id: '4-1-2', name: 'Kemeraltı' },
          { id: '4-1-3', name: 'Basmane' },
          { id: '4-1-4', name: 'Çankaya' },
        ]
      },
      {
        id: '4-2',
        name: 'Karşıyaka',
        neighborhoods: [
          { id: '4-2-1', name: 'Çarşı' },
          { id: '4-2-2', name: 'Donanma' },
          { id: '4-2-3', name: 'Mavişehir' },
          { id: '4-2-4', name: 'Yamanlar' },
        ]
      }
    ]
  }
];