import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Link } from 'react-router-dom';
import ButterflyBg from './components/ButterflyBg';
import Navbar from './components/Navbar';
import ReligionSwitcherBar from './components/ReligionSwitcherBar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Offers from './pages/Offers';
import About from './pages/About';
import Contact from './pages/Contact';
import Orders from './pages/Orders';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Payment from './pages/Payment';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import PriceList from './pages/PriceList';
import TermsAndConditions from './pages/TermsAndConditions';
import CustomOrder from './pages/CustomOrder';
import Profile from './pages/Profile';
import GiftClaim from './pages/GiftClaim';
import BottomNavbar from './components/BottomNavbar';
import AnnouncementModal from './components/AnnouncementModal';
import { CartProvider } from './context/CartContext';
import { ReligionProvider, useReligion } from './context/ReligionContext';

const AppLayout = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const [theme] = useState('light');
  const { theme: religionTheme } = useReligion();

  useEffect(() => {
    if (typeof document !== 'undefined') {
      if (isAdminRoute) {
        document.documentElement.setAttribute('data-admin', 'true');
      } else {
        document.documentElement.removeAttribute('data-admin');
      }
    }
  }, [isAdminRoute]);

  return (
    <div className="flex flex-col min-h-screen font-sans">
      <ButterflyBg theme={theme} />
      {!isAdminRoute && (
        <div className="bg-amber-100 text-amber-900 text-center py-2 px-3 text-xs sm:text-sm font-medium transition-colors duration-300">
          {religionTheme.announcementText}{' '}
          <Link to="/offers" className="underline font-bold hover:text-amber-700 transition">
            {religionTheme.announcementLinkText}
          </Link>
        </div>
      )}
      
      {!isAdminRoute && <Navbar />}
      {!isAdminRoute && <ReligionSwitcherBar />}
      
      <main className="flex-grow pb-16 md:pb-0">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/offers" element={<Offers />} />
          <Route path="/claim-gift" element={<GiftClaim />} />
          <Route path="/custom-order" element={<CustomOrder />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/prices" element={<PriceList />} />
          <Route path="/terms" element={<TermsAndConditions />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
        </Routes>
      </main>
      
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <BottomNavbar />}
      {!isAdminRoute && <AnnouncementModal />}
    </div>
  );
};

function App() {
  return (
    <ReligionProvider>
      <CartProvider>
        <Router>
          <AppLayout />
        </Router>
      </CartProvider>
    </ReligionProvider>
  );
}

export default App;
