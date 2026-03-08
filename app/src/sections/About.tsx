import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Award, Users, Leaf } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const stats = [
  { icon: Award, value: '15+', label: 'Years of Excellence' },
  { icon: Users, value: '3', label: 'Master Chefs' },
  { icon: Leaf, value: '100%', label: 'Fresh Ingredients' },
];

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Image parallax
      gsap.fromTo(
        imageRef.current,
        { y: 100, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 70%',
            toggleActions: 'play none none none',
          },
        }
      );

      // Content animation
      gsap.fromTo(
        contentRef.current?.children || [],
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 60%',
            toggleActions: 'play none none none',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="py-20 md:py-32 bg-[#0a0a0a] relative overflow-hidden"
    >
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-red-600/5 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Image */}
          <div ref={imageRef} className="relative">
            <div className="relative rounded-3xl overflow-hidden">
              <img
                src="/images/about-interior.jpg"
                alt="Orchid Restaurant Interior"
                className="w-full h-[500px] md:h-[600px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/60 to-transparent" />
            </div>

            {/* Floating badge */}
            <div className="absolute -bottom-6 -right-6 bg-[#5b1a57] text-white p-6 rounded-2xl shadow-xl">
              <div className="font-display text-4xl font-bold">15+</div>
              <div className="text-sm text-white/80">Years of Service</div>
            </div>
          </div>

          {/* Content */}
          <div ref={contentRef}>
            <span className="inline-block text-[#5b1a57] text-sm font-medium tracking-widest uppercase mb-4">
              About Us
            </span>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-6">
              Our <span className="text-gradient">Story</span>
            </h2>

            <div className="space-y-4 text-white/70 leading-relaxed mb-8">
              <p>
                Founded in 2009, Orchid Restaurant has been a cornerstone of Badulla's 
                dining scene for over 15 years. Our journey began with a simple mission: 
                to share the rich flavors of Sri Lankan cuisine with our community.
              </p>
              <p>
                Today, we blend traditional recipes passed down through generations with 
                contemporary culinary techniques. Our chefs use only the freshest ingredients, 
                sourced locally whenever possible, to create dishes that delight the senses.
              </p>
              <p>
                Whether you're joining us for a family dinner, a romantic evening, or ordering 
                delivery to your doorstep, we promise an unforgettable culinary experience.
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="text-center">
                    <div className="w-12 h-12 bg-[#5b1a57]/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                      <Icon className="w-6 h-6 text-[#5b1a57]" />
                    </div>
                    <div className="font-display text-2xl font-bold text-white mb-1">
                      {stat.value}
                    </div>
                    <div className="text-white/50 text-sm">{stat.label}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
