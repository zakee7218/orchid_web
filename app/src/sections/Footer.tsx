import { Flower2, Instagram, Facebook, Twitter, ArrowUp } from 'lucide-react';
import { useRestaurant } from '@/store/RestaurantContext';

const footerLinks = {
  menu: [
    { label: 'Sri Lankan', href: '#menu' },
    { label: 'Seafood', href: '#menu' },
    { label: 'Vegetarian', href: '#menu' },
    { label: 'Desserts', href: '#menu' },
  ],
  company: [
    { label: 'About Us', href: '#about' },
    { label: 'Our Story', href: '#about' },
    { label: 'Careers', href: '#' },
    { label: 'Contact', href: '#contact' },
  ],
  support: [
    { label: 'FAQs', href: '#' },
    { label: 'Delivery Info', href: '#' },
    { label: 'Privacy Policy', href: '#' },
    { label: 'Terms of Service', href: '#' },
  ],
};

const socialLinks = [
  { icon: Instagram, href: '#', label: 'Instagram' },
  { icon: Facebook, href: '#', label: 'Facebook' },
  { icon: Twitter, href: '#', label: 'Twitter' },
];

export default function Footer() {
  const { setSelectedCategory } = useRestaurant();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMenuCategoryClick = (label: string, event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();

    const labelToCategory: Record<string, string> = {
      'Sri Lankan': 'sri-lankan',
      Seafood: 'seafood',
      Vegetarian: 'vegetarian',
      Desserts: 'desserts',
    };

    const categoryId = labelToCategory[label] || 'all';
    setSelectedCategory(categoryId);

    const menuSection = document.querySelector('#full-menu');
    if (menuSection) {
      menuSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-[#0a0a0a] border-t border-white/5">
      {/* Main Footer */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <a href="#home" className="flex items-center gap-3 mb-4">
              <Flower2 className="w-8 h-8 text-[#5b1a57]" />
              <span className="font-script text-3xl text-white">
                Orchid
              </span>
            </a>
            <p className="text-white/50 text-sm leading-relaxed mb-6">
              Experience culinary excellence in the heart of Badulla. 
              Authentic flavors, fresh ingredients, unforgettable dining.
            </p>
            {/* Social Links */}
            <div className="flex gap-3">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    className="w-10 h-10 bg-white/5 hover:bg-[#5b1a57] rounded-lg flex items-center justify-center transition-all duration-300 hover:scale-110"
                    aria-label={social.label}
                  >
                    <Icon className="w-5 h-5" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Menu Links */}
          <div>
            <h4 className="font-display font-bold text-white mb-4">Menu</h4>
            <ul className="space-y-3">
              {footerLinks.menu.map((link) => (
                <li key={link.label}>
                  <a
                    href="#full-menu"
                    onClick={(e) => handleMenuCategoryClick(link.label, e)}
                    className="text-white/50 hover:text-[#5b1a57] text-sm transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="font-display font-bold text-white mb-4">Company</h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-white/50 hover:text-[#5b1a57] text-sm transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h4 className="font-display font-bold text-white mb-4">Support</h4>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-white/50 hover:text-[#5b1a57] text-sm transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/5">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-white/40 text-sm">
              © {new Date().getFullYear()} Orchid Restaurant. All rights reserved.
            </p>
            <button
              onClick={scrollToTop}
              className="flex items-center gap-2 text-white/40 hover:text-red-500 text-sm transition-colors group"
            >
              Back to top
              <span className="w-8 h-8 bg-white/5 group-hover:bg-red-600 rounded-full flex items-center justify-center transition-colors">
                <ArrowUp className="w-4 h-4" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
