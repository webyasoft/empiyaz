import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { 
  MessageSquare, 
  Send, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Plus,
  Search,
  Filter,
  User,
  Calendar,
  Tag,
  FileText,
  Phone,
  Mail,
  HelpCircle
} from 'lucide-react';

interface SupportTicket {
  id: string;
  title: string;
  description: string;
  category: 'TEKNIK' | 'FATURA' | 'GENEL' | 'OZELLIK' | 'HATA';
  priority: 'DUSUK' | 'ORTA' | 'YUKSEK' | 'ACIL';
  status: 'ACIK' | 'DEVAM_EDIYOR' | 'BEKLEMEDE' | 'COZULDU' | 'KAPALI';
  createdAt: string;
  updatedAt: string;
  userId: string;
  assignedTo?: string;
  responses: {
    id: string;
    message: string;
    isAdmin: boolean;
    createdAt: string;
    userId: string;
  }[];
}

const Support = () => {
  const { user } = useAuth();
  const [showNewTicketForm, setShowNewTicketForm] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');

  // Mock data - gerçek uygulamada backend'den gelecek
  const [tickets, setTickets] = useState<SupportTicket[]>([
    {
      id: '1',
      title: 'İlan yükleme sorunu',
      description: 'Yeni ilan eklerken fotoğraf yükleme işlemi başarısız oluyor.',
      category: 'TEKNIK',
      priority: 'YUKSEK',
      status: 'DEVAM_EDIYOR',
      createdAt: '2024-01-15T10:30:00Z',
      updatedAt: '2024-01-15T14:20:00Z',
      userId: user?.id || '1',
      assignedTo: 'admin-1',
      responses: [
        {
          id: '1',
          message: 'Merhaba, sorununuzu aldık. Fotoğraf formatı ve boyutu hakkında bilgi verebilir misiniz?',
          isAdmin: true,
          createdAt: '2024-01-15T11:00:00Z',
          userId: 'admin-1'
        },
        {
          id: '2',
          message: 'JPG formatında 2MB boyutunda fotoğraflar yüklemeye çalışıyorum.',
          isAdmin: false,
          createdAt: '2024-01-15T11:30:00Z',
          userId: user?.id || '1'
        },
        {
          id: '3',
          message: 'Sorunu tespit ettik. Sunucu tarafında bir güncelleme yapıyoruz. 1 saat içinde çözülecek.',
          isAdmin: true,
          createdAt: '2024-01-15T14:20:00Z',
          userId: 'admin-1'
        }
      ]
    },
    {
      id: '2',
      title: 'Komisyon hesaplama hatası',
      description: 'Paylı satış ilanlarında komisyon hesaplaması yanlış görünüyor.',
      category: 'HATA',
      priority: 'ORTA',
      status: 'COZULDU',
      createdAt: '2024-01-14T09:15:00Z',
      updatedAt: '2024-01-14T16:45:00Z',
      userId: user?.id || '1',
      assignedTo: 'admin-2',
      responses: [
        {
          id: '4',
          message: 'Sorunu inceledik ve düzelttik. Artık komisyon hesaplaması doğru çalışıyor.',
          isAdmin: true,
          createdAt: '2024-01-14T16:45:00Z',
          userId: 'admin-2'
        }
      ]
    }
  ]);

  const handleCreateTicket = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const newTicket: SupportTicket = {
      id: `ticket-${Date.now()}`,
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      category: formData.get('category') as any,
      priority: formData.get('priority') as any,
      status: 'ACIK',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      userId: user?.id || '1',
      responses: []
    };

    setTickets(prev => [newTicket, ...prev]);
    setShowNewTicketForm(false);
  };

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedTicket) return;

    const newResponse = {
      id: `response-${Date.now()}`,
      message: newMessage,
      isAdmin: false,
      createdAt: new Date().toISOString(),
      userId: user?.id || '1'
    };

    setTickets(prev => prev.map(ticket => {
      if (ticket.id === selectedTicket) {
        return {
          ...ticket,
          responses: [...ticket.responses, newResponse],
          updatedAt: new Date().toISOString(),
          status: ticket.status === 'COZULDU' ? 'DEVAM_EDIYOR' : ticket.status
        };
      }
      return ticket;
    }));

    setNewMessage('');
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      'ACIK': { color: 'bg-blue-100 text-blue-800', label: 'Açık' },
      'DEVAM_EDIYOR': { color: 'bg-yellow-100 text-yellow-800', label: 'Devam Ediyor' },
      'BEKLEMEDE': { color: 'bg-orange-100 text-orange-800', label: 'Beklemede' },
      'COZULDU': { color: 'bg-green-100 text-green-800', label: 'Çözüldü' },
      'KAPALI': { color: 'bg-gray-100 text-gray-800', label: 'Kapalı' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig];
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const priorityConfig = {
      'DUSUK': { color: 'bg-gray-100 text-gray-800', label: 'Düşük' },
      'ORTA': { color: 'bg-blue-100 text-blue-800', label: 'Orta' },
      'YUKSEK': { color: 'bg-orange-100 text-orange-800', label: 'Yüksek' },
      'ACIL': { color: 'bg-red-100 text-red-800', label: 'Acil' }
    };
    
    const config = priorityConfig[priority as keyof typeof priorityConfig];
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const getCategoryLabel = (category: string) => {
    const categories = {
      'TEKNIK': 'Teknik Destek',
      'FATURA': 'Faturalama',
      'GENEL': 'Genel Sorular',
      'OZELLIK': 'Özellik Talebi',
      'HATA': 'Hata Bildirimi'
    };
    return categories[category as keyof typeof categories] || category;
  };

  const filteredTickets = tickets.filter(ticket => {
    let matches = true;
    
    if (searchTerm) {
      matches = matches && (
        ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (statusFilter) {
      matches = matches && ticket.status === statusFilter;
    }
    
    if (categoryFilter) {
      matches = matches && ticket.category === categoryFilter;
    }
    
    return matches;
  });

  const selectedTicketData = tickets.find(t => t.id === selectedTicket);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center">
            <HelpCircle className="w-8 h-8 mr-3 text-primary-600" />
            Destek Merkezi
          </h1>
          <p className="text-gray-600 mt-1">
            Teknik destek ve yardım için buradan talepte bulunabilirsiniz
          </p>
        </div>
        <button 
          onClick={() => setShowNewTicketForm(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni Destek Talebi</span>
        </button>
      </div>

      {/* Quick Contact Info */}
      <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
        <h2 className="text-lg font-semibold text-blue-900 mb-4">Acil Durumlarda İletişim</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-full">
              <Phone className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-medium text-blue-900">Telefon Desteği</div>
              <div className="text-blue-700">0850 123 45 67</div>
              <div className="text-sm text-blue-600">Pazartesi-Cuma 09:00-18:00</div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-full">
              <Mail className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-medium text-blue-900">E-posta Desteği</div>
              <div className="text-blue-700">destek@webyasoft.com</div>
              <div className="text-sm text-blue-600">24 saat içinde yanıt</div>
            </div>
          </div>
        </div>
      </div>

      {/* New Ticket Form Modal */}
      {showNewTicketForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold">Yeni Destek Talebi</h2>
              <button 
                onClick={() => setShowNewTicketForm(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div>
                <label htmlFor="title" className="form-label">Konu Başlığı</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  required
                  className="form-input"
                  placeholder="Sorununuzu kısaca özetleyin"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="category" className="form-label">Kategori</label>
                  <select id="category" name="category" required className="form-select">
                    <option value="TEKNIK">Teknik Destek</option>
                    <option value="FATURA">Faturalama</option>
                    <option value="GENEL">Genel Sorular</option>
                    <option value="OZELLIK">Özellik Talebi</option>
                    <option value="HATA">Hata Bildirimi</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="priority" className="form-label">Öncelik</label>
                  <select id="priority" name="priority" required className="form-select">
                    <option value="DUSUK">Düşük</option>
                    <option value="ORTA">Orta</option>
                    <option value="YUKSEK">Yüksek</option>
                    <option value="ACIL">Acil</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="description" className="form-label">Detaylı Açıklama</label>
                <textarea
                  id="description"
                  name="description"
                  required
                  className="form-input min-h-[120px]"
                  placeholder="Sorununuzu detaylı olarak açıklayın. Hangi adımları izlediğinizi, ne tür bir hata aldığınızı belirtin."
                />
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowNewTicketForm(false)}
                  className="btn-outline"
                >
                  İptal
                </button>
                <button type="submit" className="btn-primary">
                  Destek Talebi Oluştur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tickets List */}
        <div className="lg:col-span-2 space-y-4">
          {/* Filters */}
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <Search className="w-4 h-4 mr-2" />
                  Arama
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Konu başlığında ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <Filter className="w-4 h-4 mr-2" />
                  Durum
                </label>
                <select
                  className="form-select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="">Tüm Durumlar</option>
                  <option value="ACIK">Açık</option>
                  <option value="DEVAM_EDIYOR">Devam Ediyor</option>
                  <option value="BEKLEMEDE">Beklemede</option>
                  <option value="COZULDU">Çözüldü</option>
                  <option value="KAPALI">Kapalı</option>
                </select>
              </div>

              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <Tag className="w-4 h-4 mr-2" />
                  Kategori
                </label>
                <select
                  className="form-select"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="">Tüm Kategoriler</option>
                  <option value="TEKNIK">Teknik Destek</option>
                  <option value="FATURA">Faturalama</option>
                  <option value="GENEL">Genel Sorular</option>
                  <option value="OZELLIK">Özellik Talebi</option>
                  <option value="HATA">Hata Bildirimi</option>
                </select>
              </div>
            </div>
          </div>

          {/* Tickets */}
          <div className="space-y-3">
            {filteredTickets.map((ticket) => (
              <div
                key={ticket.id}
                className={`bg-white rounded-lg shadow-md p-4 cursor-pointer transition-all hover:shadow-lg ${
                  selectedTicket === ticket.id ? 'ring-2 ring-primary-500' : ''
                }`}
                onClick={() => setSelectedTicket(ticket.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="font-semibold text-gray-900">{ticket.title}</h3>
                      {getStatusBadge(ticket.status)}
                      {getPriorityBadge(ticket.priority)}
                    </div>
                    <p className="text-gray-600 text-sm line-clamp-2 mb-2">
                      {ticket.description}
                    </p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <div className="flex items-center">
                        <Tag className="w-3 h-3 mr-1" />
                        <span>{getCategoryLabel(ticket.category)}</span>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="w-3 h-3 mr-1" />
                        <span>{new Date(ticket.createdAt).toLocaleDateString('tr-TR')}</span>
                      </div>
                      <div className="flex items-center">
                        <MessageSquare className="w-3 h-3 mr-1" />
                        <span>{ticket.responses.length} yanıt</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {filteredTickets.length === 0 && (
              <div className="text-center py-12 bg-white rounded-lg shadow-md">
                <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Destek talebi bulunamadı
                </h3>
                <p className="text-gray-500">
                  Filtreleri değiştirin veya yeni bir destek talebi oluşturun.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Ticket Detail */}
        <div className="bg-white rounded-lg shadow-md">
          {selectedTicketData ? (
            <div className="h-full flex flex-col">
              {/* Header */}
              <div className="p-4 border-b">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-900">{selectedTicketData.title}</h3>
                  {getStatusBadge(selectedTicketData.status)}
                </div>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <div className="flex items-center">
                    <Tag className="w-4 h-4 mr-1" />
                    <span>{getCategoryLabel(selectedTicketData.category)}</span>
                  </div>
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    <span>{new Date(selectedTicketData.createdAt).toLocaleDateString('tr-TR')}</span>
                  </div>
                </div>
                <p className="text-gray-700 mt-2 text-sm">{selectedTicketData.description}</p>
              </div>

              {/* Messages */}
              <div className="flex-1 p-4 space-y-4 max-h-96 overflow-y-auto">
                {selectedTicketData.responses.map((response) => (
                  <div
                    key={response.id}
                    className={`flex ${response.isAdmin ? 'justify-start' : 'justify-end'}`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                        response.isAdmin
                          ? 'bg-gray-100 text-gray-900'
                          : 'bg-primary-600 text-white'
                      }`}
                    >
                      <div className="flex items-center space-x-2 mb-1">
                        <User className="w-3 h-3" />
                        <span className="text-xs font-medium">
                          {response.isAdmin ? 'Destek Ekibi' : 'Siz'}
                        </span>
                        <span className="text-xs opacity-75">
                          {new Date(response.createdAt).toLocaleTimeString('tr-TR', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <p className="text-sm">{response.message}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Message Input */}
              {selectedTicketData.status !== 'KAPALI' && (
                <div className="p-4 border-t">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      className="flex-1 form-input"
                      placeholder="Mesajınızı yazın..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim()}
                      className="btn-primary px-3 py-2 disabled:opacity-50"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex items-center justify-center p-8">
              <div className="text-center">
                <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Destek Talebi Seçin
                </h3>
                <p className="text-gray-500">
                  Detayları görmek için sol taraftan bir destek talebi seçin.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Support;