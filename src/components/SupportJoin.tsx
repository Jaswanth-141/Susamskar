import React, { useState } from 'react';
import { IndianRupee, Heart, User, Mail, Phone, MessageSquare, CheckCircle, Wallet, AlertCircle } from 'lucide-react';
import { safeJson } from '../utils/api';

export default function SupportJoin() {
  // Donation State
  const [donateAmount, setDonateAmount] = useState<number>(500);
  const [customAmountActive, setCustomAmountActive] = useState<boolean>(false);
  const [donateName, setDonateName] = useState<string>('');
  const [donateEmail, setDonateEmail] = useState<string>('');
  const [isDonating, setIsDonating] = useState<boolean>(false);
  const [donationResult, setDonationResult] = useState<any>(null);
  const [donationError, setDonationError] = useState<string>('');

  // Join Us State
  const [joinTab, setJoinTab] = useState<'volunteer' | 'contact'>('volunteer');
  const [fullName, setFullName] = useState<string>('');
  const [emailAddress, setEmailAddress] = useState<string>('');
  const [contactNumber, setContactNumber] = useState<string>('');
  const [skills, setSkills] = useState<string>('');
  const [messageText, setMessageText] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitResult, setSubmitResult] = useState<string>('');
  const [submitError, setSubmitError] = useState<string>('');

  // Handle Preset Clicks
  const handlePresetClick = (amount: number) => {
    setDonateAmount(amount);
    setCustomAmountActive(false);
  };

  // Handle Donation Submission
  const handleDonateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!donateName || !donateEmail || donateAmount <= 0) {
      setDonationError('Please provide your name, email, and a valid amount.');
      return;
    }

    setIsDonating(true);
    setDonationError('');
    try {
      const response = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: donateName, email: donateEmail, amount: donateAmount })
      });
      const data = await safeJson(response);
      if (!response.ok) throw new Error(data.message || 'Donation failed');

      setDonationResult(data.donation);
      // Reset fields
      setDonateName('');
      setDonateEmail('');
      setDonateAmount(500);
    } catch (err: any) {
      setDonationError(err.message || 'An error occurred during payment.');
    } finally {
      setIsDonating(false);
    }
  };

  // Handle Join Us / Inquire Submission
  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !emailAddress || !contactNumber) {
      setSubmitError('Name, email, and contact number are required.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');
    setSubmitResult('');

    const endpoint = joinTab === 'volunteer' ? '/api/volunteers' : '/api/contacts';
    const payload = joinTab === 'volunteer' 
      ? { name: fullName, email: emailAddress, phone: contactNumber, skills, message: messageText }
      : { name: fullName, email: emailAddress, phone: contactNumber, message: messageText };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await safeJson(response);
      if (!response.ok) throw new Error(data.message || 'Submission failed');

      setSubmitResult(data.message || 'Submitted successfully!');
      // Reset fields
      setFullName('');
      setEmailAddress('');
      setContactNumber('');
      setSkills('');
      setMessageText('');
    } catch (err: any) {
      setSubmitError(err.message || 'An error occurred during submission.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="support-us" className="bg-white py-20 px-6 md:px-12 w-full text-left">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-start" id="join-us">
        
        {/* LEFT PANEL: Support the Cause (Donations) */}
        <div className="bg-stone-50 rounded-3xl p-8 md:p-10 border border-stone-200/60 shadow-xs flex flex-col h-full justify-between animate-fade-in-left">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Heart className="text-red-500 fill-red-500" size={24} />
              <h2 className="text-2xl md:text-3xl font-extrabold text-stone-800 tracking-tight">
                Support the Cause
              </h2>
            </div>
            <h3 className="text-[#d2ab51] font-bold text-sm tracking-wide border-l-2 border-[#d2ab51] pl-3 mb-6">
              Donate Today and be a reason for someone’s transformation.
            </h3>
            <p className="text-stone-600 text-sm md:text-base leading-relaxed mb-8">
              Your contribution can help us reach more children, parents, and educators with meaningful, value-based programs that nurture emotional strength, self-awareness, and inner growth.
            </p>

            <form onSubmit={handleDonateSubmit} className="space-y-5">
              {/* Name & Email for Donation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Your Name</label>
                  <input 
                    type="text" 
                    placeholder="E.g., Amit Sharma" 
                    value={donateName}
                    onChange={(e) => setDonateName(e.target.value)}
                    required
                    className="w-full bg-white border border-stone-200 rounded-lg py-2.5 px-3.5 text-xs focus:outline-hidden focus:border-[#d2ab51]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Your Email</label>
                  <input 
                    type="email" 
                    placeholder="E.g., amit@example.com" 
                    value={donateEmail}
                    onChange={(e) => setDonateEmail(e.target.value)}
                    required
                    className="w-full bg-white border border-stone-200 rounded-lg py-2.5 px-3.5 text-xs focus:outline-hidden focus:border-[#d2ab51]"
                  />
                </div>
              </div>

              {/* Amount Display */}
              <div className="relative">
                <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Contribution Amount</label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 p-1 bg-[#d2ab51]/15 text-[#d2ab51] rounded-md">
                    <Wallet size={16} />
                  </div>
                  <input 
                    type="number" 
                    placeholder="Enter amount" 
                    value={donateAmount || ''}
                    disabled={!customAmountActive}
                    onChange={(e) => setDonateAmount(Number(e.target.value))}
                    className="w-full bg-white border border-stone-200 rounded-lg py-3 pl-14 pr-4 font-mono font-bold text-sm text-stone-800 focus:outline-hidden focus:border-[#d2ab51]"
                  />
                </div>
              </div>

              {/* Preset Buttons */}
              <div className="flex flex-wrap gap-2 pt-2">
                <button 
                  type="button"
                  onClick={() => handlePresetClick(1000)}
                  className={`py-2 px-4 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                    donateAmount === 1000 && !customAmountActive
                      ? 'bg-[#d2ab51] text-stone-950 border-[#d2ab51]' 
                      : 'bg-white hover:bg-stone-100 text-stone-700 border-stone-200'
                  }`}
                >
                  ₹ 1000
                </button>
                <button 
                  type="button"
                  onClick={() => handlePresetClick(5000)}
                  className={`py-2 px-4 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                    donateAmount === 5000 && !customAmountActive
                      ? 'bg-[#d2ab51] text-stone-950 border-[#d2ab51]' 
                      : 'bg-white hover:bg-stone-100 text-stone-700 border-stone-200'
                  }`}
                >
                  ₹ 5000
                </button>
                <button 
                  type="button"
                  onClick={() => { setCustomAmountActive(true); }}
                  className={`py-2 px-4 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                    customAmountActive 
                      ? 'bg-[#d2ab51] text-stone-950 border-[#d2ab51]' 
                      : 'bg-white hover:bg-stone-100 text-stone-700 border-stone-200'
                  }`}
                >
                  ₹ Custom
                </button>
              </div>

              {donationError && (
                <div className="text-red-500 text-xs flex items-center gap-1">
                  <AlertCircle size={14} />
                  <span>{donationError}</span>
                </div>
              )}

              {/* Submit Button */}
              <button 
                type="submit"
                disabled={isDonating}
                className="w-full py-3.5 bg-[#d2ab51] hover:bg-[#c09b43] text-stone-950 font-bold text-sm rounded-lg transition-all shadow-sm cursor-pointer disabled:opacity-50"
              >
                {isDonating ? 'Processing Donation...' : 'DONATE NOW'}
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT PANEL: Join Us / Contact Forms */}
        <div className="bg-stone-50 rounded-3xl p-8 md:p-10 border border-stone-200/60 shadow-xs flex flex-col h-full justify-between animate-fade-in-right">
          <div>
            <div className="flex items-center justify-between mb-6 border-b border-stone-200 pb-3">
              <h2 className="text-2xl font-extrabold text-stone-800 tracking-tight flex items-center gap-2">
                Join us
              </h2>
              {/* Tab Selector */}
              <div className="flex bg-stone-200/60 p-1 rounded-lg">
                <button 
                  onClick={() => { setJoinTab('volunteer'); setSubmitError(''); setSubmitResult(''); }}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                    joinTab === 'volunteer' 
                      ? 'bg-white text-[#d2ab51] shadow-xs' 
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  Volunteer
                </button>
                <button 
                  onClick={() => { setJoinTab('contact'); setSubmitError(''); setSubmitResult(''); }}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                    joinTab === 'contact' 
                      ? 'bg-white text-[#d2ab51] shadow-xs' 
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  Contact Form
                </button>
              </div>
            </div>

            <form onSubmit={handleJoinSubmit} className="space-y-4">
              {/* Full Name */}
              <div className="relative">
                <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Full Name</label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-stone-400"><User size={14} /></span>
                  <input 
                    type="text" 
                    placeholder="E.g., Dr. Rajat Sen" 
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="w-full bg-white border border-stone-200 rounded-lg py-2.5 pl-10 pr-4 text-xs focus:outline-hidden focus:border-[#d2ab51]"
                  />
                </div>
              </div>

              {/* Email Address */}
              <div className="relative">
                <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Email Address</label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-stone-400"><Mail size={14} /></span>
                  <input 
                    type="email" 
                    placeholder="E.g., rajatsen@example.com" 
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    required
                    className="w-full bg-white border border-stone-200 rounded-lg py-2.5 pl-10 pr-4 text-xs focus:outline-hidden focus:border-[#d2ab51]"
                  />
                </div>
              </div>

              {/* Contact Number */}
              <div className="relative">
                <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Contact Number</label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-stone-400"><Phone size={14} /></span>
                  <input 
                    type="tel" 
                    placeholder="E.g., 9038022870" 
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    required
                    className="w-full bg-white border border-stone-200 rounded-lg py-2.5 pl-10 pr-4 text-xs focus:outline-hidden focus:border-[#d2ab51]"
                  />
                </div>
              </div>

              {/* Conditional Skills block for Volunteers */}
              {joinTab === 'volunteer' && (
                <div className="relative">
                  <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Relevant Skills / Domain</label>
                  <input 
                    type="text" 
                    placeholder="E.g., Teaching, Counseling, Public Relations" 
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg py-2.5 px-3.5 text-xs focus:outline-hidden focus:border-[#d2ab51]"
                  />
                </div>
              )}

              {/* Message */}
              <div className="relative">
                <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">Message</label>
                <div className="relative flex items-start">
                  <span className="absolute left-3 top-3.5 text-stone-400"><MessageSquare size={14} /></span>
                  <textarea 
                    rows={joinTab === 'volunteer' ? 2 : 4}
                    placeholder="Tell us more about how you'd like to collaborate..." 
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg py-2.5 pl-10 pr-4 text-xs focus:outline-hidden focus:border-[#d2ab51]"
                  />
                </div>
              </div>

              {submitError && (
                <div className="text-red-500 text-xs flex items-center gap-1">
                  <AlertCircle size={14} />
                  <span>{submitError}</span>
                </div>
              )}

              {submitResult && (
                <div className="text-emerald-600 text-xs flex items-center gap-1 font-bold">
                  <CheckCircle size={14} />
                  <span>{submitResult}</span>
                </div>
              )}

              {/* Submit Button */}
              <button 
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 bg-stone-900 hover:bg-stone-800 text-white font-bold text-sm rounded-lg transition-all shadow-sm cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? 'Sending Request...' : joinTab === 'volunteer' ? 'Join Now' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>

      </div>

      {/* Donation Success Receipt Modal */}
      {donationResult && (
        <div className="fixed inset-0 bg-stone-900/65 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl relative animate-scale-up border border-stone-200 p-8 text-center">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-500 mx-auto mb-4">
              <CheckCircle size={32} />
            </div>
            <h3 className="text-2xl font-extrabold text-stone-800 mb-2">
              Contribution Received!
            </h3>
            <p className="text-stone-500 text-sm mb-6">
              Thank you for supporting Susamskar Foundation. Your payment of <strong className="text-stone-800">₹{donationResult.amount}</strong> was processed successfully.
            </p>

            <div className="bg-stone-50 rounded-xl p-4 text-left space-y-2 border border-stone-100 mb-6 font-mono text-xs text-stone-600">
              <div>Donor Name: <span className="font-bold text-stone-800">{donationResult.name}</span></div>
              <div>Donor Email: <span className="font-bold text-stone-800">{donationResult.email}</span></div>
              <div>Transaction ID: <span className="font-bold text-stone-800">{donationResult.transactionId}</span></div>
              <div>Date: <span className="font-bold text-stone-800">{new Date(donationResult.createdAt).toLocaleDateString()}</span></div>
            </div>

            <button 
              onClick={() => setDonationResult(null)}
              className="w-full py-3 bg-[#d2ab51] hover:bg-[#c09b43] text-stone-950 font-bold text-xs rounded-lg transition-colors cursor-pointer"
            >
              Done & Close
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
