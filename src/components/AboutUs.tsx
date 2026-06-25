import { useState } from 'react';
import { ArrowRight, ChevronRight, Milestone, Compass, BookOpen, Target, X } from 'lucide-react';

export default function AboutUs() {
  const [showStoryModal, setShowStoryModal] = useState(false);

  return (
    <section id="about-us" className="bg-[#fbf9f0] py-20 px-6 md:px-12 w-full text-left">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Left Column: Descriptive Text */}
        <div className="lg:col-span-7 flex flex-col justify-center animate-fade-in-left">
          <h2 className="text-3xl md:text-4xl font-extrabold text-stone-800 tracking-tight relative inline-block mb-8">
            About Us !
            <span className="block w-20 h-1 bg-[#d2ab51] mt-3 rounded-full"></span>
          </h2>

          <div className="space-y-6 text-stone-600 font-medium text-sm md:text-base leading-relaxed">
            <p>
              Founded in 2013, Susamskar Foundation is a registered non-profit social initiative aims from the vision of a large section of dedicated teachers and professionals from Dhrangadhra, united by a shared commitment to shaping positive futures through value-based education and community development.
            </p>
            <p>
              What began as a focused initiative slowly matured with like-minded educators, volunteers, and thought leaders across cities, towns, villages, traditions, and communities focusing together. We approached a diverse range of populations, from rural communities to urban centers, ensuring that our programs reach those who need them most.
            </p>
          </div>

          <div className="mt-8">
            <button 
              onClick={() => setShowStoryModal(true)}
              className="flex items-center gap-2 group text-stone-800 font-bold hover:text-[#d2ab51] transition-colors cursor-pointer text-sm md:text-base"
            >
              <span>Know Us Better</span>
              <ArrowRight size={18} className="transform transition-transform group-hover:translate-x-1 text-[#d2ab51]" />
            </button>
          </div>
        </div>

        {/* Right Column: Mini Gallery & Link */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center gap-4 md:flex-row lg:flex-col xl:flex-row animate-fade-in-right">
          <div className="relative w-44 h-44 rounded-2xl overflow-hidden shadow-md transform -rotate-2 hover:rotate-0 transition-all duration-300 border-2 border-white">
            <img 
              src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=400&q=80" 
              alt="Classroom study" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="relative w-44 h-44 rounded-2xl overflow-hidden shadow-md transform rotate-3 hover:rotate-0 transition-all duration-300 border-2 border-white">
            <img 
              src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=400&q=80" 
              alt="Community interaction" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

      </div>

      {/* "Know Us Better" Detailed Story Modal */}
      {showStoryModal && (
        <div className="fixed inset-0 bg-stone-900/65 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl relative animate-scale-up border border-stone-200 p-8">
            <button 
              onClick={() => setShowStoryModal(false)}
              className="absolute top-4 right-4 p-1.5 text-stone-400 hover:text-stone-800 rounded-full hover:bg-stone-50 transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>

            {/* Modal Heading */}
            <div className="mb-6">
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#d2ab51] block mb-1">
                OUR EVOLUTION
              </span>
              <h3 className="text-2xl font-extrabold text-stone-800">
                Susamskar Journey & Milestones
              </h3>
            </div>

            {/* Journey Grid */}
            <div className="space-y-6 text-stone-600 text-sm leading-relaxed">
              <div className="flex gap-4">
                <div className="p-2 bg-[#d2ab51]/15 text-[#d2ab51] rounded-lg h-fit shrink-0">
                  <Milestone size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-stone-800 text-base">Inception in Dhrangadhra (2013)</h4>
                  <p className="mt-1 text-xs">
                    Formed by a collective of high school teachers and professionals deeply concerned by the absence of character formulation in mainstream curriculum. The first pilot programs were initiated with 50 students in rural Gujarat.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="p-2 bg-[#d2ab51]/15 text-[#d2ab51] rounded-lg h-fit shrink-0">
                  <Compass size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-stone-800 text-base">State Expansion (2017)</h4>
                  <p className="mt-1 text-xs">
                    Matured into a recognized organization with secondary branches spanning Salt Lake (Kolkata), Kharagpur, and Medinipur. Introduced specialized programs for parents and teacher seminars to cultivate a complete circle of support around children.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="p-2 bg-[#d2ab51]/15 text-[#d2ab51] rounded-lg h-fit shrink-0">
                  <Target size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-stone-800 text-base">Our Core Philosophy</h4>
                  <p className="mt-1 text-xs">
                    We combine the character guidelines of ancient Indian wisdom (compassion, truth, selfless-action, inner reflection) with modern psychological scaffolding (cognitive-behavioral containment, active listening, stress management) to prepare balanced citizens.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-stone-100 flex justify-end">
              <button 
                onClick={() => setShowStoryModal(false)}
                className="px-5 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs transition-colors cursor-pointer"
              >
                Done Reading
              </button>
            </div>

          </div>
        </div>
      )}
    </section>
  );
}
