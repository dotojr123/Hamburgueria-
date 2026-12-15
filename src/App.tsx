import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { NavDrawer } from './components/NavDrawer';
import { CartDrawer } from './components/CartDrawer';
import { SearchModal } from './components/SearchModal';
import { ConciergeDrawer } from './components/ConciergeDrawer';
import { HomePage } from './pages/HomePage';
import { BurgersPage } from './pages/BurgersPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { SidesPage } from './pages/SidesPage';
import { DrinksPage } from './pages/DrinksPage';
import { ThreeDLabPage } from './pages/ThreeDLabPage';
import { CraftPage } from './pages/CraftPage';
import { LocationsPage } from './pages/LocationsPage';
import { OrderPage } from './pages/OrderPage';
import { PortfolioPage } from './pages/PortfolioPage';

function AppRouter() {
  const { path } = useStore();

  let page: React.ReactNode;
  if (path === '/') {
    page = <HomePage />;
  } else if (path === '/burgers') {
    page = <BurgersPage />;
  } else if (path.startsWith('/burgers/')) {
    const slug = path.replace('/burgers/', '').trim();
    page = <ProductDetailPage slug={slug} />;
  } else if (path === '/sides') {
    page = <SidesPage />;
  } else if (path === '/drinks') {
    page = <DrinksPage />;
  } else if (path === '/3d-lab') {
    page = <ThreeDLabPage />;
  } else if (path === '/craft') {
    page = <CraftPage />;
  } else if (path === '/locations') {
    page = <LocationsPage />;
  } else if (path === '/order') {
    page = <OrderPage />;
  } else if (path === '/portfolio') {
    page = <PortfolioPage />;
  } else {
    page = <HomePage />;
  }

  return (
    <div className="min-h-screen bg-[#110E09] text-[#F6EEDC]">
      <Navbar />
      {page}
      <NavDrawer />
      <CartDrawer />
      <SearchModal />
      <ConciergeDrawer />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppRouter />
    </StoreProvider>
  );
}
