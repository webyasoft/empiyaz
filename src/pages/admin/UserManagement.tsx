import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useProperty } from '../../hooks/useProperty';
import { Navigate } from 'react-router-dom';
import { 
  Users, 
  UserPlus, 
  UserCheck, 
  UserX, 
  Shield, 
  Mail, 
  Phone, 
  Building2,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  AlertTriangle
} from 'lucide-react';

const UserManagement = () => {
  const { isAdmin } = useAuth();
  const { getAllUsers } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'PENDING' | 'SUSPENDED'>('ALL');
  const [showAddUserForm, setShowAddUserForm] = useState(false);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    phoneNumber: '',
    companyName: '',
    isAdmin: false,
    status: 'PENDING' as 'ACTIVE' | 'PENDING' | 'SUSPENDED'
  });

  // Kullanıcıları yükle
  useEffect(() => {
    const loadedUsers = getAllUsers();
    setUsers(loadedUsers);
  }, [getAllUsers]);

  const filteredUsers = users.filter(user => {
    let matches = true;
    
    if (searchTerm) {
      matches = matches && (
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.companyName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (statusFilter !== 'ALL') {
      const userStatus = (user as any).status || 'ACTIVE';
      matches = matches && userStatus === statusFilter;
    }
    
    return matches;
  });

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const user = {
        ...newUser,
        id: `user-${Date.now()}`,
        password: 'temp123',
        avatar: `https://randomuser.me/api/portraits/${Math.random() > 0.5 ? 'men' : 'women'}/${Math.floor(Math.random() * 50)}.jpg`,
        status: newUser.status
      };

      const updatedUsers = [...users, user as any];
      setUsers(updatedUsers);
      localStorage.setItem('registeredUsers', JSON.stringify(updatedUsers));
      setShowAddUserForm(false);
      setNewUser({
        name: '',
        email: '',
        phoneNumber: '',
        companyName: '',
        isAdmin: false,
        status: 'PENDING'
      });
      
      alert('Kullanıcı başarıyla eklendi!');
    } catch (error) {
      console.error('Failed to add user:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveUser = (userId: string) => {
    const updatedUsers = users.map(user => 
      user.id === userId 
        ? { ...user, status: 'ACTIVE' } as any
        : user
    );
    setUsers(updatedUsers);
    localStorage.setItem('registeredUsers', JSON.stringify(updatedUsers));
    alert('Kullanıcı onaylandı!');
  };

  const handleSuspendUser = (userId: string) => {
    if (confirm('Bu kullanıcıyı askıya almak istediğinizden emin misiniz?')) {
      const updatedUsers = users.map(user => 
        user.id === userId 
          ? { ...user, status: 'SUSPENDED' } as any
          : user
      );
      setUsers(updatedUsers);
      localStorage.setItem('registeredUsers', JSON.stringify(updatedUsers));
      alert('Kullanıcı askıya alındı!');
    }
  };

  const handleDeleteUser = (userId: string) => {
    if (confirm('Bu kullanıcıyı kalıcı olarak silmek istediğinizden emin misiniz?')) {
      const updatedUsers = users.filter(user => user.id !== userId);
      setUsers(updatedUsers);
      localStorage.setItem('registeredUsers', JSON.stringify(updatedUsers));
      alert('Kullanıcı silindi!');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Aktif
          </span>
        );
      case 'PENDING':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Onay Bekliyor
          </span>
        );
      case 'SUSPENDED':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            <XCircle className="w-3 h-3 mr-1" />
            Askıda
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Aktif
          </span>
        );
    }
  };

  const pendingUsersCount = users.filter(u => (u as any).status === 'PENDING').length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center">
            <Users className="w-8 h-8 mr-3 text-primary-600" />
            Kullanıcı Yönetimi
          </h1>
          <p className="text-gray-600 mt-1">
            Toplam {filteredUsers.length} kullanıcı
            {pendingUsersCount > 0 && (
              <span className="ml-2 bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-sm font-medium">
                {pendingUsersCount} onay bekliyor
              </span>
            )}
          </p>
        </div>
        <button 
          onClick={() => setShowAddUserForm(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <UserPlus className="w-4 h-4" />
          <span>Yeni Kullanıcı Ekle</span>
        </button>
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
              className="form-input"
              placeholder="İsim, e-posta veya firma adı..."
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
              onChange={(e) => setStatusFilter(e.target.value as any)}
            >
              <option value="ALL">Tüm Durumlar</option>
              <option value="ACTIVE">Aktif</option>
              <option value="PENDING">Onay Bekliyor</option>
              <option value="SUSPENDED">Askıda</option>
            </select>
          </div>
        </div>
      </div>

      {/* Add User Form Modal */}
      {showAddUserForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold">Yeni Kullanıcı Ekle</h2>
              <button 
                onClick={() => setShowAddUserForm(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleAddUser} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="form-label">Ad Soyad</label>
                  <input
                    type="text"
                    id="name"
                    className="form-input"
                    value={newUser.name}
                    onChange={(e) => setNewUser(prev => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="email" className="form-label">E-posta</label>
                  <input
                    type="email"
                    id="email"
                    className="form-input"
                    value={newUser.email}
                    onChange={(e) => setNewUser(prev => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="phoneNumber" className="form-label">Telefon</label>
                  <input
                    type="tel"
                    id="phoneNumber"
                    className="form-input"
                    value={newUser.phoneNumber}
                    onChange={(e) => setNewUser(prev => ({ ...prev, phoneNumber: e.target.value }))}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="companyName" className="form-label">Firma Adı</label>
                  <input
                    type="text"
                    id="companyName"
                    className="form-input"
                    value={newUser.companyName}
                    onChange={(e) => setNewUser(prev => ({ ...prev, companyName: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="status" className="form-label">Durum</label>
                  <select
                    id="status"
                    className="form-select"
                    value={newUser.status}
                    onChange={(e) => setNewUser(prev => ({ ...prev, status: e.target.value as any }))}
                  >
                    <option value="PENDING">Onay Bekliyor</option>
                    <option value="ACTIVE">Aktif</option>
                    <option value="SUSPENDED">Askıda</option>
                  </select>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isAdmin"
                    className="form-checkbox"
                    checked={newUser.isAdmin}
                    onChange={(e) => setNewUser(prev => ({ ...prev, isAdmin: e.target.checked }))}
                  />
                  <label htmlFor="isAdmin" className="ml-2 text-sm text-gray-700">
                    Yönetici yetkisi ver
                  </label>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddUserForm(false)}
                  className="btn-outline"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={loading}
                >
                  {loading ? 'Ekleniyor...' : 'Kullanıcı Ekle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Kullanıcı
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  İletişim
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Yetki
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Durum
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  İşlemler
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredUsers.map((user) => {
                const userStatus = (user as any).status || 'ACTIVE';
                
                return (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{user.name}</div>
                          <div className="text-sm text-gray-500">{user.companyName}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="space-y-1">
                        <div className="flex items-center text-sm text-gray-900">
                          <Mail className="w-4 h-4 mr-2 text-gray-400" />
                          {user.email}
                        </div>
                        <div className="flex items-center text-sm text-gray-500">
                          <Phone className="w-4 h-4 mr-2 text-gray-400" />
                          {user.phoneNumber}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {user.isAdmin ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                            <Shield className="w-3 h-3 mr-1" />
                            Yönetici
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            <Building2 className="w-3 h-3 mr-1" />
                            Emlak Uzmanı
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(userStatus)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        {userStatus === 'PENDING' && (
                          <button
                            onClick={() => handleApproveUser(user.id)}
                            className="text-green-600 hover:text-green-900"
                            title="Onayla"
                          >
                            <UserCheck className="w-4 h-4" />
                          </button>
                        )}
                        
                        {userStatus === 'ACTIVE' && (
                          <button
                            onClick={() => handleSuspendUser(user.id)}
                            className="text-yellow-600 hover:text-yellow-900"
                            title="Askıya Al"
                          >
                            <UserX className="w-4 h-4" />
                          </button>
                        )}
                        
                        {userStatus === 'SUSPENDED' && (
                          <button
                            onClick={() => handleApproveUser(user.id)}
                            className="text-green-600 hover:text-green-900"
                            title="Aktif Et"
                          >
                            <UserCheck className="w-4 h-4" />
                          </button>
                        )}
                        
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Sil"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Kullanıcı bulunamadı
            </h3>
            <p className="text-gray-500">
              {searchTerm || statusFilter !== 'ALL' ? 'Filtreleri değiştirerek daha fazla sonuç bulabilirsiniz.' : 'Henüz kullanıcı eklenmemiş.'}
            </p>
          </div>
        )}
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-blue-100 text-sm">Toplam Kullanıcı</div>
              <div className="text-3xl font-bold">{users.length}</div>
            </div>
            <Users className="w-8 h-8 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-green-100 text-sm">Aktif Kullanıcı</div>
              <div className="text-3xl font-bold">
                {users.filter(u => (u as any).status !== 'SUSPENDED').length}
              </div>
            </div>
            <UserCheck className="w-8 h-8 text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-yellow-100 text-sm">Onay Bekliyor</div>
              <div className="text-3xl font-bold">{pendingUsersCount}</div>
            </div>
            <AlertTriangle className="w-8 h-8 text-yellow-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-purple-100 text-sm">Yönetici</div>
              <div className="text-3xl font-bold">
                {users.filter(u => u.isAdmin).length}
              </div>
            </div>
            <Shield className="w-8 h-8 text-purple-200" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;