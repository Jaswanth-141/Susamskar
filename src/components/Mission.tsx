import { useState } from 'react';
import { X, BookOpen, Users, Award, ShieldAlert, Sparkles, HeartHandshake } from 'lucide-react';

interface Initiative {
  id: string;
  title: string;
  description: string;
  image: string;
  fullDetail: string;
  icon: any;
}

export default function Mission() {
  const [activeModal, setActiveModal] = useState<Initiative | null>(null);

  const initiatives: Initiative[] = [
    {
      id: 'yep',
      title: 'Youth Empowerment Program (YEP)',
      description: 'Equipping youth with dynamic life skills, leadership training, and emotional intelligence to drive positive change.',
      image: 'https://susamskar-foundation-mjks.vercel.app/images/kids_smil.jpg',
      icon: Users,
      fullDetail: 'The Youth Empowerment Program (YEP) is designed to cultivate leadership qualities, ethical values, and emotional stability in young boys and girls. Our curriculum targets life-skills education, public speaking, decision-making, and critical analysis. Through social engagement drives, field activities, and collaborative community service projects, youth learn to translate inner values into constructive, compassionate action.'
    },
    {
      id: 'wealthy-hearts',
      title: 'Wealthy Hearts',
      description: 'Using music, arts, and theatrical drama to inculcate deep ethical values and inspire creative expression in young minds.',
      image: 'https://susamskar-foundation-mjks.vercel.app/images/wealth.jpeg',
      icon: Sparkles,
      fullDetail: 'Wealthy Hearts employs the powerful mediums of theatre, performing arts, and music to communicate moral and ethical dilemmas. This creative approach helps children empathize with characters, analyze consequences of actions, and resolve conflicts mindfully. Through regular stage performances, interactive group singing, and art-based reflection, we build confidence, self-worth, and a deep appreciation for collaborative creation.'
    },
    {
      id: 'weaving-values',
      title: 'Weaving Values Through Teaching',
      description: 'Teachers\' seminars focusing on value integration, mindfulness, and heart-centric pedagogical strategies.',
      image: 'https://susamskar-foundation-mjks.vercel.app/images/teaching.jpeg',
      icon: BookOpen,
      fullDetail: 'We believe that teachers are the ultimate weavers of future societies. This program conducts structured seminars, workshops, and retreats for school teachers and educators. We share teaching methodologies that weave ethical values, emotional intelligence, and stress management directly into academic lessons. Teachers are trained in active listening, classroom mindfulness, and compassionate discipline.'
    },
    {
      id: 'rekindling-hearts',
      title: 'Rekindling Hearts',
      description: 'School-based experiential sessions focused on core human values: honesty, resilience, and empathy.',
      image: 'https://susamskar-foundation-mjks.vercel.app/images/rekindling.jpg',
      icon: Award,
      fullDetail: 'Rekindling Hearts brings experiential, play-based character education to classroom environments. Designed as weekly/monthly sessions, we use structured games, moral fables, and reflection exercises to make values like truthfulness, perseverance, respect, and empathy intuitive and delightful for students. We partner with primary and secondary schools across India to build supportive peer environments.'
    },
    {
      id: 'positive-parenting',
      title: 'Positive Parenting Workshops',
      description: 'Workshops for parents to foster compassionate communication, parent-child bonding, and mindful growth.',
      image: 'https://susamskar-foundation-mjks.vercel.app/images/parenting.jpg',
      icon: HeartHandshake,
      fullDetail: 'Parenting in the digital age presents unique challenges. Our Positive Parenting Workshops offer a safe space for parents to connect, reflect, and share. We discuss strategies for emotional containment, active listening, managing digital consumption, and establishing mutual respect at home. The goal is to shift from reactive parenting to responsive, loving parenting.'
    },
    {
      id: 'inner-voice',
      title: 'Inner Voice',
      description: 'Professional counseling, emotional guidance, and supportive listening services for students and parents.',
      image: 'https://susamskar-foundation-mjks.vercel.app/images/counseling.jpeg',
      icon: ShieldAlert,
      fullDetail: 'Inner Voice is a dedicated counseling wing providing one-on-one psychological support, academic stress counseling, and personal development mentoring. Facilitated by empathetic, certified professionals, this service offers a completely confidential, non-judgmental space for students and parents experiencing emotional, relational, or educational distress, helping them find clarity and build inner resilience.'
    }
  ];

  return (
    <section id="what-we-do" className="bg-[#fbf9f0] py-20 px-6 md:px-12 w-full text-center">
      <div className="max-w-7xl mx-auto">
        {/* Section Heading */}
        <div className="mb-14">
          <h2 className="text-3xl md:text-4xl font-extrabold text-stone-800 tracking-tight relative inline-block">
            Our Mission in Action
            <span className="block w-24 h-1 bg-[#d2ab51] mx-auto mt-3 rounded-full"></span>
          </h2>
          <p className="mt-6 text-stone-600 text-sm md:text-base max-w-3xl mx-auto leading-relaxed font-medium">
            Rooted in the values of self-awareness, discipline, emotional intelligence, and social responsibility, our initiatives integrate the wisdom of ancient Indian traditions with contemporary pedagogical approaches.
          </p>
        </div>

        {/* Dynamic Bento/Grid Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
          {initiatives.map((item, idx) => (
            <div 
              key={item.id}
              className="bg-white rounded-2xl overflow-hidden shadow-xs border border-stone-200/60 hover:shadow-md hover:border-[#d2ab51]/40 transition-all duration-300 flex flex-col h-full group"
            >
              {/* Image */}
              <div className="relative h-56 overflow-hidden">
                <img 
                  src={item.image} 
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-linear-to-t from-stone-900/40 to-transparent"></div>
              </div>

              {/* Body */}
              <div className="p-6 flex flex-col justify-between flex-grow">
                <div>
                  <h3 className="text-lg font-bold text-stone-800 leading-snug group-hover:text-[#d2ab51] transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-stone-500 text-sm leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-stone-400">
                    <item.icon size={16} />
                    <span className="text-xs font-semibold uppercase tracking-wider">{item.id === 'yep' ? 'Youth' : item.id === 'inner-voice' ? 'Counsel' : 'Program'}</span>
                  </div>
                  <button 
                    onClick={() => setActiveModal(item)}
                    className="px-4 py-2 text-xs font-bold text-stone-800 bg-[#d2ab51]/15 hover:bg-[#d2ab51] hover:text-stone-950 rounded-lg transition-all"
                  >
                    Read More
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Program Details Modal Overlay */}
      {activeModal && (
        <div className="fixed inset-0 bg-stone-900/65 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl relative animate-scale-up border border-stone-200">
            {/* Header image in modal */}
            <div className="relative h-64 w-full">
              <img 
                src={activeModal.image} 
                alt={activeModal.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-linear-to-t from-stone-950 to-transparent opacity-85"></div>
              <button 
                onClick={() => setActiveModal(null)}
                className="absolute top-4 right-4 p-2 bg-black/55 text-white rounded-full hover:bg-[#d2ab51] hover:text-stone-950 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
              <div className="absolute bottom-6 left-6 right-6">
                <span className="px-2.5 py-1 text-[10px] font-bold tracking-widest uppercase text-stone-950 bg-[#d2ab51] rounded">
                  INITIATIVE SUMMARY
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-white mt-2 drop-shadow-md">
                  {activeModal.title}
                </h3>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-8 text-left">
              <p className="text-[#d2ab51] font-bold text-sm tracking-wide border-l-3 border-[#d2ab51] pl-3 mb-4 italic">
                "{activeModal.description}"
              </p>
              <div className="text-stone-600 text-sm leading-relaxed whitespace-pre-line mt-4">
                {activeModal.fullDetail}
              </div>

              <div className="mt-8 pt-6 border-t border-stone-100 flex justify-end gap-3">
                <button 
                  onClick={() => setActiveModal(null)}
                  className="px-5 py-2.5 rounded-lg border border-stone-200 text-stone-700 font-bold text-xs hover:bg-stone-50 transition-all cursor-pointer"
                >
                  Close Window
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
