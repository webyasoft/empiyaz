import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { 
  Megaphone, 
  Calendar, 
  User, 
  AlertCircle, 
  Info, 
  CheckCircle, 
  Eye,
  Pin
} from 'lucide-react';

interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'INFO' | 'WARNING' | 'SUCCESS' | 'URGENT';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  isActive: boolean;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  expiresAt?: string;
  targetAudience: 'ALL' | 'AGENTS' | 'ADMINS';
  readBy: string[];
}

const Announcements = () => {
  const { user, isAdmin } = useAuth();
  const [filter, setFilter] = useState<'ALL' | 'ACTIVE' | 'PINNED'>('ALL');

  // Mock data - gerçek uygulamada backend'den gelecek
  const [announcements, setAnnouncements] = useState<Announcement[]>([
    {
      id: '1',
      title: 'Sistem Bakım Bildirimi',
      content: 'Bu Pazar günü saat 02:00-04:00 arası sistem bakımı yapılacaktır. Bu süre zarfında sisteme erişim sağlanamayacaktır.',
      type: 'WARNING',
      priority: 'HIGH',
      isActive: true,
      isPinned: true,
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z',
      createdBy: 'admin-1',
      expiresAt: '2024-01-21T23:59:59Z',
      targetAudience: 'ALL',
      readBy: []
    },
    {
      id: '2',
      title: 'Yeni Özellik: Rayiç Oylaması',
      content: 'Artık emlak ilanlarında fiyat değerlendirmesi yapabilirsiniz! Her ilan için "Değerinde" veya "Yüksek" oyunu kullanarak piyasa analizi yapabilirsiniz.',
      type: 'SUCCESS',
      priority: 'MEDIUM',
      isActive: true,
      isPinned: false,
      createdAt: '2024-01-14T15:30:00Z',
      updatedAt: '2024-01-14T15:30:00Z',
      createdBy: 'admin-1',
      targetAudience: 'ALL',
      readBy: [user?.id || '']
    },
    {
      id: '3',
      title: 'Komisyon Oranları Güncellendi',
      content: 'Yeni komisyon hesaplama sistemi devreye girmiştir. Detaylar için yönetim ile iletişime geçiniz.',
      type: 'INFO',
      priority: 'MEDIUM',
      isActive: true,
      isPinned: false,
      createdAt: '2024-01-13T09:00:00Z',
      updatedAt: '2024-01-13T09:00:00Z',
      createdBy: 'admin-2',
      targetAudience: 'AGENTS',
      readBy: []
    },
    {
      id: '4',
      title: 'Acil: Güvenlik Güncellemesi',
      content: 'Tüm kullanıcıların şifrelerini değiştirmesi önerilmektedir. Güvenlik nedeniyle bu işlemi en kısa sürede yapınız.',
      type: 'URGENT',
      priority: 'CRITICAL',
      isActive: true,
      isPinned: true,
      createdAt: '2024-01-12T08:00:00Z',
      updatedAt: '2024-01-12T08:00:00Z',
      createdBy: 'admin-1',
      expiresAt: '2024-01-19T23:59:59Z',
      targetAudience: 'ALL',
      readBy: []
    }
  ]);

  const handleMarkAsRead = (id: string) => {
    if (!user) return;
    
    setAnnouncements(prev => prev.map(announcement => 
      announcement.id === id && !announcement.readBy.includes(user.id)
        ? { ...announcement, readBy: [...announcement.readBy, user.id] }
        : announcement
    ));
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'INFO':
        return <Info className="w-5 h-5 text-blue-600" />;
      case 'WARNING':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      case 'SUCCESS':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'URGENT':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Info className="w-5 h-5 text-gray-600" />;
    }
  };

  const getTypeBadge = (type: string) => {
    const typeConfig = {
      'INFO': { color: 'bg-blue-100 text-blue-800', label: 'Bilgi' },
      'WARNING': { color: 'bg-yellow-100 text-yellow-800', label: 'Uyarı' },
      'SUCCESS': { color: 'bg-green-100 text-green-800', label: 'Başarı' },
      'URGENT': { color: 'bg-red-100 text-red-800', label: 'Acil' }
    };
    
    const config = typeConfig[type as keyof typeof typeConfig];
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const priorityConfig = {
      'LOW': { color: 'bg-gray-100 text-gray-800', label: 'Düşük' },
      'MEDIUM': { color: 'bg-blue-100 text-blue-800', label: 'Orta' },
      'HIGH': { color: 'bg-orange-100 text-orange-800', label: 'Yüksek' },
      'CRITICAL': { color: 'bg-red-100 text-red-800', label: 'Kritik' }
    };
    
    const config = priorityConfig[priority as keyof typeof priorityConfig];
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const getAudienceLabel = (audience: string) => {
    const audienceLabels = {
      'ALL': 'Tüm Kullanıcılar',
      'AGENTS': 'Emlak Uzmanları',
      'ADMINS': 'Yöneticiler'
    };
    return audienceLabels[audience as keyof typeof audienceLabels] || audience;
  };

  const filteredAnnouncements = announcements
    .filter(announcement => {
      // Target audience filter
      if (announcement.targetAudience === 'AGENTS' && isAdmin) return false;
      if (announcement.targetAudience === 'ADMINS' && !isAdmin) return false;
      
      // Status filter
      if (filter === 'ACTIVE' && !announcement.isActive) return false;
      if (filter === 'PINNED' && !announcement.isPinned) return false;
      
      // Expiry filter
      if (announcement.expiresAt && new Date(announcement.expiresAt) < new Date()) {
        return false;
      }
      
      return true;
    })
    .sort((a, b) => {
      // Sort by pinned first, then by creation date
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const unreadCount = filteredAnnouncements.filter(
    announcement => !announcement.readBy.includes(user?.id || '')
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center">
            <Megaphone className="w-8 h-8 mr-3 text-primary-600" />
            Duyurular
          </h1>
          <p className="text-gray-600 mt-1">
            Sistem duyuruları ve önemli bildirimler
            {unreadCount > 0 && (
              <span className="ml-2 bg-red-100 text-red-800 px-2 py-1 rounded-full text-sm font-medium">
                {unreadCount} okunmamış
              </span>
            )}
          </p>
        </div>
        
        {/* Sadece bilgilendirme - yönetim panelinde duyuru eklenir */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center text-blue-800">
            <Info className="w-5 h-5 mr-2" />
            <span className="text-sm">
              Duyurular yönetim panelinden yayınlanır
            </span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium text-gray-700">Filtrele:</span>
          <div className="flex space-x-2">
            {['ALL', 'ACTIVE', 'PINNED'].map((filterOption) => (
              <button
                key={filterOption}
                onClick={() => setFilter(filterOption as any)}
                className={`px-3 py-1 rounded-full text-sm transition-colors ${
                  filter === filterOption
                    ? 'bg-primary-100 text-primary-700 border border-primary-200'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {filterOption === 'ALL' ? 'Tümü' : 
                 filterOption === 'ACTIVE' ? 'Aktif' : 'Sabitlenmiş'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Announcements List */}
      <div className="space-y-4">
        {filteredAnnouncements.map((announcement) => {
          const isRead = announcement.readBy.includes(user?.id || '');
          const isExpired = announcement.expiresAt && new Date(announcement.expiresAt) < new Date();
          
          return (
            <div
              key={announcement.id}
              className={`bg-white rounded-lg shadow-md transition-all hover:shadow-lg ${
                !isRead ? 'ring-2 ring-primary-200' : ''
              } ${isExpired ? 'opacity-60' : ''}`}
            >
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      {getTypeIcon(announcement.type)}
                      <h3 className={`text-lg font-semibold ${!isRead ? 'text-gray-900' : 'text-gray-700'}`}>
                        {announcement.title}
                      </h3>
                      {announcement.isPinned && (
                        <Pin className="w-4 h-4 text-yellow-600" />
                      )}
                      {!isRead && (
                        <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-medium">
                          Yeni
                        </span>
                      )}
                    </div>

                    <div className="flex items-center space-x-3 mb-3">
                      {getTypeBadge(announcement.type)}
                      {getPriorityBadge(announcement.priority)}
                      <span className="text-xs text-gray-500">
                        {getAudienceLabel(announcement.targetAudience)}
                      </span>
                    </div>

                    <p className="text-gray-700 mb-4 leading-relaxed">
                      {announcement.content}
                    </p>

                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        <span>{new Date(announcement.createdAt).toLocaleDateString('tr-TR')}</span>
                      </div>
                      <div className="flex items-center">
                        <User className="w-4 h-4 mr-1" />
                        <span>Yönetim</span>
                      </div>
                      {announcement.expiresAt && (
                        <div className="flex items-center">
                          <AlertCircle className="w-4 h-4 mr-1" />
                          <span>
                            Son: {new Date(announcement.expiresAt).toLocaleDateString('tr-TR')}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center">
                        <Eye className="w-4 h-4 mr-1" />
                        <span>{announcement.readBy.length} kişi okudu</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col space-y-2 ml-4">
                    {!isRead && (
                      <button
                        onClick={() => handleMarkAsRead(announcement.id)}
                        className="btn-primary text-sm px-4 py-2"
                      >
                        Okundu İşaretle
                      </button>
                    )}
                    {isRead && (
                      <div className="flex items-center text-green-600 text-sm">
                        <CheckCircle className="w-4 h-4 mr-1" />
                        <span>Okundu</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {filteredAnnouncements.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <Megaphone className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Duyuru bulunamadı
            </h3>
            <p className="text-gray-500">
              {filter === 'ALL' ? 'Henüz duyuru yayınlanmamış.' : 
               filter === 'ACTIVE' ? 'Aktif duyuru bulunmuyor.' : 
               'Sabitlenmiş duyuru bulunmuyor.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Announcements;