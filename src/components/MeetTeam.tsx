import { ChevronLeft, ChevronRight, GraduationCap, Briefcase } from 'lucide-react';

interface TeamMember {
  name: string;
  role: string;
  credentials: string;
  image: string;
}

export default function MeetTeam() {
  const team: TeamMember[] = [
    {
      name: 'Dr. Nijwm Wari',
      role: 'Professor, IIT Bhubaneswar',
      credentials: 'B.Tech, M.Tech, and Ph.D from IIT Kharagpur',
      image: 'https://susamskar-foundation-mjks.vercel.app/images/NitaiRam_pr.jpeg'
    },
    {
      name: 'Supriya Hazra',
      role: 'Ex-PR and Marketing Officer',
      credentials: 'Warner Bros. Inc.',
      image: 'https://susamskar-foundation-mjks.vercel.app/images/supriya_mataji.jpeg'
    },
    {
      name: 'Niladri Hazra',
      role: 'Ex-Director',
      credentials: 'Geological Survey of India',
      image: 'https://susamskar-foundation-mjks.vercel.app/images/nilanchal_pr.jpeg'
    },
    {
      name: 'Pawan Thakur',
      role: 'Physics Lecturer',
      credentials: 'SVN Public School, Nahan',
      image: 'https://susamskar-foundation-mjks.vercel.app/images/pawan_pr.jpeg'
    },
    {
      name: 'Jayati Goswami',
      role: 'Head Mistress',
      credentials: 'Lakshmipat Singhania Academy, Kolkata',
      image: 'https://susamskar-foundation-mjks.vercel.app/images/jayati_mataji.jpeg'
    }
  ];

  return (
    <section className="bg-white py-20 px-6 md:px-12 w-full text-left border-b border-stone-100">
      <div className="max-w-7xl mx-auto">
        {/* Section Heading */}
        <div className="mb-14">
          <h2 className="text-3xl md:text-4xl font-extrabold text-stone-800 tracking-tight">
            Meet The Team
          </h2>
          <p className="text-stone-500 font-bold text-sm tracking-wide mt-2 flex items-center gap-1.5">
            <span className="text-[#d2ab51] text-lg">|</span> Organisational members
          </p>
        </div>

        {/* Horizontal Carousel or Grid layout based on responsive breakpoints */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 animate-fade-in-up">
          {team.map((member, idx) => (
            <div 
              key={idx}
              className="bg-white rounded-2xl overflow-hidden border border-stone-200/50 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col hover:border-[#d2ab51]/30 group"
            >
              {/* Member Profile Image */}
              <div className="relative h-64 overflow-hidden bg-stone-100">
                <img 
                  src={member.image} 
                  alt={member.name}
                  className="w-full h-full object-cover grayscale-15 group-hover:grayscale-0 group-hover:scale-102 transition-all duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-900/35 to-transparent"></div>
              </div>

              {/* Member Description */}
              <div className="p-4 flex flex-col justify-between flex-grow">
                <div>
                  <h3 className="text-sm md:text-base font-extrabold text-stone-800 leading-snug group-hover:text-[#d2ab51] transition-colors">
                    {member.name}
                  </h3>
                  
                  <div className="mt-2 space-y-1.5">
                    <div className="flex items-start gap-1 text-stone-500">
                      <Briefcase size={12} className="text-[#d2ab51] shrink-0 mt-0.5" />
                      <span className="text-xs font-semibold leading-tight">{member.role}</span>
                    </div>
                    <div className="flex items-start gap-1 text-stone-400">
                      <GraduationCap size={12} className="text-stone-400 shrink-0 mt-0.5" />
                      <span className="text-[11px] leading-tight font-medium italic">{member.credentials}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
