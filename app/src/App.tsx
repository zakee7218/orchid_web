import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { RestaurantProvider } from './store/RestaurantContext';
import { navigationConfig, siteConfig } from './config';

// Storefront sections
import AnnouncementBar from './sections/AnnouncementBar';
import Navigation from './sections/Navigation';
import Hero from './sections/Hero';
import MenuCategories from './sections/MenuCategories';
import FeaturedDishes from './sections/FeaturedDishes';
import FullMenu from './sections/FullMenu';
import CartSidebar from './sections/CartSidebar';
import Checkout from './sections/Checkout';
import Payment from './sections/Payment';
import About from './sections/About';
import Testimonials from './sections/Testimonials';
import Contact from './sections/Contact';
import Footer from './sections/Footer';
import UserAuth from './sections/UserAuth';
import OrdersView from './sections/OrdersView';

// Admin pages
import AdminLogin from './sections/AdminLogin';
import Admin from './sections/Admin';
import EditMenuItem from './sections/EditMenuItem';
import ProtectedRoute from './components/ProtectedRoute';

// Context hook
import { useRestaurant } from './store/RestaurantContext';

gsap.registerPlugin(ScrollTrigger);

// Main storefront
function StoreFront() {
  const { currentView } = useRestaurant();
  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize scroll animations
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.reveal-section').forEach((section) => {
        gsap.fromTo(
          section,
          { opacity: 0, y: 50 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              toggleActions: 'play none none none',
            },
          }
        );
      });
    }, mainRef);
    return () => ctx.revert();
  }, []);

  return (
    <div className="relative bg-[#0a0a0a] min-h-screen overflow-x-hidden">
      <div className="grain-overlay" />
      <CartSidebar />
      <main ref={mainRef} className="relative">
        {currentView === 'menu' && (
          <>
            <AnnouncementBar />
            <Navigation />
            <Hero />
            <MenuCategories />
            <FeaturedDishes />
            <FullMenu />
            <About />
            <Testimonials />
            <Contact />
            <Footer />
          </>
        )}
        {currentView === 'checkout' && <Checkout />}
        {currentView === 'payment' && <Payment />}
        {currentView === 'login' && <UserAuth />}
        {currentView === 'orders' && <OrdersView />}
      </main>
    </div>
  );
}

function App() {
  const appTitle =
    (navigationConfig.logo
      ? `${navigationConfig.logo}${navigationConfig.logoAccent || ''}`
      : siteConfig.title) || 'Orchid Restaurant';

  useEffect(() => {
    document.title = appTitle;
  }, [appTitle]);

  return (
    <RestaurantProvider>
      <BrowserRouter>
        <Routes>
          {/* Public storefront */}
          <Route path="/" element={<StoreFront />} />

          {/* Admin auth */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Protected admin routes */}
          <Route path="/admin" element={<ProtectedRoute><Admin /></ProtectedRoute>} />
          <Route path="/admin/edit/:id" element={<ProtectedRoute><EditMenuItem /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </RestaurantProvider>
  );
}

export default App;
