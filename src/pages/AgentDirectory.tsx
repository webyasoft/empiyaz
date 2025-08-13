import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Phone, Mail, Building2, MapPin, MessageSquare, ChevronLeft, ChevronRight, Search, Filter } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AgentDirectory = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const itemsPerPage = 6;

  // Canlı sistem - kullanıcılar kayıt olarak sisteme girecek
  const [agents, setAgents] = useState<any[]>([]);

  // Kayıtlı kullanıcıları localStorage'dan yükle
  useEffect(() => {
    const savedUsers = localStorage.getItem('registeredUsers');
    if (savedUsers) {
      const users = JSON.parse(savedUsers);
      setAgents(users.filter((u: any) => !u.isAdmin));
    }
  }, []);

  // Filter agents
  const filteredAgents = agents.filter(agent => {
    let matches = true;
    
    if (searchTerm) {
      matches = matches && (
        agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agent.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agent.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (cityFilter) {
      matches = matches && agent.city === cityFilter;
    }
    
    return matches;
  });

  // Calculate pagination
  const totalPages = Math.ceil(filteredAgents.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentAgents = filteredAgents.slice(startIndex, endIndex);

  // Generate page numbers
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  };

  const handleSendMessage = (agentId: string) => {
    navigate(`/messages?contact=${agentId}`);
  };

  // Get unique cities for filter
  const uniqueCities = [...new Set(agents.map(agent => agent.city))].sort();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Emlak Ofis Rehberi</h1>
          <p className="text-gray-600 mt-1">
            Toplam {filteredAgents.length} emlak uzmanı • Sayfa {currentPage} / {totalPages}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Search className="w-4 h-4 mr-2" />
              Arama
            </label>
            <input
              type="text"
              placeholder="İsim veya ofis adı ile ara..."
              className="form-input w-full"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1); // Reset to first page when searching
              }}
            />
          </div>
          
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Filter className="w-4 h-4 mr-2" />
              Şehir
            </label>
            <select 
              className="form-select w-full"
              value={cityFilter}
              onChange={(e) => {
                setCityFilter(e.target.value);
                setCurrentPage(1); // Reset to first page when filtering
              }}
            >
              <option value="">Tüm Şehirler</option>
              {uniqueCities.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results Summary */}
      {(searchTerm || cityFilter) && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center">
            <Search className="w-5 h-5 text-blue-600 mr-2" />
            <span className="text-blue-800">
              <strong>{filteredAgents.length}</strong> emlak uzmanı filtreleme sonucu gösteriliyor 
              (toplam <strong>{agents.length}</strong> uzmandan)
            </span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {currentAgents.map((agent) => (
          <div key={agent.id} className="card p-6 space-y-4">
            <div className="flex items-center space-x-4">
              <img
                src={agent.avatar}
                alt={agent.name}
                className="w-16 h-16 rounded-full object-cover"
              />
              <div>
                <h3 className="font-semibold text-lg">{agent.name}</h3>
                <p className="text-primary-600 font-medium">{agent.companyName}</p>
              </div>
            </div>

            <div className="space-y-2 text-gray-600">
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4" />
                <a href={`tel:${agent.phoneNumber}`} className="hover:text-primary-600">
                  {agent.phoneNumber}
                </a>
              </div>

              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4" />
                <a href={`mailto:${agent.email}`} className="hover:text-primary-600">
                  {agent.email}
                </a>
              </div>

              <div className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 mt-1 flex-shrink-0" />
                <span>{agent.address}</span>
              </div>
            </div>

            <div className="pt-4 border-t space-y-3">
              <div className="flex justify-between items-center">
                <button className="btn-outline flex items-center space-x-2">
                  <Building2 className="w-4 h-4" />
                  <span>İlanları Gör</span>
                </button>
                <button 
                  onClick={() => handleSendMessage(agent.id)}
                  className="btn-primary flex items-center space-x-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Mesaj Gönder</span>
                </button>
              </div>
              
              <div className="flex space-x-2">
                <a
                  href={`tel:${agent.phoneNumber}`}
                  className="flex-1 btn-outline text-center flex items-center justify-center space-x-2"
                >
                  <Phone className="w-4 h-4" />
                  <span>Ara</span>
                </a>
                <a
                  href={`mailto:${agent.email}`}
                  className="flex-1 btn-outline text-center flex items-center justify-center space-x-2"
                >
                  <Mail className="w-4 h-4" />
                  <span>E-posta</span>
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* No Results */}
      {filteredAgents.length === 0 && (
        <div className="text-center py-12">
          <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Emlak uzmanı bulunamadı
          </h3>
          <p className="text-gray-500">
            {searchTerm || cityFilter ? 'Filtreleri değiştirerek daha fazla sonuç bulabilirsiniz.' : 'Henüz emlak uzmanı eklenmemiş.'}
          </p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center space-x-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="btn-outline p-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          {getPageNumbers().map(pageNum => (
            <button
              key={pageNum}
              onClick={() => setCurrentPage(pageNum)}
              className={`px-4 py-2 rounded-md transition-colors ${
                currentPage === pageNum
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border'
              }`}
            >
              {pageNum}
            </button>
          ))}
          
          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="btn-outline p-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default AgentDirectory;