import React, { useState, useEffect } from 'react';
import { 
  X, Lock, Mail, FileText, Calendar, Image as ImageIcon, Users, Heart, BarChart3, 
  Trash2, Plus, Edit2, Check, CheckCircle, AlertCircle, FileSpreadsheet, Eye, Sparkles, Send
} from 'lucide-react';
import { Event, Blog, Volunteer, Contact, Donation, GalleryItem, User } from '../types';
import { safeJson } from '../utils/api';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  token: string | null;
  onLoginSuccess: (token: string, user: any) => void;
  onLogout: () => void;
  events: Event[];
  blogs: Blog[];
  volunteers: Volunteer[];
  contacts: Contact[];
  donations: Donation[];
  gallery: GalleryItem[];
  users: User[];
  refreshData: () => void;
  adminUser?: any;
}

export default function AdminDashboard({
  isOpen,
  onClose,
  token,
  onLoginSuccess,
  onLogout,
  events,
  blogs,
  volunteers,
  contacts,
  donations,
  gallery,
  users,
  refreshData,
  adminUser
}: AdminDashboardProps) {
  // Login Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Register Form States
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerAdminToken, setRegisterAdminToken] = useState('');
  const [registerSuccess, setRegisterSuccess] = useState('');

  // Active Tab
  const [activeTab, setActiveTab] = useState<'stats' | 'inquiries' | 'volunteers' | 'donations' | 'events' | 'blogs' | 'gallery' | 'members'>('stats');

  // Form Creation/Editing States
  const [editingEvent, setEditingEvent] = useState<Partial<Event> | null>(null);
  const [editingBlog, setEditingBlog] = useState<Partial<Blog> | null>(null);
  const [newGallery, setNewGallery] = useState({ title: '', imageUrl: '', category: 'YEP' });
  
  const [apiSuccessMsg, setApiSuccessMsg] = useState('');
  const [apiErrorMsg, setApiErrorMsg] = useState('');
  const [isApiLoading, setIsApiLoading] = useState(false);

  // Custom Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  // Calculate stats
  const totalDonationFunds = donations.reduce((sum, d) => sum + d.amount, 0);
  const pendingVolunteers = volunteers.filter(v => v.status === 'pending').length;
  const unreadInquiries = contacts.filter(c => c.status === 'unread').length;

  useEffect(() => {
    if (token) {
      refreshData();
    }
  }, [token]);

  // Handle Login Form Submit
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setLoginError('Please enter both email and password.');
      return;
    }

    setIsLoggingIn(true);
    setLoginError('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await safeJson(response);
      if (!response.ok) throw new Error(data.message || 'Login failed');

      onLoginSuccess(data.token, data.user);
    } catch (err: any) {
      setLoginError(err.message || 'Invalid administrator credentials.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Handle Register Form Submit
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registerName || !registerEmail || !registerPassword) {
      setLoginError('All fields (Name, Email, Password) are required.');
      return;
    }

    setIsLoggingIn(true);
    setLoginError('');
    setRegisterSuccess('');

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: registerName,
          email: registerEmail,
          password: registerPassword,
          adminToken: registerAdminToken
        })
      });
      const data = await safeJson(response);
      if (!response.ok) throw new Error(data.message || 'Registration failed');

      setRegisterSuccess('Registration successful! Logging you in...');
      
      // Auto login on success
      setTimeout(() => {
        onLoginSuccess(data.token, data.user);
        setIsRegisterMode(false);
        setRegisterSuccess('');
        // Clear registration form fields
        setRegisterName('');
        setRegisterEmail('');
        setRegisterPassword('');
        setRegisterAdminToken('');
      }, 1200);

    } catch (err: any) {
      setLoginError(err.message || 'Registration failed. Please check your inputs.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Generic API Helper with JWT Headers
  const secureFetch = async (url: string, options: RequestInit = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...(options.headers || {})
    };
    return fetch(url, { ...options, headers });
  };

  // --- VOLUNTEER STATUS UPDATE ---
  const handleVolunteerStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      const res = await secureFetch(`/api/volunteers/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        refreshData();
        setApiSuccessMsg('Volunteer status updated successfully.');
      }
    } catch (err) {
      setApiErrorMsg('Failed to update status.');
    }
  };

  const handleVolunteerDelete = async (id: string) => {
    if (!id) {
      setApiErrorMsg('Cannot delete volunteer: Invalid or missing ID.');
      return;
    }
    setConfirmModal({
      title: 'Delete Volunteer Registration',
      message: 'Are you sure you want to delete this volunteer registration? This action cannot be undone.',
      onConfirm: async () => {
        setConfirmModal(null);
        try {
          const res = await secureFetch(`/api/volunteers/${id}`, { method: 'DELETE' });
          const data = await safeJson(res);
          if (res.ok) {
            refreshData();
            setApiSuccessMsg('Volunteer registration deleted.');
          } else {
            setApiErrorMsg(data?.message || 'Failed to delete volunteer.');
          }
        } catch (err: any) {
          setApiErrorMsg(err?.message || 'Failed to delete.');
        }
      }
    });
  };

  // --- INQUIRY STATUS UPDATE ---
  const handleInquiryStatus = async (id: string, status: 'read' | 'unread') => {
    try {
      const res = await secureFetch(`/api/contacts/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        refreshData();
      } else {
        const data = await safeJson(res);
        setApiErrorMsg(data?.message || 'Failed to update inquiry status.');
      }
    } catch (err) {
      setApiErrorMsg('Failed to update.');
    }
  };

  const handleInquiryDelete = async (id: string) => {
    if (!id) {
      setApiErrorMsg('Cannot delete inquiry: Invalid or missing ID.');
      return;
    }
    setConfirmModal({
      title: 'Delete Inquiry Message',
      message: 'Are you sure you want to delete this inquiry message? This action cannot be undone.',
      onConfirm: async () => {
        setConfirmModal(null);
        try {
          const res = await secureFetch(`/api/contacts/${id}`, { method: 'DELETE' });
          const data = await safeJson(res);
          if (res.ok) {
            refreshData();
            setApiSuccessMsg('Inquiry deleted.');
          } else {
            setApiErrorMsg(data?.message || 'Failed to delete inquiry.');
          }
        } catch (err: any) {
          setApiErrorMsg(err?.message || 'Failed to delete.');
        }
      }
    });
  };

  // --- USER DELETION ---
  const handleUserDelete = async (id: string) => {
    if (!id) {
      setApiErrorMsg('Cannot delete member: Invalid or missing ID.');
      return;
    }
    setConfirmModal({
      title: 'Delete Member Account',
      message: 'Are you sure you want to delete this member account? They will lose access to login. This action cannot be undone.',
      onConfirm: async () => {
        setConfirmModal(null);
        try {
          const res = await secureFetch(`/api/users/${id}`, { method: 'DELETE' });
          const data = await safeJson(res);
          if (res.ok) {
            refreshData();
            setApiSuccessMsg('Member account deleted.');
          } else {
            setApiErrorMsg(data?.message || 'Failed to delete member.');
          }
        } catch (err: any) {
          setApiErrorMsg(err?.message || 'Failed to delete.');
        }
      }
    });
  };

  // --- EVENT CRUD ---
  const saveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent?.title || !editingEvent?.date || !editingEvent?.description || !editingEvent?.location) {
      setApiErrorMsg('All fields are required to save the event.');
      return;
    }

    setIsApiLoading(true);
    setApiErrorMsg('');
    const isEdit = !!editingEvent._id;
    const url = isEdit ? `/api/events/${editingEvent._id}` : '/api/events';
    const method = isEdit ? 'PATCH' : 'POST';

    try {
      const res = await secureFetch(url, {
        method,
        body: JSON.stringify(editingEvent)
      });
      const data = await safeJson(res);
      if (!res.ok) throw new Error(data.message || 'Operation failed');

      setApiSuccessMsg(isEdit ? 'Event updated successfully.' : 'New Event created successfully.');
      setEditingEvent(null);
      refreshData();
    } catch (err: any) {
      setApiErrorMsg(err.message || 'Failed to save event.');
    } finally {
      setIsApiLoading(false);
    }
  };

  const deleteEvent = async (id: string) => {
    if (!id) {
      setApiErrorMsg('Cannot delete event: Invalid or missing ID.');
      return;
    }
    setConfirmModal({
      title: 'Delete Event',
      message: 'Are you sure you want to delete this event? This action cannot be undone.',
      onConfirm: async () => {
        setConfirmModal(null);
        try {
          const res = await secureFetch(`/api/events/${id}`, { method: 'DELETE' });
          const data = await safeJson(res);
          if (res.ok) {
            refreshData();
            setApiSuccessMsg('Event deleted successfully.');
          } else {
            setApiErrorMsg(data?.message || 'Failed to delete event.');
          }
        } catch (err: any) {
          setApiErrorMsg(err?.message || 'Failed to delete event.');
        }
      }
    });
  };

  // --- BLOG CRUD ---
  const saveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBlog?.title || !editingBlog?.content || !editingBlog?.author) {
      setApiErrorMsg('Title, Content, and Author are required.');
      return;
    }

    setIsApiLoading(true);
    setApiErrorMsg('');
    const isEdit = !!editingBlog._id;
    const url = isEdit ? `/api/blogs/${editingBlog._id}` : '/api/blogs';
    const method = isEdit ? 'PATCH' : 'POST';

    try {
      const res = await secureFetch(url, {
        method,
        body: JSON.stringify(editingBlog)
      });
      const data = await safeJson(res);
      if (!res.ok) throw new Error(data.message || 'Operation failed');

      setApiSuccessMsg(isEdit ? 'Blog post updated!' : 'Blog post published!');
      setEditingBlog(null);
      refreshData();
    } catch (err: any) {
      setApiErrorMsg(err.message || 'Failed to publish blog.');
    } finally {
      setIsApiLoading(false);
    }
  };

  const deleteBlog = async (id: string) => {
    if (!id) {
      setApiErrorMsg('Cannot delete blog post: Invalid or missing ID.');
      return;
    }
    setConfirmModal({
      title: 'Delete Blog Post',
      message: 'Are you sure you want to delete this blog post? This action cannot be undone.',
      onConfirm: async () => {
        setConfirmModal(null);
        try {
          const res = await secureFetch(`/api/blogs/${id}`, { method: 'DELETE' });
          const data = await safeJson(res);
          if (res.ok) {
            refreshData();
            setApiSuccessMsg('Blog post deleted.');
          } else {
            setApiErrorMsg(data?.message || 'Failed to delete blog.');
          }
        } catch (err: any) {
          setApiErrorMsg(err?.message || 'Failed to delete.');
        }
      }
    });
  };

  // --- GALLERY CRUD ---
  const addGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGallery.title || !newGallery.imageUrl) {
      setApiErrorMsg('Please fill out Title and Image URL for the photo.');
      return;
    }

    setIsApiLoading(true);
    setApiErrorMsg('');
    try {
      const res = await secureFetch('/api/gallery', {
        method: 'POST',
        body: JSON.stringify(newGallery)
      });
      if (!res.ok) throw new Error('Failed to add');

      setApiSuccessMsg('Photo added to public gallery.');
      setNewGallery({ title: '', imageUrl: '', category: 'YEP' });
      refreshData();
    } catch (err: any) {
      setApiErrorMsg(err.message || 'Could not save photo.');
    } finally {
      setIsApiLoading(false);
    }
  };

  const deleteGalleryItem = async (id: string) => {
    if (!id) {
      setApiErrorMsg('Cannot delete photo: Invalid or missing ID.');
      return;
    }
    setConfirmModal({
      title: 'Delete Photo',
      message: 'Are you sure you want to remove this photo? This action cannot be undone.',
      onConfirm: async () => {
        setConfirmModal(null);
        try {
          const res = await secureFetch(`/api/gallery/${id}`, { method: 'DELETE' });
          const data = await safeJson(res);
          if (res.ok) {
            refreshData();
            setApiSuccessMsg('Photo deleted.');
          } else {
            setApiErrorMsg(data?.message || 'Could not delete photo.');
          }
        } catch (err: any) {
          setApiErrorMsg(err?.message || 'Could not delete photo.');
        }
      }
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-stone-900/70 backdrop-blur-xs flex items-center justify-center p-0 z-50 animate-fade-in font-sans">
      
      {/* 1. SECURE LOGIN COMPONENT */}
      {!token ? (
        <div className="bg-white rounded-2xl max-w-sm w-full p-8 shadow-2xl relative animate-scale-up border border-stone-200 text-center m-4">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 text-stone-400 hover:text-stone-800 rounded-full hover:bg-stone-50"
          >
            <X size={20} />
          </button>

          <div className="w-14 h-14 bg-[#d2ab51]/15 text-[#d2ab51] rounded-full flex items-center justify-center mx-auto mb-4 border border-[#d2ab51]/20">
            <Lock size={26} />
          </div>

          <h3 className="text-xl font-extrabold text-stone-800">
            {isRegisterMode ? 'Register Member Account' : 'Susamskar Member Portal'}
          </h3>
          <p className="text-stone-500 text-xs mt-1">
            {isRegisterMode 
              ? 'Create an account to join Susamskar Foundation.' 
              : 'Access your member dashboard or manage dynamic datasets.'}
          </p>

          {isRegisterMode ? (
            <form onSubmit={handleRegister} className="mt-6 text-left space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Full Name</label>
                <input 
                  type="text" 
                  value={registerName}
                  onChange={(e) => setRegisterName(e.target.value)}
                  placeholder="E.g., Dr. Nijwm Wari"
                  required
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg py-2.5 px-3.5 text-xs focus:outline-hidden focus:border-[#d2ab51] font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Email Address</label>
                <input 
                  type="email" 
                  value={registerEmail}
                  onChange={(e) => setRegisterEmail(e.target.value)}
                  placeholder="E.g., nijwm@susamskar.org"
                  required
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg py-2.5 px-3.5 text-xs focus:outline-hidden focus:border-[#d2ab51] font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Password</label>
                <input 
                  type="password" 
                  value={registerPassword}
                  onChange={(e) => setRegisterPassword(e.target.value)}
                  placeholder="Create a strong password"
                  required
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg py-2.5 px-3.5 text-xs focus:outline-hidden focus:border-[#d2ab51] font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2 flex items-center justify-between">
                  <span>Admin Registration Token</span>
                  <span className="text-[9px] text-[#d2ab51] font-extrabold normal-case">(Optional)</span>
                </label>
                <input 
                  type="password" 
                  value={registerAdminToken}
                  onChange={(e) => setRegisterAdminToken(e.target.value)}
                  placeholder="Token for administrator privileges"
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg py-2.5 px-3.5 text-xs focus:outline-hidden focus:border-[#d2ab51] font-medium font-mono"
                />
              </div>

              {loginError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-xs flex items-start gap-1.5 leading-normal">
                  <AlertCircle size={14} className="shrink-0 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              {registerSuccess && (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-600 text-xs flex items-start gap-1.5 leading-normal font-bold animate-pulse">
                  <CheckCircle size={14} className="shrink-0 mt-0.5" />
                  <span>{registerSuccess}</span>
                </div>
              )}

              <button 
                type="submit"
                disabled={isLoggingIn}
                className="w-full py-3 bg-[#d2ab51] hover:bg-[#c09b43] text-stone-950 font-bold text-xs rounded-lg transition-colors cursor-pointer"
              >
                {isLoggingIn ? 'Creating Account...' : 'REGISTER & LOGIN'}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => { setIsRegisterMode(false); setLoginError(''); }}
                  className="text-xs text-stone-500 hover:text-[#d2ab51] font-bold underline transition-colors cursor-pointer"
                >
                  Already have an account? Sign In
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="mt-6 text-left space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Email Address</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg py-2.5 px-3.5 text-xs focus:outline-hidden focus:border-[#d2ab51] font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Password</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg py-2.5 px-3.5 text-xs focus:outline-hidden focus:border-[#d2ab51] font-medium"
                />
              </div>

              {loginError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-xs flex items-start gap-1.5 leading-normal">
                  <AlertCircle size={14} className="shrink-0 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              <button 
                type="submit"
                disabled={isLoggingIn}
                className="w-full py-3 bg-[#d2ab51] hover:bg-[#c09b43] text-stone-950 font-bold text-xs rounded-lg transition-colors cursor-pointer"
              >
                {isLoggingIn ? 'Verifying Credentials...' : 'SIGN IN SECURELY'}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => { setIsRegisterMode(true); setLoginError(''); }}
                  className="text-xs text-stone-500 hover:text-[#d2ab51] font-bold underline transition-colors cursor-pointer"
                >
                  Don't have an account? Sign Up / Register
                </button>
              </div>
            </form>
          )}
        </div>
      ) : (
        
        // 2. MAIN ADMIN CMS DASHBOARD CONTROL PANEL
        <div className="bg-stone-50 w-full h-full md:w-[95vw] md:h-[90vh] md:rounded-3xl shadow-2xl relative animate-scale-up flex flex-col overflow-hidden border border-stone-200/55">
          
          {/* Header Panel */}
          <div className="bg-[#111827] text-white px-6 py-4 flex justify-between items-center shrink-0 border-b border-stone-800">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-[#d2ab51] text-stone-950 rounded-lg"><Sparkles size={16} /></span>
              <div>
                <h2 className="text-base md:text-lg font-extrabold tracking-tight">Susamskar CMS Panel</h2>
                <span className="text-[10px] font-bold tracking-wider text-[#d2ab51] uppercase">
                  ACTIVE SESSION • {adminUser?.name || 'ADMINISTRATOR'} ({adminUser?.role || 'admin'})
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button 
                onClick={onLogout}
                className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-300 font-bold text-xs rounded-lg transition-colors cursor-pointer"
              >
                Logout Session
              </button>
              <button 
                onClick={onClose}
                className="p-1.5 bg-stone-800 text-stone-400 hover:text-white rounded-full transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Master Workspace Split */}
          <div className="flex flex-1 overflow-hidden flex-col md:flex-row">
            
            {/* Left Sidebar Menu */}
            <div className="w-full md:w-56 bg-white border-b md:border-b-0 md:border-r border-stone-200/70 p-4 shrink-0 flex flex-row md:flex-col overflow-x-auto md:overflow-x-visible gap-1.5 sticky top-0 z-10 md:static">
              <button 
                onClick={() => { setActiveTab('stats'); setEditingEvent(null); setEditingBlog(null); }}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeTab === 'stats' ? 'bg-[#d2ab51]/15 text-[#d2ab51]' : 'text-stone-600 hover:bg-stone-50'
                }`}
              >
                <BarChart3 size={15} />
                <span>Dashboard Home</span>
              </button>
              <button 
                onClick={() => { setActiveTab('inquiries'); setEditingEvent(null); setEditingBlog(null); }}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeTab === 'inquiries' ? 'bg-[#d2ab51]/15 text-[#d2ab51]' : 'text-stone-600 hover:bg-stone-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Mail size={15} />
                  <span>Inquiries</span>
                </div>
                {unreadInquiries > 0 && (
                  <span className="bg-[#f97316] text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">{unreadInquiries}</span>
                )}
              </button>
              <button 
                onClick={() => { setActiveTab('volunteers'); setEditingEvent(null); setEditingBlog(null); }}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeTab === 'volunteers' ? 'bg-[#d2ab51]/15 text-[#d2ab51]' : 'text-stone-600 hover:bg-stone-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Users size={15} />
                  <span>Volunteers</span>
                </div>
                {pendingVolunteers > 0 && (
                  <span className="bg-emerald-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">{pendingVolunteers}</span>
                )}
              </button>
              <button 
                onClick={() => { setActiveTab('donations'); setEditingEvent(null); setEditingBlog(null); }}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeTab === 'donations' ? 'bg-[#d2ab51]/15 text-[#d2ab51]' : 'text-stone-600 hover:bg-stone-50'
                }`}
              >
                <Heart size={15} />
                <span>Donations</span>
              </button>
              <button 
                onClick={() => { setActiveTab('events'); setEditingEvent(null); setEditingBlog(null); }}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeTab === 'events' ? 'bg-[#d2ab51]/15 text-[#d2ab51]' : 'text-stone-600 hover:bg-stone-50'
                }`}
              >
                <Calendar size={15} />
                <span>Manage Events</span>
              </button>
              <button 
                onClick={() => { setActiveTab('blogs'); setEditingEvent(null); setEditingBlog(null); }}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeTab === 'blogs' ? 'bg-[#d2ab51]/15 text-[#d2ab51]' : 'text-stone-600 hover:bg-stone-50'
                }`}
              >
                <FileText size={15} />
                <span>Manage Blogs</span>
              </button>
              <button 
                onClick={() => { setActiveTab('gallery'); setEditingEvent(null); setEditingBlog(null); }}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeTab === 'gallery' ? 'bg-[#d2ab51]/15 text-[#d2ab51]' : 'text-stone-600 hover:bg-stone-50'
                }`}
              >
                <ImageIcon size={15} />
                <span>Public Gallery</span>
              </button>
              {adminUser?.role === 'admin' && (
                <button 
                  onClick={() => { setActiveTab('members'); setEditingEvent(null); setEditingBlog(null); }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                    activeTab === 'members' ? 'bg-[#d2ab51]/15 text-[#d2ab51]' : 'text-stone-600 hover:bg-stone-50'
                  }`}
                >
                  <Users size={15} />
                  <span>Registered Members</span>
                </button>
              )}
            </div>

            {/* Right Work Content Area */}
            <div className="flex-1 overflow-y-auto p-6 text-stone-700">
              
              {adminUser && adminUser.role !== 'admin' && (
                <div className="mb-6 p-4 bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl text-xs flex items-start gap-3 leading-normal shadow-xs text-left">
                  <AlertCircle size={18} className="shrink-0 mt-0.5 text-amber-600" />
                  <div>
                    <strong className="font-extrabold text-amber-950 block mb-1">Restricted Member Profile</strong>
                    You are logged in as a general member (<span className="font-mono text-stone-800">{adminUser.email}</span>). 
                    To view, edit, or manage the CMS tables (such as Inquiries, Volunteers, Donations, Events, Blogs, or Gallery), <strong>Administrator privileges</strong> are required. 
                    Please log out and sign in with an Administrator account, or register a new Administrator account using the system-authorized Admin Registration Token.
                  </div>
                </div>
              )}

              {/* Alert Feedback Messages */}
              {apiSuccessMsg && (
                <div className="mb-4 p-3 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-xl text-xs font-bold flex items-center justify-between">
                  <span className="flex items-center gap-1.5"><CheckCircle size={14} /> {apiSuccessMsg}</span>
                  <button onClick={() => setApiSuccessMsg('')} className="p-0.5 hover:text-emerald-900 cursor-pointer"><X size={14} /></button>
                </div>
              )}
              {apiErrorMsg && (
                <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-xs font-bold flex items-center justify-between">
                  <span className="flex items-center gap-1.5"><AlertCircle size={14} /> {apiErrorMsg}</span>
                  <button onClick={() => setApiErrorMsg('')} className="p-0.5 hover:text-red-900 cursor-pointer"><X size={14} /></button>
                </div>
              )}

              {/* --- WORKSPACE TABS --- */}

              {/* TAB 1: Dashboard Home */}
              {activeTab === 'stats' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center pb-4 border-b border-stone-200">
                    <div>
                      <h3 className="text-lg font-extrabold text-stone-800">Foundation Overview</h3>
                      <p className="text-stone-500 text-xs">Live operational aggregates from database endpoints.</p>
                    </div>
                    <button 
                      onClick={() => { refreshData(); setApiSuccessMsg('Database updated successfully.'); }}
                      className="px-3 py-1.5 border border-stone-200 hover:bg-stone-100 rounded-lg text-xs font-bold transition-all cursor-pointer"
                    >
                      Sync Database
                    </button>
                  </div>

                  {/* Operational Cards Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white p-5 rounded-2xl border border-stone-200/60 shadow-xs flex items-center gap-4">
                      <div className="p-3 bg-[#d2ab51]/10 text-[#d2ab51] rounded-xl"><Heart size={20} className="fill-[#d2ab51]/10" /></div>
                      <div>
                        <span className="text-[10px] font-bold text-stone-400 uppercase">Funds Raised</span>
                        <h4 className="text-xl font-black text-stone-800">₹{totalDonationFunds.toLocaleString()}</h4>
                      </div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-stone-200/60 shadow-xs flex items-center gap-4">
                      <div className="p-3 bg-emerald-50 text-emerald-500 rounded-xl"><Users size={20} /></div>
                      <div>
                        <span className="text-[10px] font-bold text-stone-400 uppercase">Volunteers</span>
                        <h4 className="text-xl font-black text-stone-800">{volunteers.length} <span className="text-xs text-stone-400">({pendingVolunteers} pending)</span></h4>
                      </div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-stone-200/60 shadow-xs flex items-center gap-4">
                      <div className="p-3 bg-indigo-50 text-indigo-500 rounded-xl"><Calendar size={20} /></div>
                      <div>
                        <span className="text-[10px] font-bold text-stone-400 uppercase">Active Events</span>
                        <h4 className="text-xl font-black text-stone-800">{events.length}</h4>
                      </div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-stone-200/60 shadow-xs flex items-center gap-4">
                      <div className="p-3 bg-amber-50 text-amber-500 rounded-xl"><FileText size={20} /></div>
                      <div>
                        <span className="text-[10px] font-bold text-stone-400 uppercase">Inquiries</span>
                        <h4 className="text-xl font-black text-stone-800">{contacts.length} <span className="text-xs text-[#f97316]">({unreadInquiries} new)</span></h4>
                      </div>
                    </div>
                  </div>

                  {/* Seed & Admin Info */}
                  <div className="bg-white p-6 rounded-2xl border border-stone-200/60 shadow-xs space-y-3 leading-relaxed text-xs">
                    <h4 className="font-extrabold text-stone-800 text-sm">System Administration Overview</h4>
                    <p className="text-stone-500">
                      Welcome to the Susamskar Foundation Administrator backend workspace. From this environment, you can edit real-time educational classes (under Events), post daily reflections or blog guidelines, and oversee community registries (Volunteers & Inquiries).
                    </p>
                    <p className="text-stone-400 italic">
                      If MongoDB is not configured via environment parameters, all database updates are stored locally on a disk-bound JSON file located in the container directory `/data/db.json` which provides instant, robust persistency for your testing workflows.
                    </p>
                  </div>
                </div>
              )}

              {/* TAB 2: Inquiries (Contact list) */}
              {activeTab === 'inquiries' && (
                <div className="space-y-4">
                  <div className="pb-3 border-b border-stone-200">
                    <h3 className="text-lg font-extrabold text-stone-800">Inquiry & Contact Requests</h3>
                    <p className="text-stone-500 text-xs">Messages received via the Contact Form.</p>
                  </div>

                  {contacts.length === 0 ? (
                    <div className="text-center py-10 bg-white rounded-xl border border-stone-100 text-stone-400 text-xs">No inquiries logged.</div>
                  ) : (
                    <div className="space-y-3">
                      {contacts.map(c => (
                        <div key={c._id} className={`bg-white p-4 rounded-xl border shadow-xs flex flex-col sm:flex-row justify-between gap-4 ${c.status === 'unread' ? 'border-amber-300 bg-amber-50/10' : 'border-stone-200'}`}>
                          <div className="space-y-2 max-w-xl">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-extrabold text-stone-800">{c.name}</span>
                              <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${c.status === 'unread' ? 'bg-[#f97316] text-white' : 'bg-stone-100 text-stone-500'}`}>
                                {c.status}
                              </span>
                            </div>
                            <div className="text-xs text-stone-500 font-semibold space-x-3">
                              <span>Email: {c.email}</span>
                              {c.phone && <span>Phone: {c.phone}</span>}
                              <span>Date: {new Date(c.createdAt).toLocaleDateString()}</span>
                            </div>
                            <p className="text-xs text-stone-600 bg-stone-50/70 p-3 rounded-lg border border-stone-100 leading-relaxed italic">
                              "{c.message}"
                            </p>
                          </div>

                          <div className="flex sm:flex-col gap-2 justify-center shrink-0 self-start sm:self-center">
                            {c.status === 'unread' ? (
                              <button 
                                onClick={() => handleInquiryStatus(c._id, 'read')}
                                className="px-3 py-1 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                              >
                                <Check size={12} /> Mark Read
                              </button>
                            ) : (
                              <button 
                                onClick={() => handleInquiryStatus(c._id, 'unread')}
                                className="px-3 py-1 border border-stone-200 hover:bg-stone-50 text-stone-600 font-bold text-xs rounded-lg transition-colors cursor-pointer"
                              >
                                Mark Unread
                              </button>
                            )}
                            <button 
                              onClick={() => handleInquiryDelete(c._id)}
                              className="px-3 py-1 hover:bg-red-50 text-red-500 font-bold text-xs rounded-lg border border-transparent hover:border-red-100 transition-colors flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 size={12} /> Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: Volunteers list */}
              {activeTab === 'volunteers' && (
                <div className="space-y-4">
                  <div className="pb-3 border-b border-stone-200">
                    <h3 className="text-lg font-extrabold text-stone-800">Volunteer Registrations</h3>
                    <p className="text-stone-500 text-xs">Registries from the Volunteer form.</p>
                  </div>

                  {volunteers.length === 0 ? (
                    <div className="text-center py-10 bg-white rounded-xl border border-stone-100 text-stone-400 text-xs">No volunteer applicants.</div>
                  ) : (
                    <div className="space-y-3">
                      {volunteers.map(v => (
                        <div key={v._id} className="bg-white p-4 rounded-xl border border-stone-200 shadow-xs flex flex-col sm:flex-row justify-between gap-4">
                          <div className="space-y-2 max-w-xl">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-extrabold text-stone-800">{v.name}</span>
                              <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                                v.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                                v.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                              }`}>
                                {v.status}
                              </span>
                            </div>
                            <div className="text-xs text-stone-500 font-semibold space-x-3">
                              <span>Email: {v.email}</span>
                              <span>Phone: {v.phone}</span>
                              <span>Date: {new Date(v.createdAt).toLocaleDateString()}</span>
                            </div>
                            {v.skills && (
                              <div className="text-xs text-stone-600">
                                <strong>Skills/Domain:</strong> <span className="bg-stone-100 px-2 py-0.5 rounded font-medium">{v.skills}</span>
                              </div>
                            )}
                            {v.message && (
                              <p className="text-xs text-stone-500 italic bg-stone-50 p-2.5 rounded-lg border border-stone-100">
                                "{v.message}"
                              </p>
                            )}
                          </div>

                          <div className="flex sm:flex-col gap-2 justify-center shrink-0 self-start sm:self-center">
                            {v.status === 'pending' && (
                              <>
                                <button 
                                  onClick={() => handleVolunteerStatus(v._id, 'approved')}
                                  className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                                >
                                  <Check size={12} /> Approve
                                </button>
                                <button 
                                  onClick={() => handleVolunteerStatus(v._id, 'rejected')}
                                  className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs rounded-lg transition-colors cursor-pointer"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            <button 
                              onClick={() => handleVolunteerDelete(v._id)}
                              className="px-3 py-1.5 hover:bg-red-50 text-red-500 font-bold text-xs rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 size={12} /> Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: Donations tracking */}
              {activeTab === 'donations' && (
                <div className="space-y-4">
                  <div className="pb-3 border-b border-stone-200 flex justify-between items-center">
                    <div>
                      <h3 className="text-lg font-extrabold text-stone-800">Donations & Funds History</h3>
                      <p className="text-stone-500 text-xs">Total cumulative donations: <strong className="text-stone-800 text-sm">₹{totalDonationFunds.toLocaleString()}</strong></p>
                    </div>
                  </div>

                  {donations.length === 0 ? (
                    <div className="text-center py-10 bg-white rounded-xl border border-stone-100 text-stone-400 text-xs">No donations recorded.</div>
                  ) : (
                    <div className="bg-white rounded-xl border border-stone-200 overflow-hidden shadow-xs">
                      <table className="w-full text-xs text-left border-collapse">
                        <thead>
                          <tr className="bg-stone-100 border-b border-stone-200 text-stone-600 font-bold uppercase tracking-wider text-[10px]">
                            <th className="p-4">Donor</th>
                            <th className="p-4">Email</th>
                            <th className="p-4">Amount</th>
                            <th className="p-4">Transaction ID</th>
                            <th className="p-4">Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {donations.map(d => (
                            <tr key={d._id} className="hover:bg-stone-50/50">
                              <td className="p-4 font-bold text-stone-800">{d.name}</td>
                              <td className="p-4 text-stone-600">{d.email}</td>
                              <td className="p-4 font-mono font-bold text-emerald-600">₹{d.amount.toLocaleString()}</td>
                              <td className="p-4 font-mono text-stone-500 text-[11px]">{d.transactionId}</td>
                              <td className="p-4 text-stone-500">{new Date(d.createdAt).toLocaleDateString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: Events CRUD Panel */}
              {activeTab === 'events' && (
                <div className="space-y-6">
                  <div className="pb-3 border-b border-stone-200 flex justify-between items-center">
                    <div>
                      <h3 className="text-lg font-extrabold text-stone-800">Event Scaffolding</h3>
                      <p className="text-stone-500 text-xs">Create or edit dynamic learning classes or parenting seminars.</p>
                    </div>
                    {!editingEvent && (
                      <button 
                        onClick={() => setEditingEvent({ title: '', date: '', description: '', location: '', image: '', status: 'upcoming' })}
                        className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus size={14} /> New Event
                      </button>
                    )}
                  </div>

                  {editingEvent ? (
                    /* Event Form (Create/Edit) */
                    <form onSubmit={saveEvent} className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                      <h4 className="font-extrabold text-stone-800 text-sm border-b pb-2 mb-4">
                        {editingEvent._id ? 'Edit Seminar Details' : 'Create New Educational Event'}
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Event Title</label>
                          <input 
                            type="text" 
                            placeholder="E.g., Awakening Values Session"
                            value={editingEvent.title || ''}
                            onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                            required
                            className="w-full bg-stone-50 border border-stone-200 rounded-lg py-2.5 px-3.5 text-xs focus:outline-hidden"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Scheduled Date</label>
                          <input 
                            type="date" 
                            value={editingEvent.date || ''}
                            onChange={(e) => setEditingEvent({ ...editingEvent, date: e.target.value })}
                            required
                            className="w-full bg-stone-50 border border-stone-200 rounded-lg py-2.5 px-3.5 text-xs focus:outline-hidden"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Location / Venue</label>
                          <input 
                            type="text" 
                            placeholder="E.g., Kendriya Vidyalaya, Kolkata"
                            value={editingEvent.location || ''}
                            onChange={(e) => setEditingEvent({ ...editingEvent, location: e.target.value })}
                            required
                            className="w-full bg-stone-50 border border-stone-200 rounded-lg py-2.5 px-3.5 text-xs focus:outline-hidden"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Status</label>
                          <select 
                            value={editingEvent.status || 'upcoming'}
                            onChange={(e: any) => setEditingEvent({ ...editingEvent, status: e.target.value })}
                            className="w-full bg-stone-50 border border-stone-200 rounded-lg py-2.5 px-3.5 text-xs focus:outline-hidden"
                          >
                            <option value="upcoming">Upcoming</option>
                            <option value="completed">Completed / Past</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Banner Image URL</label>
                          <input 
                            type="text" 
                            placeholder="Paste unslpah image link or web link"
                            value={editingEvent.image || ''}
                            onChange={(e) => setEditingEvent({ ...editingEvent, image: e.target.value })}
                            className="w-full bg-stone-50 border border-stone-200 rounded-lg py-2.5 px-3.5 text-xs focus:outline-hidden font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Class Description</label>
                          <textarea 
                            rows={3}
                            placeholder="Tell students or parents what this class covers..."
                            value={editingEvent.description || ''}
                            onChange={(e) => setEditingEvent({ ...editingEvent, description: e.target.value })}
                            required
                            className="w-full bg-stone-50 border border-stone-200 rounded-lg py-2.5 px-3.5 text-xs focus:outline-hidden"
                          />
                        </div>
                      </div>

                      <div className="pt-4 border-t flex justify-end gap-3">
                        <button 
                          type="button"
                          onClick={() => setEditingEvent(null)}
                          className="px-4 py-2 border border-stone-200 rounded-lg text-xs font-bold hover:bg-stone-50 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit"
                          disabled={isApiLoading}
                          className="px-5 py-2 bg-[#d2ab51] hover:bg-[#c09b43] text-stone-950 font-bold text-xs rounded-lg cursor-pointer"
                        >
                          {isApiLoading ? 'Saving...' : 'Save Event'}
                        </button>
                      </div>
                    </form>
                  ) : (
                    /* Events List */
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {events.map(event => (
                        <div key={event._id} className="bg-white p-4 rounded-xl border border-stone-200 shadow-xs flex gap-4 items-center justify-between">
                          <div className="flex gap-3 items-center">
                            <img src={event.image} alt={event.title} className="w-14 h-14 object-cover rounded-lg shrink-0" referrerPolicy="no-referrer" />
                            <div>
                              <h4 className="font-extrabold text-stone-800 text-xs sm:text-sm">{event.title}</h4>
                              <p className="text-stone-400 text-[10px] uppercase font-bold mt-1 tracking-wider">{new Date(event.date).toLocaleDateString()} • {event.location}</p>
                            </div>
                          </div>

                          <div className="flex gap-1.5 shrink-0">
                            <button 
                              onClick={() => setEditingEvent(event)}
                              className="p-2 text-stone-500 hover:text-[#d2ab51] bg-stone-100 rounded-lg hover:bg-[#d2ab51]/10 transition-colors cursor-pointer"
                            >
                              <Edit2 size={13} />
                            </button>
                            <button 
                              onClick={() => deleteEvent(event._id)}
                              className="p-2 text-stone-500 hover:text-red-500 bg-stone-100 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 6: Blogs CRUD Panel */}
              {activeTab === 'blogs' && (
                <div className="space-y-6">
                  <div className="pb-3 border-b border-stone-200 flex justify-between items-center">
                    <div>
                      <h3 className="text-lg font-extrabold text-stone-800">Article Management</h3>
                      <p className="text-stone-500 text-xs">Publish articles, testimonials, or reflections on the website.</p>
                    </div>
                    {!editingBlog && (
                      <button 
                        onClick={() => setEditingBlog({ title: '', subtitle: '', author: 'Administrator', content: '', image: '' })}
                        className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus size={14} /> Compose Post
                      </button>
                    )}
                  </div>

                  {editingBlog ? (
                    /* Blog Form (Create/Edit) */
                    <form onSubmit={saveBlog} className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                      <h4 className="font-extrabold text-stone-800 text-sm border-b pb-2 mb-4">
                        {editingBlog._id ? 'Modify Published Post' : 'Compose New Article'}
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Article Title</label>
                          <input 
                            type="text" 
                            placeholder="E.g., Nurturing Empathy"
                            value={editingBlog.title || ''}
                            onChange={(e) => setEditingBlog({ ...editingBlog, title: e.target.value })}
                            required
                            className="w-full bg-stone-50 border border-stone-200 rounded-lg py-2.5 px-3.5 text-xs focus:outline-hidden"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Author Name</label>
                          <input 
                            type="text" 
                            placeholder="E.g., Dr. Nijwm Wari"
                            value={editingBlog.author || ''}
                            onChange={(e) => setEditingBlog({ ...editingBlog, author: e.target.value })}
                            required
                            className="w-full bg-stone-50 border border-stone-200 rounded-lg py-2.5 px-3.5 text-xs focus:outline-hidden"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Short Subtitle / Hook</label>
                          <input 
                            type="text" 
                            placeholder="A concise summary of the article contents..."
                            value={editingBlog.subtitle || ''}
                            onChange={(e) => setEditingBlog({ ...editingBlog, subtitle: e.target.value })}
                            className="w-full bg-stone-50 border border-stone-200 rounded-lg py-2.5 px-3.5 text-xs focus:outline-hidden"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Featured Image URL</label>
                          <input 
                            type="text" 
                            placeholder="Paste unslash image url"
                            value={editingBlog.image || ''}
                            onChange={(e) => setEditingBlog({ ...editingBlog, image: e.target.value })}
                            className="w-full bg-stone-50 border border-stone-200 rounded-lg py-2.5 px-3.5 text-xs focus:outline-hidden font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Main Article Content</label>
                          <textarea 
                            rows={8}
                            placeholder="Type or paste your article content here..."
                            value={editingBlog.content || ''}
                            onChange={(e) => setEditingBlog({ ...editingBlog, content: e.target.value })}
                            required
                            className="w-full bg-stone-50 border border-stone-200 rounded-lg py-2.5 px-3.5 text-xs focus:outline-hidden leading-relaxed font-sans"
                          />
                        </div>
                      </div>

                      <div className="pt-4 border-t flex justify-end gap-3">
                        <button 
                          type="button"
                          onClick={() => setEditingBlog(null)}
                          className="px-4 py-2 border border-stone-200 rounded-lg text-xs font-bold hover:bg-stone-50 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit"
                          disabled={isApiLoading}
                          className="px-5 py-2 bg-[#d2ab51] hover:bg-[#c09b43] text-stone-950 font-bold text-xs rounded-lg cursor-pointer"
                        >
                          {isApiLoading ? 'Publishing...' : 'Publish Article'}
                        </button>
                      </div>
                    </form>
                  ) : (
                    /* Blogs List */
                    <div className="space-y-3">
                      {blogs.map(blog => (
                        <div key={blog._id} className="bg-white p-4 rounded-xl border border-stone-200 shadow-xs flex items-center justify-between gap-4">
                          <div className="flex gap-3 items-center min-w-0">
                            <img src={blog.image} alt={blog.title} className="w-12 h-12 object-cover rounded-lg shrink-0" referrerPolicy="no-referrer" />
                            <div className="min-w-0">
                              <h4 className="font-extrabold text-stone-800 text-xs sm:text-sm truncate">{blog.title}</h4>
                              <p className="text-stone-400 text-[10px] uppercase font-bold mt-1 tracking-wider">By {blog.author} • {new Date(blog.createdAt).toLocaleDateString()}</p>
                            </div>
                          </div>

                          <div className="flex gap-1.5 shrink-0">
                            <button 
                              onClick={() => setEditingBlog(blog)}
                              className="p-2 text-stone-500 hover:text-[#d2ab51] bg-stone-100 rounded-lg hover:bg-[#d2ab51]/10 transition-colors cursor-pointer"
                            >
                              <Edit2 size={13} />
                            </button>
                            <button 
                              onClick={() => deleteBlog(blog._id)}
                              className="p-2 text-stone-500 hover:text-red-500 bg-stone-100 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 7: Public Gallery Management */}
              {activeTab === 'gallery' && (
                <div className="space-y-6">
                  <div className="pb-3 border-b border-stone-200">
                    <h3 className="text-lg font-extrabold text-stone-800">Media Library Management</h3>
                    <p className="text-stone-500 text-xs">Add or delete photos that appear in the website footer gallery grid.</p>
                  </div>

                  {/* Add Image Form */}
                  <form onSubmit={addGalleryItem} className="bg-white p-4 rounded-xl border border-stone-200 shadow-xs grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                    <div className="sm:col-span-3">
                      <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Photo Title</label>
                      <input 
                        type="text" 
                        placeholder="E.g., Seminar class"
                        value={newGallery.title}
                        onChange={(e) => setNewGallery({ ...newGallery, title: e.target.value })}
                        required
                        className="w-full bg-stone-50 border border-stone-200 rounded-lg py-2 px-3 text-xs focus:outline-hidden"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Image URL</label>
                      <input 
                        type="text" 
                        placeholder="Paste image link"
                        value={newGallery.imageUrl}
                        onChange={(e) => setNewGallery({ ...newGallery, imageUrl: e.target.value })}
                        required
                        className="w-full bg-stone-50 border border-stone-200 rounded-lg py-2 px-3 text-xs focus:outline-hidden font-mono"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Category</label>
                      <select 
                        value={newGallery.category}
                        onChange={(e) => setNewGallery({ ...newGallery, category: e.target.value })}
                        className="w-full bg-stone-50 border border-stone-200 rounded-lg py-2 px-3 text-xs focus:outline-hidden"
                      >
                        <option value="YEP">YEP Program</option>
                        <option value="Arts">Arts & Theatre</option>
                        <option value="Teachers">Teachers Seminar</option>
                        <option value="Rekindling">Rekindling Hearts</option>
                        <option value="Parenting">Parenting Class</option>
                        <option value="Counseling">Counseling Unit</option>
                        <option value="General">General Activities</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <button 
                        type="submit"
                        disabled={isApiLoading}
                        className="w-full py-2 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Plus size={12} /> Add Photo
                      </button>
                    </div>
                  </form>

                  {/* Public Photos Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
                    {gallery.map(item => (
                      <div key={item._id} className="relative aspect-square rounded-xl overflow-hidden group shadow-xs border border-stone-200">
                        <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        <div className="absolute inset-0 bg-stone-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3 text-white">
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-[#d2ab51] text-stone-950 px-1.5 py-0.5 rounded self-start">{item.category}</span>
                          <div className="flex justify-between items-center mt-2">
                            <span className="text-[10px] font-extrabold truncate max-w-[70%]">{item.title}</span>
                            <button 
                              onClick={() => deleteGalleryItem(item._id)}
                              className="p-1 bg-red-500 hover:bg-red-600 rounded-md text-white transition-colors cursor-pointer"
                              title="Delete Photo"
                            >
                              <Trash2 size={11} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 8: Registered Members / Users */}
              {activeTab === 'members' && (
                <div className="space-y-4">
                  <div className="pb-3 border-b border-stone-200 flex justify-between items-center">
                    <div>
                      <h3 className="text-lg font-extrabold text-stone-800">Registered Members Directory</h3>
                      <p className="text-stone-500 text-xs">Total registered platform accounts: <strong className="text-stone-800 text-sm">{(users || []).length}</strong></p>
                    </div>
                  </div>

                  {(users || []).length === 0 ? (
                    <div className="text-center py-10 bg-white rounded-xl border border-stone-100 text-stone-400 text-xs">No registered members found.</div>
                  ) : (
                    <div className="bg-white rounded-xl border border-stone-200 overflow-hidden shadow-xs">
                      <table className="w-full text-xs text-left border-collapse">
                        <thead>
                          <tr className="bg-stone-100 border-b border-stone-200 text-stone-600 font-bold uppercase tracking-wider text-[10px]">
                            <th className="p-4">Name</th>
                            <th className="p-4">Email</th>
                            <th className="p-4">Role</th>
                            <th className="p-4">Created At</th>
                            <th className="p-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {(users || []).map((u) => (
                            <tr key={u._id} className="hover:bg-stone-50/50 transition-colors">
                              <td className="p-4 font-bold text-stone-800">{u.name}</td>
                              <td className="p-4 font-mono text-stone-600">{u.email}</td>
                              <td className="p-4">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                  u.role === 'admin' 
                                    ? 'bg-[#d2ab51]/15 text-[#d2ab51]' 
                                    : u.role === 'volunteer' 
                                      ? 'bg-emerald-50 text-emerald-600' 
                                      : 'bg-stone-100 text-stone-600'
                                }`}>
                                  {u.role}
                                </span>
                              </td>
                              <td className="p-4 text-stone-500">{new Date(u.createdAt || '').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                              <td className="p-4 text-right">
                                {u._id !== 'admin-default' && u._id !== adminUser?._id ? (
                                  <button
                                    onClick={() => handleUserDelete(u._id)}
                                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                    title="Delete Member"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                ) : (
                                  <span className="text-[10px] text-stone-400 italic">System Protected</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>

        </div>
      )}

      {/* Custom Confirmation Modal */}
      {confirmModal && (
        <div className="fixed inset-0 bg-stone-900/80 backdrop-blur-xs flex items-center justify-center p-4 z-[9999] animate-fade-in">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-stone-200 animate-scale-up">
            <h3 className="text-base font-extrabold text-stone-900 mb-2">{confirmModal.title}</h3>
            <p className="text-stone-600 text-xs mb-6 leading-relaxed">{confirmModal.message}</p>
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-3.5 py-2 text-stone-600 hover:bg-stone-50 rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmModal.onConfirm}
                className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 size={13} /> Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
