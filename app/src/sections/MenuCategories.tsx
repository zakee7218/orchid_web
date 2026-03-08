import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { UtensilsCrossed, Fish, Leaf, Cake } from 'lucide-react';
import { useRestaurant } from '@/store/RestaurantContext';

gsap.registerPlugin(ScrollTrigger);

const categories = [
  {
    id: 'sri-lankan',
    name: 'Sri Lankan',
    description: 'Authentic local flavors',
    icon: UtensilsCrossed,
    color: 'from-red-600 to-red-800',
  },
  {
    id: 'seafood',
    name: 'Seafood',
    description: 'Fresh from the ocean',
    icon: Fish,
    color: 'from-blue-600 to-blue-800',
  },
  {
    id: 'vegetarian',
    name: 'Vegetarian',
    description: 'Garden-fresh delights',
    icon: Leaf,
    color: 'from-green-600 to-green-800',
  },
  {
    id: 'desserts',
    name: 'Desserts',
    description: 'Sweet indulgences',
    icon: Cake,
    color: 'from-amber-600 to-amber-800',
  },
];

export default function MenuCategories() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const { menuItems, setSelectedCategory } = useRestaurant();

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Cards stagger animation
      gsap.fromTo(
        cardsRef.current?.children || [],
        { opacity: 0, y: 80, rotateY: -30 },
        {
          opacity: 1,
          y: 0,
          rotateY: 0,
          duration: 0.8,
          stagger: 0.15,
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
  }, []);

  const scrollToMenu = (categoryId: string) => {
    setSelectedCategory(categoryId);
    const menuSection = document.querySelector('#full-menu');
    if (menuSection) {
      menuSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="menu"
      className="py-20 md:py-32 bg-[#0a0a0a] relative overflow-hidden"
    >
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-[#5b1a57]/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-600/5 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="inline-block text-[#5b1a57] text-sm font-medium tracking-widest uppercase mb-4">
            Our Menu
          </span>
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
            Explore Our <span className="text-gradient">Cuisine</span>
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto text-lg">
            From traditional Sri Lankan favorites to international delights, 
            discover a world of flavors crafted with passion.
          </p>
        </div>

        {/* Category Cards */}
        <div
          ref={cardsRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {categories.map((category) => {
            const Icon = category.icon;
            const count = menuItems.filter((item) => item.category === category.id).length;
            return (
              <button
                key={category.id}
                onClick={() => scrollToMenu(category.id)}
                className="group relative bg-[#171717] rounded-2xl p-6 text-left transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl overflow-hidden"
              >
                {/* Gradient overlay on hover */}
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${category.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}
                />

                {/* Icon */}
                <div className="relative mb-6">
                  <div className="w-14 h-14 bg-white/5 rounded-xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                    <Icon className="w-7 h-7 text-[#5b1a57]" />
                  </div>
                </div>

                {/* Content */}
                <h3 className="font-display text-xl font-bold text-white mb-2 group-hover:text-[#8a2c84] transition-colors">
                  {category.name}
                </h3>
                <p className="text-white/60 text-sm mb-4">{category.description}</p>

                {/* Count */}
                <div className="flex items-center justify-between pr-6">
                  <span className="text-2xl font-bold text-red-500">{count}</span>
                  <span className="text-white/40 text-sm">items</span>
                </div>

                {/* Arrow indicator */}
                <div className="absolute right-6 top-1/2 -translate-y-1/2 w-8 h-8 bg-red-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform translate-x-4 group-hover:translate-x-0 transition-all duration-500">
                  <svg
                    className="w-4 h-4 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  )}
