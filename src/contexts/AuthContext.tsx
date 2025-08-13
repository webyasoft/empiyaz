import { createContext, useState, useCallback, useEffect, ReactNode } from 'react';

// Update mock users
export const MOCK_USERS = [
  {
    id: 'admin-1',
    name: 'Sistem Yöneticisi',
    email: 'admin@webyasoft.com',
    password: 'webyasoft2024!',
    phoneNumber: '(312) 123-4567',
    companyName: 'Webyasoft',
    avatar: 'https://randomuser.me/api/portraits/men/50.jpg',
    isAdmin: true
  },
  {
    id: 'test-user-1',
    name: 'Test Kullanıcı',
    email: 'test@emlak.com',
    password: 'test123',
    phoneNumber: '(555) 999-8888',
    companyName: 'Test Emlak',
    avatar: 'https://randomuser.me/api/portraits/men/25.jpg',
    isAdmin: false
  },
];

type User = {
  id: string;
  name: string;
  email: string;
  password: string;
  phoneNumber: string;
  companyName: string;
  avatar: string;
  isAdmin: boolean;
};

type AuthContextType = {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: Omit<User, 'id' | 'avatar' | 'isAdmin'>) => Promise<void>;
  updateProfile: (userData: Partial<User>) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;
  getAllUsers: () => User[];
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [registeredUsers, setRegisteredUsers] = useState<User[]>([]);

  // Check for saved session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    const savedRegisteredUsers = localStorage.getItem('registeredUsers');
    
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        localStorage.removeItem('currentUser');
      }
    }
    
    if (savedRegisteredUsers) {
      try {
        setRegisteredUsers(JSON.parse(savedRegisteredUsers));
      } catch (error) {
        localStorage.removeItem('registeredUsers');
      }
    } else {
      // İlk kurulum - sadece admin kullanıcısını ekle
      const initialUsers = [...MOCK_USERS];
      setRegisteredUsers(initialUsers);
      localStorage.setItem('registeredUsers', JSON.stringify(initialUsers));
    }
    
    setLoading(false);
  }, []);

  // Kayıtlı kullanıcıları localStorage'a kaydet
  useEffect(() => {
    if (registeredUsers.length > 0) {
      localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));
    }
  }, [registeredUsers]);

  const login = useCallback(async (email: string, password: string) => {
    // Simulate API call
    const mockUser = registeredUsers.find(u => u.email === email && u.password === password);
    if (mockUser) {
      const userWithoutPassword = { ...mockUser };
      delete (userWithoutPassword as any).password;
      setUser(userWithoutPassword);
      localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
    } else {
      throw new Error('Invalid credentials');
    }
  }, [registeredUsers]);

  const register = useCallback(async (userData: Omit<User, 'id' | 'avatar' | 'isAdmin'>) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // E-posta kontrolü
    if (registeredUsers.find(u => u.email === userData.email)) {
      throw new Error('Bu e-posta adresi zaten kayıtlı');
    }
    
    const newUser: User = {
      ...userData,
      id: `user-${Date.now()}`,
      avatar: `https://randomuser.me/api/portraits/men/${Math.floor(Math.random() * 50)}.jpg`,
      isAdmin: false
    };
    
    setRegisteredUsers(prev => [...prev, newUser]);
    const userWithoutPassword = { ...newUser };
    delete (userWithoutPassword as any).password;
    setUser(userWithoutPassword);
    localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
  }, [registeredUsers]);

  const updateProfile = useCallback(async (userData: Partial<User>) => {
    if (!user) return;
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const updatedUser = { ...user, ...userData };
    setUser(updatedUser);
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
  }, [user]);
  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('currentUser');
  }, []);

  const getAllUsers = useCallback(() => {
    return registeredUsers;
  }, [registeredUsers]);

  const value = {
    user,
    login,
    register,
    updateProfile,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.isAdmin || false,
    loading,
    getAllUsers
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;