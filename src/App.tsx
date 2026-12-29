import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { DesignCraftSection } from './components/DesignCraftSection';
import { AcousticSection } from './components/AcousticSection';
import { AncSection } from './components/AncSection';
import { PerformanceSection } from './components/PerformanceSection';
import { FinishSelectorSection } from './components/FinishSelectorSection';
import { SpecsSection } from './components/SpecsSection';
import { PurchaseSection } from './components/PurchaseSection';
import { Footer } from './components/Footer';
import { CartCheckoutDialog, type CartItem } from './components/CartCheckoutDialog';
import { InfoModalDialog, type InfoModalContent } from './components/InfoModalDialog';
import type { FinishId } from './data/productData';

export function App() {
  const [selectedFinish, setSelectedFinish] = useState<FinishId>('obsidian');
  const [carePlus, setCarePlus] = useState(false);
  const [engraving, setEngraving] = useState('');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartInitialStep, setCartInitialStep] = useState<'cart' | 'checkout'>('cart');
  const [infoModal, setInfoModal] = useState<InfoModalContent | null>(null);

  const addConfiguredItem = (openStep: 'cart' | 'checkout') => {
    const cleanEngraving = engraving.trim();
    const key = `${selectedFinish}-${carePlus ? 'care' : 'std'}-${cleanEngraving}`;

    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === key);
      if (existing) {
        return prev.map((i) => (i.id === key ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          id: key,
          finishId: selectedFinish,
          carePlus,
          engraving: cleanEngraving,
          quantity: 1,
        },
      ];
    });

    setCartInitialStep(openStep);
    setCartOpen(true);
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemove = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F4F2EE]">
      <Navbar
        cartCount={totalCount}
        onOpenCart={() => {
          setCartInitialStep('cart');
          setCartOpen(true);
        }}
      />

      <main>
        <HeroSection />
        <DesignCraftSection />
        <AcousticSection />
        <AncSection />
        <PerformanceSection />
        <FinishSelectorSection
          selectedFinish={selectedFinish}
          onSelectFinish={setSelectedFinish}
        />
        <SpecsSection />
        <PurchaseSection
          selectedFinish={selectedFinish}
          onSelectFinish={setSelectedFinish}
          carePlus={carePlus}
          onToggleCarePlus={() => setCarePlus((prev) => !prev)}
          engraving={engraving}
          onChangeEngraving={setEngraving}
          onAddToCart={() => addConfiguredItem('cart')}
          onBuyNow={() => addConfiguredItem('checkout')}
        />
      </main>

      <Footer onOpenInfo={setInfoModal} />

      <CartCheckoutDialog
        open={cartOpen}
        initialStep={cartInitialStep}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemove}
        onClearCart={() => setCartItems([])}
      />

      <InfoModalDialog content={infoModal} onClose={() => setInfoModal(null)} />
    </div>
  );
}

export default App;
