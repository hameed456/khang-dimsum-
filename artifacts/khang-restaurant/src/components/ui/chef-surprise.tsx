import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGetChefSurprise, getGetChefSurpriseQueryKey } from '@workspace/api-client-react';
import { Sparkles, UtensilsCrossed, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FoodCard } from '@/components/shared/FoodCard';

export function ChefSurprise() {
  const [trigger, setTrigger] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [showResult, setShowResult] = useState(false);
  
  const { data: product, isLoading, refetch } = useGetChefSurprise({
    query: {
      enabled: trigger > 0,
      queryKey: getGetChefSurpriseQueryKey(),
    }
  });

  const handleSurpriseMe = () => {
    setIsSpinning(true);
    setShowResult(false);
    setTrigger(prev => prev + 1);
    refetch()
      .then(() => {
        setTimeout(() => {
          setIsSpinning(false);
          setShowResult(true);
        }, 1000);
      })
      .catch(() => {
        setIsSpinning(false);
      });
  };

  return (
    <div className="bg-primary/5 rounded-3xl p-8 md:p-12 border border-primary/20 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/10 rounded-full blur-3xl -ml-20 -mb-20"></div>
      
      <div className="max-w-4xl mx-auto relative z-10 flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1 text-center md:text-left">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full font-medium text-sm mb-6 border border-primary/20">
            <Sparkles className="w-4 h-4" />
            <span>Can't Decide?</span>
          </div>
          
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-6 leading-tight">
            Let the Chef <span className="text-primary italic">Surprise</span> You
          </h2>
          
          <p className="text-muted-foreground text-lg mb-8 max-w-lg mx-auto md:mx-0">
            Discover a random delight from our kitchen. Our chef will pick a special dish just for you from our authentic menu.
          </p>
          
          <Button 
            size="lg" 
            onClick={handleSurpriseMe}
            disabled={isSpinning}
            className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-6 text-lg shadow-xl shadow-primary/20 transition-all hover:scale-105"
          >
            {isSpinning ? (
              <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
            ) : (
              <UtensilsCrossed className="w-5 h-5 mr-2" />
            )}
            Surprise Me
          </Button>
        </div>
        
        <div className="w-full md:w-80 relative min-h-[350px] flex items-center justify-center">
          <AnimatePresence mode="wait">
            {!trigger && !isSpinning && !showResult && (
              <motion.div
                key="empty"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="w-48 h-48 rounded-full border-4 border-dashed border-primary/20 flex items-center justify-center bg-background/50 backdrop-blur-sm"
              >
                <div className="text-center text-primary/40">
                  <UtensilsCrossed className="w-12 h-12 mx-auto mb-2" />
                  <p className="font-medium">Waiting...</p>
                </div>
              </motion.div>
            )}
            
            {isSpinning && (
              <motion.div
                key="spinning"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, rotate: 360 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-48 h-48 rounded-full border-4 border-primary border-t-transparent shadow-lg shadow-primary/20"
              />
            )}
            
            {showResult && product && !isSpinning && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 50, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="w-full"
              >
                <div className="absolute -inset-4 bg-accent/20 blur-xl rounded-full z-0 animate-pulse"></div>
                <div className="relative z-10">
                  <FoodCard product={product} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
