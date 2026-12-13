import { Outlet } from 'react-router-dom';
import CartDrawer from '../cart/CartDrawer.tsx';
import CartToast from '../cart/CartToast.tsx';
import Footer from './Footer.tsx';
import Navbar from './Navbar.tsx';

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-body">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <CartToast />
    </div>
  );
}
