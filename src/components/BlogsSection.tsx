import { useState } from 'react';
import { Calendar, User, BookOpen, ChevronRight, X, AlertCircle } from 'lucide-react';
import { Blog } from '../types';

interface BlogsSectionProps {
  blogs: Blog[];
  isLoading: boolean;
}

export default function BlogsSection({ blogs, isLoading }: BlogsSectionProps) {
  const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);

  return (
    <section id="blogs" className="bg-[#fbf9f0] py-20 px-6 md:px-12 w-full text-left">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Heading */}
        <div className="mb-14 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold text-stone-800 tracking-tight relative inline-block">
            Our Blogs
            <span className="block w-24 h-1 bg-[#d2ab51] mx-auto mt-3 rounded-full"></span>
          </h2>
          <p className="mt-6 text-stone-500 text-sm md:text-base max-w-2xl mx-auto leading-relaxed font-medium">
            Our blog shares real stories, insights, and reflections from our classrooms, counseling sessions, and community.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: Large Hero Image with Thank You card */}
          <div className="lg:col-span-5 rounded-3xl overflow-hidden shadow-md border-4 border-white transform hover:scale-101 transition-all duration-300 relative h-96 sm:h-[450px] animate-fade-in-left">
            <img 
              src="https://susamskar-foundation-mjks.vercel.app/images/thanky.jpg" // Smiling girl with colorful drawing
              alt="Thank you child" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            {/* Absolute Overlay Accent */}
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/40 via-transparent to-transparent"></div>
            <div className="absolute bottom-6 left-6 right-6">
              <span className="bg-white/90 backdrop-blur-xs text-stone-950 font-bold px-4 py-2 rounded-xl text-xs sm:text-sm shadow-sm inline-block font-sans">
                "Thank You" from our children!
              </span>
            </div>
          </div>

          {/* Right Column: Dynamic Blogs List */}
          <div className="lg:col-span-7 space-y-6 flex flex-col justify-between h-full animate-fade-in-right">
            
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((num) => (
                  <div key={num} className="bg-white/60 rounded-2xl h-24 animate-pulse border border-stone-200/50"></div>
                ))}
              </div>
            ) : blogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-4 border border-dashed border-stone-200 rounded-2xl bg-white max-w-md mx-auto">
                <AlertCircle size={32} className="text-[#d2ab51] mb-2" />
                <span className="text-stone-700 font-bold text-sm">No Blog Posts Yet</span>
                <p className="text-stone-500 text-xs mt-1 text-center">Stay tuned! Our educational members are preparing insightful articles.</p>
              </div>
            ) : (
              <div className="space-y-5">
                {blogs.slice(0, 3).map((blog) => (
                  <div 
                    key={blog._id}
                    onClick={() => setSelectedBlog(blog)}
                    className="bg-white p-5 md:p-6 rounded-2xl border border-stone-200/50 hover:border-[#d2ab51]/40 shadow-xs hover:shadow-md cursor-pointer transition-all flex flex-col sm:flex-row gap-4 items-start group"
                  >
                    {/* Tiny thumbnail */}
                    <div className="w-24 h-24 rounded-xl overflow-hidden bg-stone-100 shrink-0 self-center hidden sm:block">
                      <img 
                        src={blog.image} 
                        alt={blog.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    {/* Meta & Title */}
                    <div className="flex-grow space-y-2">
                      <h3 className="text-base md:text-lg font-extrabold text-stone-800 leading-snug group-hover:text-[#d2ab51] transition-colors">
                        {blog.title}
                      </h3>
                      <p className="text-stone-500 text-xs line-clamp-2">
                        {blog.subtitle}
                      </p>
                      
                      {/* Meta Footer */}
                      <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-stone-400 font-semibold uppercase tracking-wider">
                        <div className="flex items-center gap-1">
                          <User size={12} className="text-[#d2ab51]" />
                          <span>{blog.author}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar size={12} />
                          <span>{new Date(blog.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                        </div>
                      </div>
                    </div>

                    <div className="self-center p-2 bg-[#d2ab51]/10 text-[#d2ab51] rounded-full group-hover:bg-[#d2ab51] group-hover:text-stone-950 transition-colors shrink-0">
                      <ChevronRight size={16} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Read More Blogs list Button on bottom right */}
            {blogs.length > 0 && (
              <div className="flex justify-end pt-4">
                <button 
                  onClick={() => setSelectedBlog(blogs[0])}
                  className="px-6 py-3 bg-[#d2ab51] hover:bg-[#c09b43] text-stone-950 font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <BookOpen size={14} />
                  <span>Read Primary Article</span>
                </button>
              </div>
            )}

          </div>

        </div>

      </div>

      {/* Blog Article Reader Modal */}
      {selectedBlog && (
        <div className="fixed inset-0 bg-stone-900/65 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] overflow-y-auto shadow-2xl relative animate-scale-up border border-stone-200">
            {/* Header image in modal */}
            <div className="relative h-72 w-full bg-stone-100">
              <img 
                src={selectedBlog.image} 
                alt={selectedBlog.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/95 via-stone-950/40 to-transparent"></div>
              <button 
                onClick={() => setSelectedBlog(null)}
                className="absolute top-4 right-4 p-2 bg-black/55 text-white rounded-full hover:bg-[#d2ab51] hover:text-stone-950 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
              <div className="absolute bottom-6 left-6 right-6">
                <span className="px-2.5 py-1 text-[10px] font-bold tracking-widest uppercase text-stone-950 bg-[#d2ab51] rounded">
                  FOUNDATION INSIGHT
                </span>
                <h3 className="text-xl sm:text-2xl md:text-3xl font-black text-white mt-2 drop-shadow-sm">
                  {selectedBlog.title}
                </h3>
              </div>
            </div>

            {/* Modal Body Content */}
            <div className="p-8 text-left">
              {/* Meta information panel */}
              <div className="flex flex-wrap items-center gap-6 pb-4 border-b border-stone-100 text-xs text-stone-500 font-bold">
                <div className="flex items-center gap-1.5">
                  <span className="p-1 bg-[#d2ab51]/15 text-[#d2ab51] rounded">
                    <User size={13} />
                  </span>
                  <span>Written by: <strong className="text-stone-800">{selectedBlog.author}</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="p-1 bg-stone-100 text-stone-500 rounded">
                    <Calendar size={13} />
                  </span>
                  <span>Date: <strong className="text-stone-800">{new Date(selectedBlog.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}</strong></span>
                </div>
              </div>

              {/* Subtitle */}
              <p className="mt-6 text-stone-800 font-bold text-sm leading-relaxed border-l-3 border-[#d2ab51] pl-4 italic">
                "{selectedBlog.subtitle}"
              </p>

              {/* Body */}
              <div className="mt-6 text-stone-600 text-sm leading-relaxed whitespace-pre-line prose max-w-none">
                {selectedBlog.content}
              </div>

              {/* Actions */}
              <div className="mt-8 pt-6 border-t border-stone-100 flex justify-end">
                <button 
                  onClick={() => setSelectedBlog(null)}
                  className="px-6 py-2.5 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
                >
                  Close Article
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </section>
  );
}
