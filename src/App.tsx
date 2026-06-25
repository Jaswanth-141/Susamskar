import { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Mission from './components/Mission';
import Calendar from './components/Calendar';
import AboutUs from './components/AboutUs';
import MeetTeam from './components/MeetTeam';
import SupportJoin from './components/SupportJoin';
import BlogsSection from './components/BlogsSection';
import Footer from './components/Footer';
import AdminDashboard from './components/AdminDashboard';
import { Event, Blog, Volunteer, Contact, Donation, GalleryItem, User } from './types';
import { safeJson } from './utils/api';

export default function App() {
  // Public Dynamic States
  const [events, setEvents] = useState<Event[]>([]);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  
  // Public Loading States
  const [isEventsLoading, setIsEventsLoading] = useState(true);
  const [isBlogsLoading, setIsBlogsLoading] = useState(true);
  const [isGalleryLoading, setIsGalleryLoading] = useState(true);

  // Authenticated States
  const [adminToken, setAdminToken] = useState<string | null>(localStorage.getItem('susamskar_admin_token'));
  const [adminUser, setAdminUser] = useState<any>(null);
  const [isVerifying, setIsVerifying] = useState(!!localStorage.getItem('susamskar_admin_token'));

  // Simple State-Based Routing
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  const navigateTo = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
  };

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);
  
  // Admin-Only Dynamic States
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  // Modals / Overlays Toggles
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // Fetch Public Datasets
  const fetchPublicData = async () => {
    // Events
    try {
      setIsEventsLoading(true);
      const res = await fetch('/api/events');
      if (res.ok) {
        const data = await safeJson(res);
        setEvents(data);
      }
    } catch (err) {
      console.error('Failed to fetch events:', err);
    } finally {
      setIsEventsLoading(false);
    }

    // Blogs
    try {
      setIsBlogsLoading(true);
      const res = await fetch('/api/blogs');
      if (res.ok) {
        const data = await safeJson(res);
        setBlogs(data);
      }
    } catch (err) {
      console.error('Failed to fetch blogs:', err);
    } finally {
      setIsBlogsLoading(false);
    }

    // Gallery
    try {
      setIsGalleryLoading(true);
      const res = await fetch('/api/gallery');
      if (res.ok) {
        const data = await safeJson(res);
        setGallery(data);
      }
    } catch (err) {
      console.error('Failed to fetch gallery items:', err);
    } finally {
      setIsGalleryLoading(false);
    }
  };

  // Fetch Admin-Only Secure Datasets
  const fetchSecureData = async (tokenValue: string) => {
    try {
      // Volunteers
      const resVol = await fetch('/api/volunteers', {
        headers: { 'Authorization': `Bearer ${tokenValue}` }
      });
      if (resVol.ok) {
        const data = await safeJson(resVol);
        setVolunteers(data);
      }

      // Contacts
      const resCon = await fetch('/api/contacts', {
        headers: { 'Authorization': `Bearer ${tokenValue}` }
      });
      if (resCon.ok) {
        const data = await safeJson(resCon);
        setContacts(data);
      }

      // Donations
      const resDon = await fetch('/api/donations', {
        headers: { 'Authorization': `Bearer ${tokenValue}` }
      });
      if (resDon.ok) {
        const data = await safeJson(resDon);
        setDonations(data);
      }

      // Registered Users/Members
      const resUsr = await fetch('/api/users', {
        headers: { 'Authorization': `Bearer ${tokenValue}` }
      });
      if (resUsr.ok) {
        const data = await safeJson(resUsr);
        setUsers(data);
      }
    } catch (err) {
      console.error('Failed to fetch secure dashboard datasets:', err);
    }
  };

  // Verify Auth Session Token on Load
  useEffect(() => {
    const verifyToken = async () => {
      if (adminToken) {
        setIsVerifying(true);
        try {
          const res = await fetch('/api/auth/me', {
            headers: { 'Authorization': `Bearer ${adminToken}` }
          });
          const data = await safeJson(res);
          if (res.ok && data.user) {
            setAdminUser(data.user);
            fetchSecureData(adminToken);
          } else {
            // Token expired or invalid
            handleLogout();
          }
        } catch (err) {
          console.error('Verify token failed, retaining local values', err);
          fetchSecureData(adminToken);
        } finally {
          setIsVerifying(false);
        }
      } else {
        setIsVerifying(false);
      }
    };

    fetchPublicData();
    verifyToken();
  }, [adminToken]);

  // Route Guard / Redirect logic
  useEffect(() => {
    if (isVerifying) return;

    if (currentPath === '/admin/dashboard') {
      if (adminUser) {
        if (adminUser.role !== 'admin') {
          // If a non-admin tries to access directly, redirect them to homepage
          navigateTo('/');
        } else {
          setIsAdminOpen(true);
        }
      } else {
        // Not logged in but accessing /admin/dashboard: show login overlay
        setIsAdminOpen(true);
      }
    } else {
      setIsAdminOpen(false);
    }
  }, [currentPath, adminUser, isVerifying]);

  // Login Success Callback
  const handleLoginSuccess = (token: string, user: any) => {
    localStorage.setItem('susamskar_admin_token', token);
    setAdminToken(token);
    setAdminUser(user);
    fetchSecureData(token);
    
    if (user.role === 'admin') {
      navigateTo('/admin/dashboard');
    } else {
      navigateTo('/');
    }
  };

  // Logout Callback
  const handleLogout = () => {
    localStorage.removeItem('susamskar_admin_token');
    setAdminToken(null);
    setAdminUser(null);
    setVolunteers([]);
    setContacts([]);
    setDonations([]);
    setUsers([]);
    setIsAdminOpen(false);
    navigateTo('/');
  };

  // Unified data reload hook (triggered on any CRUD action)
  const handleRefreshData = () => {
    fetchPublicData();
    if (adminToken) {
      fetchSecureData(adminToken);
    }
  };

  // Section smooth scrolling anchor utility
  const handleScrollTo = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (currentPath === '/admin/dashboard') {
    return (
      <div className="min-h-screen bg-[#111827] flex items-center justify-center font-sans">
        {isVerifying ? (
          <div className="text-center text-stone-400 text-xs flex flex-col items-center gap-3 animate-pulse">
            <div className="w-8 h-8 rounded-full border-2 border-[#d2ab51] border-t-transparent animate-spin"></div>
            <span>Verifying secure session credentials...</span>
          </div>
        ) : (
          <AdminDashboard 
            isOpen={isAdminOpen}
            onClose={() => navigateTo('/')}
            token={adminToken}
            onLoginSuccess={handleLoginSuccess}
            onLogout={handleLogout}
            events={events}
            blogs={blogs}
            volunteers={volunteers}
            contacts={contacts}
            donations={donations}
            gallery={gallery}
            users={users}
            refreshData={handleRefreshData}
            adminUser={adminUser}
          />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fbf9f0] flex flex-col overflow-x-hidden font-sans">
      {/* 1. STICKY MAIN HEADER */}
      <Header 
        onScrollTo={handleScrollTo} 
        isAdminLoggedIn={adminUser?.role === 'admin'}
        user={adminUser}
        onOpenAdmin={() => navigateTo('/admin/dashboard')}
        onLogout={handleLogout}
      />

      {/* 2. CORE LAYOUT SECTIONS */}
      <main className="flex-1">
        <Hero onScrollTo={handleScrollTo} />
        
        <div id="events">
          <Calendar events={events} isLoading={isEventsLoading} />
        </div>
        
        <div id="what-we-do">
          <Mission />
        </div>
        
        <div id="about-us">
          <AboutUs />
        </div>
        
        <MeetTeam />
        
        <div id="support-us">
          <SupportJoin />
        </div>
        
        <div id="blogs">
          <BlogsSection blogs={blogs} isLoading={isBlogsLoading} />
        </div>
      </main>

      {/* 3. FOOTER PORTION */}
      <Footer gallery={gallery} isLoading={isGalleryLoading} />

      {/* 4. IMMERSIVE SECURE ADMIN DASHBOARD OVERLAY (Pre-rendered or managed context) */}
      {isAdminOpen && (
        <AdminDashboard 
          isOpen={isAdminOpen}
          onClose={() => navigateTo('/')}
          token={adminToken}
          onLoginSuccess={handleLoginSuccess}
          onLogout={handleLogout}
          events={events}
          blogs={blogs}
          volunteers={volunteers}
          contacts={contacts}
          donations={donations}
          gallery={gallery}
          users={users}
          refreshData={handleRefreshData}
          adminUser={adminUser}
        />
      )}
    </div>
  );
}
