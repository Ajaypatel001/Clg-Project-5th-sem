import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import AppShell from './layouts/AppShell';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import SoilPage from './pages/SoilPage';
import WeatherPage from './pages/WeatherPage';
import IrrigationPage from './pages/IrrigationPage';
import MandiPage from './pages/MandiPage';
import SeedPage from './pages/SeedPage';
import ChatbotPage from './pages/ChatbotPage';
import CommunityPage from './pages/CommunityPage';
import ChatPage from './pages/ChatPage';
import FarmerProfile from './pages/FarmerProfile';
import FarmerGroups from './pages/FarmerGroups';
import FarmsPage from './pages/FarmsPage';
import AlertsPage from './pages/AlertsPage';
import MarketHistoryPage from './pages/MarketHistoryPage';
import CropDiseasesPage from './pages/CropDiseasesPage';
import SocialFeedPage from './pages/SocialFeedPage';
import SeedMarketplacePage from './pages/SeedMarketplacePage';
import MyOrdersPage from './pages/MyOrdersPage';
import CropManagementPage from './pages/CropManagementPage';
import GovPortalPage from './pages/GovPortalPage';
import NotificationsPage from './pages/NotificationsPage';
import FertilizerBookingPage from './pages/FertilizerBookingPage';
import WheatSellingPage from './pages/WheatSellingPage';
import PaymentsPage from './pages/PaymentsPage';
import Footer from './components/Footer';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <LanguageProvider>
          <Router>
            <AppShell>
              <div className="min-h-[calc(100vh-4rem)] flex flex-col">
                <div className="flex-grow">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/profile" element={<Profile />} />
                    
                    {/* Protected Routes - require completed profile */}
                    <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                    <Route path="/admin" element={<ProtectedRoute requireAdmin><Admin /></ProtectedRoute>} />
                    <Route path="/soil" element={<ProtectedRoute><SoilPage /></ProtectedRoute>} />
                    <Route path="/weather" element={<ProtectedRoute><WeatherPage /></ProtectedRoute>} />
                    <Route path="/irrigation" element={<ProtectedRoute><IrrigationPage /></ProtectedRoute>} />
                    <Route path="/mandi" element={<ProtectedRoute><MandiPage /></ProtectedRoute>} />
                    <Route path="/seed" element={<ProtectedRoute><SeedPage /></ProtectedRoute>} />
                    <Route path="/chatbot" element={<ProtectedRoute><ChatbotPage /></ProtectedRoute>} />
                    <Route path="/community" element={<ProtectedRoute><CommunityPage /></ProtectedRoute>} />
                    <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
                    <Route path="/farmer/:id" element={<ProtectedRoute><FarmerProfile /></ProtectedRoute>} />
                    <Route path="/groups" element={<ProtectedRoute><FarmerGroups /></ProtectedRoute>} />
                    <Route path="/farms" element={<ProtectedRoute><FarmsPage /></ProtectedRoute>} />
                    <Route path="/alerts" element={<ProtectedRoute><AlertsPage /></ProtectedRoute>} />
                    <Route path="/market-history" element={<ProtectedRoute><MarketHistoryPage /></ProtectedRoute>} />
                    <Route path="/crop-diseases" element={<ProtectedRoute><CropDiseasesPage /></ProtectedRoute>} />

                    {/* New Smart Agriculture Platform Modules */}
                    <Route path="/feed" element={<ProtectedRoute><SocialFeedPage /></ProtectedRoute>} />
                    <Route path="/marketplace" element={<ProtectedRoute><SeedMarketplacePage /></ProtectedRoute>} />
                    <Route path="/orders" element={<ProtectedRoute><MyOrdersPage /></ProtectedRoute>} />
                    <Route path="/crop-management" element={<ProtectedRoute><CropManagementPage /></ProtectedRoute>} />
                    <Route path="/gov-portal" element={<ProtectedRoute><GovPortalPage /></ProtectedRoute>} />
                    <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
                    <Route path="/fertilizers" element={<ProtectedRoute><FertilizerBookingPage /></ProtectedRoute>} />
                    <Route path="/wheat-selling" element={<ProtectedRoute><WheatSellingPage /></ProtectedRoute>} />
                    <Route path="/payments" element={<ProtectedRoute><PaymentsPage /></ProtectedRoute>} />
                  </Routes>
                </div>
                <Footer />
              </div>
            </AppShell>
          </Router>
        </LanguageProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
