import React from 'react';
import { Layout } from '@/components/layout/Layout';
import { useListProducts, useListCategories, useGetStatsOverview, useListReviews, useGetTopProducts } from '@workspace/api-client-react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowRight, Star, Clock, MapPin, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FoodCard } from '@/components/shared/FoodCard';
import { ChefSurprise } from '@/components/ui/chef-surprise';
import { Skeleton } from '@/components/ui/skeleton';
import { getFallbackImage } from '@/lib/image-map';

export default function Home() {
  const { data: topProducts, isLoading: topLoading } = useGetTopProducts();
  const { data: categories, isLoading: catLoading } = useListCategories();
  const { data: reviews, isLoading: reviewsLoading } = useListReviews({});
  const { data: stats } = useGetStatsOverview();

  // Decorative lantern component
  const Lantern = ({ className }: { className?: string }) => (
    <svg className={`text-primary/20 ${className}`} width="40" height="60" viewBox="0 0 40 60" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 0C22.2091 0 24 1.79086 24 4V6H16V4C16 1.79086 17.7909 0 20 0Z" />
      <path d="M35 10C35 8.89543 34.1046 8 33 8H7C5.89543 8 5 8.89543 5 10V14C5 15.1046 5.89543 16 7 16H33C34.1046 16 35 15.1046 35 14V10Z" />
      <path d="M38 18C38 16.8954 37.1046 16 36 16H4C2.89543 16 2 16.8954 2 18V42C2 46.4183 5.58172 50 10 50H30C34.4183 50 38 46.4183 38 42V18Z" />
      <path d="M24 52V60H16V52H24Z" />
      <path d="M12 16V50M20 16V50M28 16V50" stroke="var(--background)" strokeWidth="2" />
    </svg>
  );

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative h-[90vh] min-h-[600px] flex items-center justify-center overflow-hidden bg-foreground">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-foreground via-foreground/95 to-primary/30"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.7)_100%)]"></div>
          <div className="absolute inset-0 opacity-5 bg-[url('https://www.transparenttextures.com/patterns/chinese-pattern.png')]"></div>
        </div>

        {/* Floating Lanterns */}
        <motion.div 
          animate={{ y: [0, -15, 0], opacity: [0.5, 0.8, 0.5] }} 
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-32 left-[15%] hidden md:block z-10"
        >
          <Lantern className="text-primary shadow-[0_0_30px_rgba(220,38,38,0.5)] rounded-full" />
        </motion.div>
        
        <motion.div 
          animate={{ y: [0, -20, 0], opacity: [0.4, 0.7, 0.4] }} 
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute top-40 right-[15%] hidden md:block z-10"
        >
          <Lantern className="text-accent shadow-[0_0_30px_rgba(250,204,21,0.5)] rounded-full w-12 h-16" />
        </motion.div>

        <div className="container mx-auto px-4 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl mx-auto"
          >
            <span className="text-accent tracking-[0.3em] uppercase text-sm font-bold mb-4 block">
              Welcome to Khang
            </span>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold text-white mb-6 leading-tight drop-shadow-lg">
              Authentic Chinese Flavors, <span className="text-primary italic">Crafted Fresh</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-300 mb-10 max-w-2xl mx-auto font-light leading-relaxed">
              Experience the perfect harmony of traditional dimsum and modern culinary artistry. Every bite tells a story.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/menu">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-6 rounded-full text-lg w-full sm:w-auto shadow-lg shadow-primary/30 transition-transform hover:scale-105">
                  Order Now
                </Button>
              </Link>
              <Link href="/track">
                <Button size="lg" variant="outline" className="bg-transparent border-white/30 text-white hover:bg-white/10 px-8 py-6 rounded-full text-lg w-full sm:w-auto backdrop-blur-sm">
                  Track Order
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div 
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/50"
        >
          <div className="w-[30px] h-[50px] rounded-full border-2 border-white/30 flex justify-center p-2">
            <div className="w-1 h-3 bg-white/50 rounded-full"></div>
          </div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="bg-white py-12 border-b border-border relative z-20 -mt-8 mx-4 md:mx-10 rounded-2xl shadow-xl">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-x divide-border">
            <div className="px-4">
              <div className="text-3xl md:text-4xl font-serif font-bold text-primary mb-1">
                {stats?.totalProducts || "50+"}
              </div>
              <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Dishes</div>
            </div>
            <div className="px-4">
              <div className="text-3xl md:text-4xl font-serif font-bold text-primary mb-1">
                {stats?.happyCustomers || "10k+"}
              </div>
              <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Happy Customers</div>
            </div>
            <div className="px-4">
              <div className="text-3xl md:text-4xl font-serif font-bold text-primary mb-1 flex items-center justify-center gap-1">
                {stats?.averageRating || "4.8"} <Star className="w-5 h-5 fill-accent text-accent inline" />
              </div>
              <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Rating</div>
            </div>
            <div className="px-4">
              <div className="text-3xl md:text-4xl font-serif font-bold text-primary mb-1">Fast</div>
              <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Delivery</div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 bg-background relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(#b91c1c 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
        
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="flex justify-between items-end mb-10">
            <div>
              <span className="text-primary font-bold tracking-wider uppercase text-sm mb-2 block">Our Menu</span>
              <h2 className="text-4xl font-serif font-bold text-foreground">Explore Categories</h2>
            </div>
            <Link href="/menu" className="hidden sm:flex items-center gap-2 text-primary font-medium hover:underline">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
            {catLoading ? (
              Array(6).fill(0).map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-2xl" />
              ))
            ) : (
              categories?.map((cat, i) => (
                <Link key={cat.id} href={`/menu?category=${cat.id}`}>
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    whileHover={{ y: -5 }}
                    className="bg-card border border-border hover:border-primary/30 rounded-2xl p-6 text-center cursor-pointer shadow-sm hover:shadow-md transition-all group"
                  >
                    <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center text-3xl group-hover:scale-110 transition-transform group-hover:bg-primary group-hover:text-white">
                      {cat.icon || '🥟'}
                    </div>
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">{cat.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{cat.productCount || 0} Items</p>
                  </motion.div>
                </Link>
              ))
            )}
          </div>
          <div className="mt-8 text-center sm:hidden">
            <Link href="/menu">
              <Button variant="outline" className="w-full">View All Menu</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Top Foods Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex justify-between items-end mb-10">
            <div>
              <span className="text-accent font-bold tracking-wider uppercase text-sm mb-2 block">Chef's Selection</span>
              <h2 className="text-4xl font-serif font-bold text-foreground">Featured Dishes</h2>
            </div>
            <Link href="/top-foods" className="hidden sm:flex items-center gap-2 text-primary font-medium hover:underline">
              See Top Foods <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {topLoading ? (
              Array(4).fill(0).map((_, i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="w-full aspect-square rounded-xl" />
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))
            ) : (
              topProducts?.slice(0, 4).map((product, i) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="h-full"
                >
                  <FoodCard product={product} />
                </motion.div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Chef Surprise Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <ChefSurprise />
        </div>
      </section>

      {/* Reviews Section */}
      <section className="py-20 bg-foreground text-background relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/chinese-pattern.png')]"></div>
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-serif font-bold text-white mb-4">What Our Guests Say</h2>
            <div className="flex items-center justify-center gap-2">
              <div className="flex">
                {[1,2,3,4,5].map(i => <Star key={i} className="w-6 h-6 fill-accent text-accent" />)}
              </div>
              <span className="text-xl font-bold ml-2">4.8 / 5</span>
              <span className="text-white/60 ml-2">({stats?.totalReviews || '245'} Reviews)</span>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {reviewsLoading ? (
              Array(3).fill(0).map((_, i) => (
                <Skeleton key={i} className="h-48 rounded-2xl bg-white/10" />
              ))
            ) : (
              reviews?.slice(0, 3).map((review, i) => (
                <motion.div 
                  key={review.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white/5 border border-white/10 p-8 rounded-2xl backdrop-blur-sm relative"
                >
                  <div className="absolute top-6 right-6 text-6xl text-white/10 font-serif leading-none">"</div>
                  <div className="flex mb-4">
                    {Array(review.rating).fill(0).map((_, j) => (
                      <Star key={j} className="w-4 h-4 fill-accent text-accent" />
                    ))}
                  </div>
                  <p className="text-white/80 italic mb-6 relative z-10">"{review.comment}"</p>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold">
                      {review.customerName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-white">{review.customerName}</h4>
                      <p className="text-xs text-white/50">{review.productName ? `Ordered ${review.productName}` : 'Verified Customer'}</p>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Info CTA */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 md:px-6">
          <div className="bg-primary/5 rounded-3xl p-8 md:p-16 border border-primary/10 flex flex-col lg:flex-row items-center gap-10">
            <div className="flex-1 space-y-6">
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground">Visit Our Restaurant</h2>
              <p className="text-muted-foreground text-lg max-w-lg">
                Experience the warm, festive atmosphere of Khang in person. Perfect for family dinners, date nights, and celebrations.
              </p>
              
              <div className="space-y-4 pt-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-primary">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground">Location</h4>
                    <p className="text-muted-foreground">123 Culinary Avenue, Food District</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-primary">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground">Hours</h4>
                    <p className="text-muted-foreground">Open Daily: 11:00 AM - 10:00 PM</p>
                  </div>
                </div>
              </div>
              
              <div className="pt-6">
                <Link href="/about">
                  <Button variant="outline" size="lg" className="rounded-full">
                    Read Our Story
                  </Button>
                </Link>
              </div>
            </div>
            
            <div className="flex-1 w-full">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden relative group">
                <img 
                  src="/assets/unnamed_1777895555943.webp" 
                  alt="Khang Restaurant Interior" 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8">
                  <div className="text-white">
                    <h3 className="text-2xl font-serif font-bold mb-2">Dine With Us</h3>
                    <p className="text-white/80">Experience authentic atmosphere</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}