import { Calendar as CalendarIcon, MapPin, AlertCircle } from 'lucide-react';
import { Event } from '../types';

interface CalendarProps {
  events: Event[];
  isLoading: boolean;
}

export default function Calendar({ events, isLoading }: CalendarProps) {
  // Helper to parse dates into Day and Month
  const parseDate = (dateStr: string) => {
    try {
      const dateObj = new Date(dateStr);
      if (isNaN(dateObj.getTime())) {
        // Fallback for custom date formats like "12 JUNE"
        const parts = dateStr.split(' ');
        if (parts.length >= 2) {
          return { day: parts[0], month: parts[1].substring(0, 4).toUpperCase() };
        }
        return { day: dateStr.slice(-2), month: 'DATE' };
      }
      const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
      return {
        day: dateObj.getDate().toString().padStart(2, '0'),
        month: months[dateObj.getMonth()]
      };
    } catch {
      return { day: '12', month: 'JUN' };
    }
  };

  return (
    <section id="events" className="bg-white py-20 px-6 md:px-12 w-full text-center">
      <div className="max-w-7xl mx-auto">
        {/* Section Heading */}
        <div className="mb-14">
          <h2 className="text-3xl md:text-4xl font-extrabold text-stone-800 tracking-tight relative inline-block">
            Mark Your Calendar 📅
            <span className="block w-24 h-1 bg-[#d2ab51] mx-auto mt-3 rounded-full"></span>
          </h2>
          <p className="mt-6 text-stone-500 text-sm md:text-base max-w-2xl mx-auto leading-relaxed font-medium">
            Explore what's ahead as we bring value education and inner development to new communities and classrooms.
          </p>
        </div>

        {/* Loading skeleton */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((num) => (
              <div key={num} className="bg-stone-50 rounded-2xl h-96 animate-pulse border border-stone-100"></div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 border border-dashed border-stone-200 rounded-2xl bg-stone-50 max-w-lg mx-auto">
            <AlertCircle size={36} className="text-[#d2ab51] mb-3" />
            <span className="text-stone-700 font-bold text-sm">No Scheduled Events</span>
            <p className="text-stone-500 text-xs mt-1 text-center">Check back later or register as a volunteer to receive updates.</p>
          </div>
        ) : (
          /* Events Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
            {events.map((event, idx) => {
              const { day, month } = parseDate(event.date);
              // Alternating date badge background color like the screenshot (gold, blue/teal, green)
              const badgeColors = [
                'bg-[#d2ab51] text-stone-950',
                'bg-sky-400 text-stone-950',
                'bg-emerald-500 text-white'
              ];
              const badgeColor = badgeColors[idx % badgeColors.length];

              return (
                <div 
                  key={event._id}
                  className="bg-stone-50 rounded-2xl overflow-hidden border border-stone-200/50 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col h-full hover:border-[#d2ab51]/20 group"
                >
                  {/* Event Image */}
                  <div className="relative h-56 overflow-hidden bg-stone-200">
                    <img 
                      src={event.image} 
                      alt={event.title}
                      className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent"></div>
                    
                    {/* Calendar Badge overlay on bottom-right of image */}
                    <div className={`absolute bottom-4 right-4 ${badgeColor} py-1.5 px-3 rounded-lg flex flex-col items-center justify-center font-sans font-bold shadow-sm leading-none min-w-[52px]`}>
                      <span className="text-lg md:text-xl tracking-tight font-black">{day}</span>
                      <span className="text-[9px] uppercase tracking-wider mt-1">{month}</span>
                    </div>

                    {/* Status indicator on top-left of image */}
                    <div className="absolute top-4 left-4">
                      <span className={`text-[10px] uppercase font-bold tracking-widest px-2.5 py-1 rounded shadow-sm ${
                        event.status === 'completed' 
                          ? 'bg-stone-900/70 text-stone-200' 
                          : 'bg-[#f97316]/95 text-white'
                      }`}>
                        {event.status === 'completed' ? 'Past Action' : 'Upcoming'}
                      </span>
                    </div>
                  </div>

                  {/* Event Details */}
                  <div className="p-6 flex flex-col justify-between flex-grow">
                    <div>
                      <h3 className="text-lg font-extrabold text-stone-800 leading-snug group-hover:text-[#d2ab51] transition-colors flex gap-2">
                        <span className="text-[#d2ab51]">|</span>
                        {event.title}
                      </h3>
                      <p className="mt-3 text-stone-600 text-sm leading-relaxed font-normal">
                        {event.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-stone-200/60 flex items-start gap-2 text-stone-500">
                      <MapPin size={14} className="text-[#d2ab51] shrink-0 mt-0.5" />
                      <span className="text-xs leading-relaxed font-medium">{event.location}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
