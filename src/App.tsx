import { Routes, Route } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/Dashboard';
import Properties from './pages/Properties';
import PropertyDetail from './pages/PropertyDetail';
import NewProperty from './pages/NewProperty';
import PropertyEdit from './pages/PropertyEdit';
import Messages from './pages/Messages';
import Statistics from './pages/Statistics';
import MapView from './pages/MapView';
import Requests from './pages/Requests';
import PriceEstimation from './pages/PriceEstimation';
import SaleNotifications from './pages/SaleNotifications';
import AgentDirectory from './pages/AgentDirectory';
import Profile from './pages/Profile';
import Support from './pages/Support';
import Announcements from './pages/Announcements';
import NotFound from './pages/NotFound';
import AddressManagement from './pages/admin/AddressManagement';
import UserManagement from './pages/admin/UserManagement';
import PropertyManagement from './pages/admin/PropertyManagement';
import PublicProperties from './pages/PublicProperties';
import ExchangeOffers from './pages/ExchangeOffers';
import AuctionBids from './pages/AuctionBids';
import SharedSaleOffers from './pages/SharedSaleOffers';
import PageView from './pages/PageView';
import PageManagement from './pages/admin/PageManagement';
import Footer from './components/Footer';

function App() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1">
        <Routes>
          {/* Public routes */}
          <Route path="/properties/public" element={<PublicProperties />} />
          <Route path="/sayfa/:slug" element={<PageView />} />

          {/* Auth routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          {/* Protected routes */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/properties" element={<Properties />} />
            <Route path="/properties/new" element={<NewProperty />} />
            <Route path="/properties/edit/:id" element={<PropertyEdit />} />
            <Route path="/properties/:id" element={<PropertyDetail />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/statistics" element={<Statistics />} />
            <Route path="/map" element={<MapView />} />
            <Route path="/requests" element={<Requests />} />
            <Route path="/price-estimation" element={<PriceEstimation />} />
            <Route path="/sale-notifications" element={<SaleNotifications />} />
            <Route path="/exchange-offers" element={<ExchangeOffers />} />
            <Route path="/auction-bids" element={<AuctionBids />} />
            <Route path="/shared-sale-offers" element={<SharedSaleOffers />} />
            <Route path="/agent-directory" element={<AgentDirectory />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/support" element={<Support />} />
            <Route path="/announcements" element={<Announcements />} />
            
            {/* Admin routes */}
            <Route path="/admin/pages" element={<PageManagement />} />
            <Route path="/admin/users" element={<UserManagement />} />
            <Route path="/admin/properties" element={<PropertyManagement />} />
            <Route path="/admin/addresses" element={<AddressManagement />} />
          </Route>

          {/* 404 route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      
      {/* Footer - sadece public sayfalar ve ana layout'ta göster */}
      <Footer />
    </div>
  );
}

export default App;