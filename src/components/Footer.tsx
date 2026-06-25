import { MapPin, Mail, Phone, Heart, Calendar } from 'lucide-react';
import { GalleryItem } from '../types';

interface FooterProps {
  gallery: GalleryItem[];
  isLoading: boolean;
}

export default function Footer({ gallery, isLoading }: FooterProps) {
  // Fallback 6 images for the gallery grid in case API is empty
  const defaultImages = [
    'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=150&q=80',
    'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?auto=format&fit=crop&w=150&q=80',
    'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=150&q=80',
    'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=150&q=80',
    'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=150&q=80',
    'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=150&q=80'
  ];

  const galleryItems = gallery.length >= 6 ? gallery.slice(0, 6) : [];

  return (
    <footer id="gallery" className="bg-[#111827] text-stone-300 py-16 px-6 md:px-12 w-full text-left border-t border-stone-800">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
        
        {/* Column 1: Google Map Embed */}
        <div className="lg:col-span-4 flex flex-col h-full justify-between">
          <div className="rounded-2xl overflow-hidden h-56 border border-stone-800 shadow-lg relative bg-stone-900">
            <iframe 
              title="Susamskar Office Map"
              src="https://maps.google.com/maps?q=Karunamoyee%20Housing%20Estate,%20Sector%20II,%20Salt%20Lake,%20Kolkata&t=&z=14&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
          <span className="text-[10px] text-stone-500 font-mono tracking-widest mt-2 block text-center sm:text-left">
            OFFICE GEOLOCATION • KOLKATA, INDIA
          </span>
        </div>

        {/* Column 2: GET IN TOUCH */}
        <div className="lg:col-span-4 flex flex-col justify-start space-y-6">
          <div>
            <h3 className="text-white font-extrabold text-sm tracking-widest uppercase mb-4 relative pb-2">
              GET IN TOUCH
              <span className="absolute bottom-0 left-0 w-8 h-[2px] bg-[#d2ab51]"></span>
            </h3>
            
            <ul className="space-y-4 text-xs leading-relaxed font-normal text-stone-400">
              <li className="flex items-start gap-3">
                <MapPin size={16} className="text-[#d2ab51] shrink-0 mt-0.5" />
                <span>
                  <strong>Address:</strong> F - 13/2, Karunamoyee Housing Estate,<br />
                  Sector II, Salt Lake, Kolkata - 700091
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={16} className="text-[#d2ab51] shrink-0" />
                <a href="mailto:susamskar@gmail.com" className="hover:text-white transition-colors">
                  <strong>Email:</strong> susamskar@gmail.com
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone size={16} className="text-[#d2ab51] shrink-0 mt-0.5" />
                <span>
                  <strong>Phone:</strong> 9038022870, 8670913532, 9733425118
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Column 3: GALLERY (Grid of thumbnails) */}
        <div className="lg:col-span-4">
          <h3 className="text-white font-extrabold text-sm tracking-widest uppercase mb-4 relative pb-2">
            GALLERY
            <span className="absolute bottom-0 left-0 w-8 h-[2px] bg-[#d2ab51]"></span>
          </h3>

          {/* 3x2 Grid */}
          <div className="grid grid-cols-3 gap-2 animate-fade-in">
            {isLoading ? (
              [1, 2, 3, 4, 5, 6].map((num) => (
                <div key={num} className="bg-stone-800 rounded-lg aspect-square animate-pulse"></div>
              ))
            ) : galleryItems.length > 0 ? (
              galleryItems.map((item) => (
                <div 
                  key={item._id}
                  className="rounded-lg overflow-hidden aspect-square border border-stone-800 hover:border-[#d2ab51] hover:scale-103 transition-all cursor-pointer relative group shadow-xs"
                  title={item.title}
                >
                  <img 
                    src={item.imageUrl} 
                    alt={item.title} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-1 text-[8px] text-center text-white font-bold leading-tight">
                    {item.category}
                  </div>
                </div>
              ))
            ) : (
              defaultImages.map((src, idx) => (
                <div 
                  key={idx}
                  className="rounded-lg overflow-hidden aspect-square border border-stone-800 hover:border-[#d2ab51] hover:scale-103 transition-all cursor-pointer relative group shadow-xs"
                >
                  <img 
                    src={src} 
                    alt={`Default ${idx + 1}`} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Copyright Footer */}
      <div className="max-w-7xl mx-auto border-t border-stone-800/65 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center text-[11px] text-stone-500 font-medium gap-4">
        <div>
          © {new Date().getFullYear()} Susamskar Foundation. All rights reserved.
        </div>
        <div className="flex items-center gap-1.5">
          <span>Shaping Positive Futures through Value-based Education</span>
          <Heart size={10} className="text-red-500 fill-red-500" />
        </div>
      </div>
    </footer>
  );
}
