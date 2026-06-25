import { useState } from 'react';
import { Mail, MapPin, Phone, Heart, UserCheck, Facebook, Twitter, Instagram, Lock, Menu, X, LogOut } from 'lucide-react';

interface HeaderProps {
  onScrollTo: (elementId: string) => void;
  isAdminLoggedIn: boolean;
  user: any;
  onOpenAdmin: () => void;
  onLogout: () => void;
}

export default function Header({ onScrollTo, isAdminLoggedIn, user, onOpenAdmin, onLogout }: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { label: 'Events', id: 'events' },
    { label: 'What We Do', id: 'what-we-do' },
    { label: 'Who we are', id: 'about-us' },
    { label: 'Support Us', id: 'support-us' },
    { label: 'Gallery', id: 'gallery' },
    { label: 'Blogs', id: 'blogs' }
  ];

  const handleNavClick = (id: string) => {
    onScrollTo(id);
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="w-full z-40 relative shadow-sm" id="header">
      {/* Golden Top Bar */}
      <div className="bg-[#d2ab51] text-stone-900 text-xs py-2 px-4 md:px-8 flex flex-col sm:flex-row justify-between items-center gap-2 border-b border-yellow-600/20 font-medium">
        <div className="flex flex-wrap items-center justify-center gap-4 text-center sm:text-left">
          <a href="mailto:susamskar@gmail.com" className="flex items-center gap-1.5 hover:text-white transition-colors">
            <Mail size={13} />
            <span>susamskar@gmail.com</span>
          </a>
          <span className="hidden md:inline text-stone-900/40">|</span>
          <div className="flex items-center gap-1.5">
            <MapPin size={13} />
            <span>Salt Lake, Kolkata, India</span>
          </div>
          <span className="hidden md:inline text-stone-900/40">|</span>
          <a href="tel:9038022870" className="flex items-center gap-1.5 hover:text-white transition-colors">
            <Phone size={13} />
            <span>9038022870 || 8670913532</span>
          </a>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => handleNavClick('support-us')} 
            className="flex items-center gap-1 px-2.5 py-0.5 rounded bg-white text-stone-900 hover:bg-stone-100 transition-all font-semibold shadow-xs text-[11px]"
          >
            <Heart size={12} className="text-red-500 fill-red-500" />
            <span>Donate Us</span>
          </button>
          <button 
            onClick={() => handleNavClick('join-us')} 
            className="flex items-center gap-1 px-2.5 py-0.5 rounded bg-stone-900 text-white hover:bg-stone-800 transition-all font-semibold shadow-xs text-[11px]"
          >
            <UserCheck size={12} />
            <span>Join Us</span>
          </button>
          <div className="flex items-center gap-2 ml-2 border-l border-stone-900/20 pl-3">
            <a href="https://facebook.com" target="_blank" rel="noreferrer" className="text-stone-900 hover:text-white transition-colors">
              <Facebook size={14} />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" className="text-stone-900 hover:text-white transition-colors">
              <Twitter size={14} />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="text-stone-900 hover:text-white transition-colors">
              <Instagram size={14} />
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="bg-white px-4 md:px-8 py-4 flex justify-between items-center sticky top-0 z-40 border-b border-stone-100">
        <div className="flex items-center cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <span className="text-lg md:text-xl font-bold tracking-wider text-stone-800 font-sans">
            SUSAMSKAR FOUNDATION
          </span>
        </div>

        {/* Desktop Menu */}
        <nav className="hidden lg:flex items-center gap-7">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className="text-[14px] font-medium text-stone-600 hover:text-[#d2ab51] transition-all cursor-pointer relative py-1 group"
            >
              {item.label}
              <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#d2ab51] transition-all group-hover:w-full"></span>
            </button>
          ))}

          {/* Admin Login Button */}
          {user ? (
            <div className="flex items-center gap-3 pl-4 border-l border-stone-200">
              {user.role === 'admin' && (
                <button 
                  onClick={onOpenAdmin}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#d2ab51] text-white font-medium text-xs hover:bg-[#c09b43] transition-colors shadow-sm cursor-pointer"
                >
                  <Lock size={12} />
                  <span>My Portal</span>
                </button>
              )}
              {user.role === 'user' && (
                <span className="text-stone-500 font-medium text-xs font-mono mr-1">
                  Hi, {user.name}
                </span>
              )}
              <button 
                onClick={onLogout}
                className="p-1.5 text-stone-500 hover:text-red-500 transition-colors cursor-pointer"
                title="Logout"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button 
              onClick={onOpenAdmin}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-stone-200 text-stone-600 font-medium text-xs hover:bg-stone-50 transition-colors cursor-pointer"
            >
              <Lock size={12} />
              <span>Member Portal</span>
            </button>
          )}
        </nav>

        {/* Mobile Menu Icon */}
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="lg:hidden text-stone-600 hover:text-[#d2ab51] p-1"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="lg:hidden absolute top-full left-0 w-full bg-white border-b border-stone-200 shadow-lg z-50 py-4 px-6 flex flex-col gap-4 animate-fade-in">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className="text-left text-base font-semibold text-stone-700 py-1 hover:text-[#d2ab51]"
            >
              {item.label}
            </button>
          ))}
          <hr className="border-stone-100" />
          {user ? (
            <div className="flex flex-col gap-3">
              {user.role === 'admin' && (
                <button 
                  onClick={() => { onOpenAdmin(); setIsMobileMenuOpen(false); }}
                  className="flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-[#d2ab51] text-white font-bold text-sm w-full hover:bg-[#c09b43]"
                >
                  <Lock size={14} />
                  <span>My Portal</span>
                </button>
              )}
              {user.role === 'user' && (
                <div className="text-center text-stone-500 font-medium text-xs font-mono">
                  Logged in as {user.name} ({user.email})
                </div>
              )}
              <button 
                onClick={() => { onLogout(); setIsMobileMenuOpen(false); }}
                className="flex items-center justify-center gap-2 px-4 py-2 rounded-md border border-red-200 text-red-600 font-bold text-sm w-full hover:bg-red-50"
              >
                <LogOut size={14} />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <button 
              onClick={() => { onOpenAdmin(); setIsMobileMenuOpen(false); }}
              className="flex items-center justify-center gap-2 px-4 py-2 rounded-md border border-stone-200 text-stone-700 font-bold text-sm w-full hover:bg-stone-50"
            >
              <Lock size={14} />
              <span>Member Portal</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
}
