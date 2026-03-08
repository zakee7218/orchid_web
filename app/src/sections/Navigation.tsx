import { useState, useEffect } from 'react';
import { ShoppingCart, Menu, X, Flower2, User } from 'lucide-react';
import { useRestaurant } from '@/store/RestaurantContext';

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'Menu', href: '#full-menu' },
  { label: 'About', href: '#about' },
  { label: 'Reviews', href: '#testimonials' },
  { label: 'Contact', href: '#contact' },
];

export default function Navigation() {
  const { cartCount, setIsCartOpen, setCurrentView, showAnnouncement, notices, user, logout } = useRestaurant();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const activeNotices = notices.filter(n => n.active);
  const hasAnnouncement = showAnnouncement && activeNotices.length > 0;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (href: string) => {
    setCurrentView('menu');
    setIsMobileMenuOpen(false);

    setTimeout(() => {
      const element = document.querySelector(href);
      if (element) {
        const navHeight = 80; // approximate height of the sticky nav
        const elementPosition = element.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({
          top: elementPosition - navHeight,
          behavior: 'smooth'
        });
      }
    }, 10);
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      logout();
    }
  };

  return (
    <>
      <nav
        className={`fixed left-0 right-0 z-50 transition-all duration-500 ${isScrolled
          ? 'top-0 bg-[#0a0a0a]/95 backdrop-blur-xl shadow-lg shadow-black/20'
          : `${hasAnnouncement ? 'top-[44px]' : 'top-0'} bg-gradient-to-b from-[#0a0a0a]/80 to-transparent backdrop-blur-[2px]`
          }`}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('#home');
              }}
              className="flex items-center gap-3 group"
            >
              <Flower2 className="w-8 h-8 text-[#5b1a57] transition-transform duration-300 group-hover:rotate-12 flex-shrink-0" />
              <span className="font-script text-3xl md:text-4xl text-white leading-none pt-1">
                Orchid
              </span>
            </a>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(link.href);
                  }}
                  className="relative text-sm font-medium text-white/80 hover:text-white transition-colors group"
                >
                  {link.label}
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#5b1a57] transition-all duration-300 group-hover:w-full" />
                </a>
              ))}
              {user && (
                <button
                  onClick={() => setCurrentView('orders')}
                  className="relative text-sm font-medium text-white/80 hover:text-white transition-colors group"
                >
                  Orders
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#5b1a57] transition-all duration-300 group-hover:w-full" />
                </button>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-4">
              {/* Cart Button */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#5b1a57] text-white text-xs font-bold rounded-full flex items-center justify-center animate-bounce-in">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* User Context */}
              {user ? (
                <button
                  onClick={handleLogout}
                  className="hidden md:flex items-center gap-2 text-white hover:text-white/80 text-sm font-medium transition-colors"
                >
                  <User className="w-5 h-5" />
                  Logout
                </button>
              ) : (
                <button
                  onClick={() => setCurrentView('login')}
                  className="hidden md:flex items-center gap-2 text-white hover:text-white/80 text-sm font-medium transition-colors"
                >
                  <User className="w-5 h-5" />
                  Login
                </button>
              )}

              {/* Order Now Button */}
              <button
                onClick={() => scrollToSection('#full-menu')}
                className="hidden md:block bg-[#5b1a57] hover:bg-[#3d0f3a] text-white px-5 py-2 rounded-lg font-medium text-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#5b1a57]/30"
              >
                Order Now
              </button>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                {isMobileMenuOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div
        className={`fixed inset-0 z-30 md:hidden transition-all duration-500 ${isMobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
          }`}
      >
        <div
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
        <div
          className={`absolute top-20 left-4 right-4 bg-[#171717] rounded-2xl p-6 shadow-2xl transition-all duration-500 ${isMobileMenuOpen
            ? 'translate-y-0 opacity-100'
            : '-translate-y-10 opacity-0'
            }`}
        >
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(link.href);
                }}
                className="text-lg font-medium text-white/80 hover:text-white py-2 border-b border-white/10 transition-colors"
              >
                {link.label}
              </a>
            ))}

            {user && (
              <button
                onClick={() => {
                  setCurrentView('orders');
                  setIsMobileMenuOpen(false);
                }}
                className="text-left text-lg font-medium text-white/80 hover:text-white py-2 border-b border-white/10 transition-colors"
              >
                Orders
              </button>
            )}

            {user ? (
              <button
                onClick={() => {
                  if (window.confirm('Are you sure you want to log out?')) {
                    logout();
                    setIsMobileMenuOpen(false);
                  }
                }}
                className="text-left text-lg font-medium text-white/80 hover:text-white py-2 border-b border-white/10 transition-colors"
              >
                Logout
              </button>
            ) : (
              <button
                onClick={() => {
                  setCurrentView('login');
                  setIsMobileMenuOpen(false);
                }}
                className="text-left text-lg font-medium text-white/80 hover:text-white py-2 border-b border-white/10 transition-colors"
              >
                Login
              </button>
            )}
            <button
              onClick={() => scrollToSection('#full-menu')}
              className="mt-4 bg-[#5b1a57] hover:bg-[#3d0f3a] text-white px-5 py-3 rounded-lg font-medium transition-colors"
            >
              Order Now
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
