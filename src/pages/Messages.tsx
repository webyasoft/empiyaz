import { useState, useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { MessageSquare, Send } from 'lucide-react';

const Messages = () => {
  const { getAllUsers } = useAuth();
  const [selectedContact, setSelectedContact] = useState<string | null>(null);
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const [newMessage, setNewMessage] = useState('');
  const [allUsers, setAllUsers] = useState<any[]>([]);

  // Tüm kullanıcıları yükle
  useEffect(() => {
    setAllUsers(getAllUsers());
  }, [getAllUsers]);

  // Check if we have a contact parameter in the URL
  useEffect(() => {
    const contactId = searchParams.get('contact');
    if (contactId) {
      setSelectedContact(contactId);
    }
  }, [searchParams]);

  // İlan sahibi bilgilerini al
  const getContactInfo = (contactId: string) => {
    // Kayıtlı kullanıcılardan ara
    const user = allUsers.find(u => u.id === contactId);
    if (user) {
      return {
        id: user.id,
        name: user.name,
        lastMessage: 'İlan hakkında bilgi almak istiyorum',
        time: 'Yeni',
        unread: 0,
        avatar: user.avatar,
        companyName: user.companyName
      };
    }
    
    // Son olarak mevcut kişiler listesinde ara
    const contact = contacts.find(c => c.id === contactId);
    if (contact) return contact;
    
    return null;
  };

  const contacts = [
    { id: '3', name: 'Mehmet Kaya', lastMessage: 'Merhaba, ilan hakkında bilgi alabilir miyim?', time: '10:30', unread: 2 },
    { id: '4', name: 'Zeynep Yıldız', lastMessage: 'Teşekkürler, yarın görüşelim.', time: '09:15', unread: 0 },
    { id: '5', name: 'Ali Öztürk', lastMessage: 'Fiyatta pazarlık payı var mı?', time: 'Dün', unread: 1 },
  ];

  // Get the selected contact's name for display
  const getSelectedContactName = () => {
    if (!selectedContact) return null;
    
    // First check in our contacts list
    const contact = contacts.find(c => c.id === selectedContact);
    if (contact) return contact.name;
    
    // If not found in contacts, check in registered users
    const user = allUsers.find(u => u.id === selectedContact);
    if (user) return user.name;
    
    return 'Bilinmeyen Kullanıcı';
  };

  return (
    <div className="h-[calc(100vh-2rem)] -mt-6 -mx-8 bg-white">
      <div className="h-full flex">
        {/* Contacts sidebar */}
        <div className="w-80 border-r">
          <div className="p-4 border-b">
            <h1 className="text-xl font-semibold">Mesajlar</h1>
          </div>
          <div className="overflow-y-auto h-[calc(100%-4rem)]">
            {contacts.map((contact) => (
              <button
                key={contact.id}
                className={`w-full p-4 text-left hover:bg-gray-50 flex items-start space-x-3 ${
                  selectedContact === contact.id ? 'bg-primary-50' : ''
                }`}
                onClick={() => setSelectedContact(contact.id)}
              >
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <MessageSquare className="w-5 h-5 text-primary-600" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-medium truncate">{contact.name}</p>
                    <p className="text-sm text-gray-500">{contact.time}</p>
                  </div>
                  <p className="text-sm text-gray-600 truncate">{contact.lastMessage}</p>
                </div>
                {contact.unread > 0 && (
                  <div className="flex-shrink-0">
                    <span className="inline-flex items-center justify-center w-5 h-5 bg-primary-600 text-white text-xs rounded-full">
                      {contact.unread}
                    </span>
                  </div>
                )}
              </button>
            ))}
            
            {/* Show new contact if it's not in the existing contacts list */}
            {selectedContact && !contacts.find(c => c.id === selectedContact) && getContactInfo(selectedContact) && (
              <button
                className="w-full p-4 text-left bg-green-50 border-l-4 border-green-400 flex items-start space-x-3"
                onClick={() => setSelectedContact(selectedContact)}
              >
                <div className="flex-shrink-0">
                  <img
                    src={getContactInfo(selectedContact)?.avatar || 'https://randomuser.me/api/portraits/men/1.jpg'}
                    alt={getContactInfo(selectedContact)?.name}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-medium truncate text-green-800">{getContactInfo(selectedContact)?.name}</p>
                    <p className="text-sm text-green-600">İlan Sahibi</p>
                  </div>
                  <p className="text-sm text-green-600 truncate">{getContactInfo(selectedContact)?.companyName}</p>
                </div>
              </button>
            )}
          </div>
        </div>

        {/* Chat area */}
        <div className="flex-1 flex flex-col">
          {selectedContact ? (
            <>
              <div className="p-4 border-b">
                <h2 className="font-semibold">
                  {getSelectedContactName()}
                </h2>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                {/* Welcome message for new conversations */}
                {selectedContact && !contacts.find(c => c.id === selectedContact) && getContactInfo(selectedContact) && (
                  <div className="text-center py-8">
                    <div className="bg-green-50 rounded-lg p-6 max-w-md mx-auto border border-green-200">
                      <img
                        src={getContactInfo(selectedContact)?.avatar || 'https://randomuser.me/api/portraits/men/1.jpg'}
                        alt={getContactInfo(selectedContact)?.name}
                        className="w-16 h-16 rounded-full mx-auto mb-4 object-cover border-2 border-green-200"
                      />
                      <h3 className="font-semibold text-green-900 mb-2">
                        {getContactInfo(selectedContact)?.name} ile yeni konuşma
                      </h3>
                      <p className="text-green-700 text-sm mb-2">
                        {getContactInfo(selectedContact)?.companyName}
                      </p>
                      <p className="text-green-600 text-sm">
                        İlan hakkında sorularınızı sorabilir ve detaylı bilgi alabilirsiniz. 
                        Bu kişi ile daha önce mesajlaşmadınız.
                      </p>
                    </div>
                  </div>
                )}
                {/* Existing chat messages would go here for existing contacts */}
              </div>
              <div className="p-4 border-t">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Mesajınızı yazın..."
                    className="flex-1 form-input"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && newMessage.trim()) {
                        // Mesaj gönderme işlemi burada yapılacak
                        setNewMessage('');
                      }
                    }}
                  />
                  <button 
                    className="btn-primary px-4"
                    onClick={() => {
                      if (newMessage.trim()) {
                        // Mesaj gönderme işlemi burada yapılacak
                        setNewMessage('');
                      }
                    }}
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Sohbet başlatmak için bir kişi seçin
                </h3>
                <p className="text-gray-500">
                  Sol taraftan bir kişi seçerek mesajlaşmaya başlayabilirsiniz.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages;