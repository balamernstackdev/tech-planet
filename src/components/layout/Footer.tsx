import { Link } from "react-router-dom";
import { Container } from "./Container";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-primary text-secondary pt-10 pb-8">
      <Container>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-12">
          <div className="col-span-2 lg:col-span-2">
            <Logo className="text-white mb-4" />
            <p className="text-secondary/70 mb-6 max-w-md">
              Premium laptops and computer accessories. Built for high performance, reliability, and style.
            </p>
            <div className="flex gap-3">
              {/* Facebook */}
              <a href="#" aria-label="Facebook" className="w-9 h-9 flex items-center justify-center bg-secondary/10 rounded-full hover:bg-accent transition-colors group">
                <svg className="w-4 h-4 fill-secondary/70 group-hover:fill-white transition-colors" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>
              {/* X / Twitter */}
              <a href="#" aria-label="X (Twitter)" className="w-9 h-9 flex items-center justify-center bg-secondary/10 rounded-full hover:bg-accent transition-colors group">
                <svg className="w-4 h-4 fill-secondary/70 group-hover:fill-white transition-colors" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
              {/* Instagram */}
              <a href="#" aria-label="Instagram" className="w-9 h-9 flex items-center justify-center bg-secondary/10 rounded-full hover:bg-accent transition-colors group">
                <svg className="w-4 h-4 fill-secondary/70 group-hover:fill-white transition-colors" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
                </svg>
              </a>
              {/* YouTube */}
              <a href="#" aria-label="YouTube" className="w-9 h-9 flex items-center justify-center bg-secondary/10 rounded-full hover:bg-accent transition-colors group">
                <svg className="w-4 h-4 fill-secondary/70 group-hover:fill-white transition-colors" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
              </a>
            </div>
          </div>
          
          <div>
            <h4 className="font-bold mb-4 text-white uppercase tracking-wider text-sm">Shop</h4>
            <ul className="space-y-3">
              <li><Link to="/category/laptops" className="text-secondary/70 hover:text-white transition-colors">Laptops</Link></li>
              <li><Link to="/category/gaming" className="text-secondary/70 hover:text-white transition-colors">Gaming</Link></li>
              <li><Link to="/category/macbooks" className="text-secondary/70 hover:text-white transition-colors">MacBooks</Link></li>
              <li><Link to="/category/accessories" className="text-secondary/70 hover:text-white transition-colors">Accessories</Link></li>
              <li><Link to="/category/monitors" className="text-secondary/70 hover:text-white transition-colors">Monitors</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold mb-4 text-white uppercase tracking-wider text-sm">Customer Service</h4>
            <ul className="space-y-3">
              <li><Link to="/contact" className="text-secondary/70 hover:text-white transition-colors">Contact</Link></li>
              <li><Link to="/shipping" className="text-secondary/70 hover:text-white transition-colors">Shipping</Link></li>
              <li><Link to="/returns" className="text-secondary/70 hover:text-white transition-colors">Returns</Link></li>
              <li><Link to="/faq" className="text-secondary/70 hover:text-white transition-colors">FAQ</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold mb-4 text-white uppercase tracking-wider text-sm">Company</h4>
            <ul className="space-y-3">
              <li><Link to="/about" className="text-secondary/70 hover:text-white transition-colors">About</Link></li>
              <li><Link to="/privacy" className="text-secondary/70 hover:text-white transition-colors">Privacy</Link></li>
              <li><Link to="/terms" className="text-secondary/70 hover:text-white transition-colors">Terms</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-secondary/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-secondary/50 text-sm">
            © 2026 Tech Planet. All rights reserved.
          </p>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center h-8 px-3 bg-white rounded shadow-sm font-black italic text-[#1A1F71] text-sm tracking-wider select-none">
              VISA
            </span>
            <span className="inline-flex items-center justify-center h-8 px-2.5 bg-white rounded shadow-sm gap-0.5 select-none" aria-label="Mastercard">
              <span className="w-4 h-4 rounded-full bg-[#EB001B] inline-block" />
              <span className="w-4 h-4 rounded-full bg-[#F79E1B] -ml-1.5 inline-block opacity-90" />
            </span>
          </div>
        </div>
      </Container>
    </footer>
  );
}
