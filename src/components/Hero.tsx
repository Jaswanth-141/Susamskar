interface HeroProps {
  onScrollTo: (elementId: string) => void;
}

export default function Hero({ onScrollTo }: HeroProps) {
  return (
    <div className="relative w-full h-[85vh] md:h-[90vh] bg-stone-900 overflow-hidden flex items-center">
      {/* Background Image of Child with Sapling */}
      <div 
        className="absolute inset-0 w-full h-full bg-cover bg-center opacity-85 scale-105 transform transition-transform duration-10000"
        style={{ 
          backgroundImage: `linear-gradient(to right, rgba(0, 0, 0, 0.75) 30%, rgba(0, 0, 0, 0.2) 70%), url('https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1600&q=80')` 
        }}
      />

      <div className="max-w-7xl mx-auto w-full px-6 md:px-12 relative z-10 flex flex-col justify-between h-full py-16 md:py-24">
        {/* Main Hero Text Overlay */}
        <div className="my-auto max-w-2xl animate-fade-in-up">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white leading-[1.15] tracking-tight">
            Teaching <span className="text-[#d2ab51]">values</span>
            <br />
            through
            <br />
            <span className="relative inline-block">
              everyday life.
              <span className="absolute bottom-2 left-0 w-full h-[6px] bg-[#f97316] rounded-full opacity-90"></span>
            </span>
          </h1>
          <p className="mt-6 text-stone-300 text-base md:text-lg leading-relaxed font-normal max-w-lg">
            Nurturing self-awareness, character, and mental resilience in children, parents, and educators across India.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <button 
              onClick={() => onScrollTo('support-us')}
              className="px-6 py-3 rounded-md bg-[#d2ab51] hover:bg-[#c09b43] text-stone-950 font-bold transition-all shadow-md cursor-pointer hover:-translate-y-0.5"
            >
              Support Our Work
            </button>
            <button 
              onClick={() => onScrollTo('what-we-do')}
              className="px-6 py-3 rounded-md border-2 border-white text-white hover:bg-white/10 font-bold transition-all cursor-pointer hover:-translate-y-0.5"
            >
              Explore Programs
            </button>
          </div>
        </div>

        {/* Floating Pillars on Bottom Right */}
        <div className="absolute bottom-8 right-6 md:right-12 text-right hidden sm:block animate-fade-in">
          <div className="flex gap-6 md:gap-8 items-center bg-black/45 backdrop-blur-xs px-5 py-3 rounded-lg border border-white/10">
            <div className="flex flex-col text-center">
              <span className="text-white font-bold text-base md:text-lg">Living</span>
              <span className="w-1.5 h-1.5 bg-[#d2ab51] rounded-full mx-auto mt-1"></span>
            </div>
            <div className="h-6 w-px bg-white/20"></div>
            <div className="flex flex-col text-center">
              <span className="text-white font-bold text-base md:text-lg">Loving</span>
              <span className="w-1.5 h-1.5 bg-[#f97316] rounded-full mx-auto mt-1"></span>
            </div>
            <div className="h-6 w-px bg-white/20"></div>
            <div className="flex flex-col text-center">
              <span className="text-white font-bold text-base md:text-lg">Learning</span>
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full mx-auto mt-1"></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
