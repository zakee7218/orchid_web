import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Search, Filter, Plus, Minus, ShoppingCart } from 'lucide-react';
import { useRestaurant } from '@/store/RestaurantContext';

gsap.registerPlugin(ScrollTrigger);

const categories = [
  { id: 'all', name: 'All Items' },
  { id: 'sri-lankan', name: 'Sri Lankan' },
  { id: 'seafood', name: 'Seafood' },
  { id: 'vegetarian', name: 'Vegetarian' },
  { id: 'desserts', name: 'Desserts' },
  { id: 'beverages', name: 'Beverages' },
];

const sortOptions = [
  { id: 'popular', name: 'Most Popular' },
  { id: 'price-low', name: 'Price: Low to High' },
  { id: 'price-high', name: 'Price: High to Low' },
];

export default function FullMenu() {
  const { menuItems, addToCart, cart, updateQuantity, setIsCartOpen, selectedCategory, setSelectedCategory } = useRestaurant();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [addedItems, setAddedItems] = useState<Set<string>>(new Set());
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  // Filter and sort items
  const filteredItems = menuItems
    .filter((item) => {
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch && item.available;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (a.popular && !b.popular) return -1;
      if (!a.popular && b.popular) return 1;
      return 0;
    });

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        gridRef.current?.children || [],
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 70%',
            toggleActions: 'play none none none',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [filteredItems]);

  const handleAddToCart = (item: typeof menuItems[0]) => {
    addToCart(item);
    setAddedItems((prev) => new Set(prev).add(item.id));
    setTimeout(() => {
      setAddedItems((prev) => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
    }, 1500);
  };

  const getItemQuantity = (itemId: string) => {
    const cartItem = cart.find((item) => item.id === itemId);
    return cartItem?.quantity || 0;
  };

  return (
    <section
      ref={sectionRef}
      id="full-menu"
      className="py-20 md:py-32 bg-[#0a0a0a] relative"
    >
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <span className="inline-block text-red-500 text-sm font-medium tracking-widest uppercase mb-4">
            Complete Selection
          </span>
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
            Our Full <span className="text-gradient">Menu</span>
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto">
            Browse our complete selection of culinary delights, from appetizers to desserts.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
            <input
              type="text"
              placeholder="Search dishes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#171717] border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:border-[#5b1a57] transition-colors"
            />
          </div>

          {/* Category Filter */}
          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-3 rounded-xl font-medium text-sm whitespace-nowrap transition-all duration-300 ${
                  selectedCategory === cat.id
                    ? 'bg-red-600 text-white'
                    : 'bg-[#171717] text-white/70 hover:bg-[#222] hover:text-white'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Sort */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none bg-[#171717] border border-white/10 rounded-xl px-4 py-3 pr-10 text-white focus:outline-none focus:border-[#5b1a57] cursor-pointer"
            >
              {sortOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.name}
                </option>
              ))}
            </select>
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
          </div>
        </div>

        {/* Results count */}
        <div className="text-white/40 text-sm mb-6">
          Showing {filteredItems.length} items
        </div>

        {/* Menu Grid */}
        <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredItems.map((item) => {
            const quantity = getItemQuantity(item.id);
            const isAdded = addedItems.has(item.id);

            return (
              <div
                key={item.id}
                className="group bg-[#171717] rounded-2xl overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:shadow-xl hover:shadow-black/40"
              >
                {/* Image */}
                <div className="relative h-48 bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-contain p-4 transition-transform duration-500 group-hover:scale-110"
                  />
                  {item.popular && (
                    <span className="absolute top-3 left-3 bg-red-600 text-white text-xs font-medium px-3 py-1 rounded-full">
                      Popular
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="p-5">
                  <span className="text-[#5b1a57] text-xs font-medium uppercase tracking-wider">
                    {item.category}
                  </span>
                  <h3 className="font-display text-lg font-bold text-white mt-1 mb-2 group-hover:text-[#8a2c84] transition-colors">
                    {item.name}
                  </h3>
                  <p className="text-white/50 text-sm mb-4 line-clamp-2">
                    {item.description}
                  </p>

                  <div className="flex items-center justify-between">
                    <span className="font-display text-xl font-bold text-red-500">
                      Rs. {item.price.toLocaleString()}
                    </span>

                    {quantity > 0 ? (
                      <div className="flex items-center gap-2 bg-white/5 rounded-lg p-1">
                        <button
                          onClick={() => updateQuantity(item.id, quantity - 1)}
                          className="w-8 h-8 bg-red-600 hover:bg-red-700 rounded-md flex items-center justify-center transition-colors"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-8 text-center font-medium">{quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, quantity + 1)}
                          className="w-8 h-8 bg-red-600 hover:bg-red-700 rounded-md flex items-center justify-center transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleAddToCart(item)}
                        className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300 ${
                          isAdded
                            ? 'bg-green-500 text-white'
                            : 'bg-red-600 hover:bg-red-700 text-white hover:scale-110'
                        }`}
                      >
                        {isAdded ? (
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          <Plus className="w-5 h-5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty state */}
        {filteredItems.length === 0 && (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-10 h-10 text-white/30" />
            </div>
            <h3 className="text-xl font-medium text-white mb-2">No items found</h3>
            <p className="text-white/50">Try adjusting your search or filters</p>
          </div>
        )}

        {/* Floating Cart Button — visible on all screen sizes when cart has items */}
        {cart.length > 0 && (
          <button
            onClick={() => setIsCartOpen(true)}
            className="fixed bottom-6 right-6 z-40 bg-[#5b1a57] text-white px-6 py-3 rounded-full shadow-xl shadow-[#5b1a57]/30 flex items-center gap-2 animate-slide-in-right"
          >
            <ShoppingCart className="w-5 h-5" />
            <span className="font-medium">
              {cart.reduce((sum, item) => sum + item.quantity, 0)} items
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
