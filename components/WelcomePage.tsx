import React from 'react';
import { StarLogo, ArrowRightIcon } from './Icons';

interface WelcomePageProps {
  onStart: () => void;
}

const WelcomePage: React.FC<WelcomePageProps> = ({ onStart }) => {
  return (
    <div className="h-screen w-full bg-brand-black flex flex-col items-center justify-center text-center p-6 relative overflow-hidden">
       {/* Ambient Background */}
       <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
          <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] bg-brand-purple/10 rounded-full blur-[100px] animate-pulse"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[50vw] h-[50vw] bg-brand-purpleDark/20 rounded-full blur-[100px]"></div>
       </div>

       <div className="z-10 flex flex-col items-center max-w-3xl space-y-8 animate-[fadeIn_1s_ease-out]">
          
          {/* Logo Container */}
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-brand-purple to-brand-accent rounded-full blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
            <div className="relative p-8 bg-brand-dark rounded-full border border-brand-purple/20 shadow-2xl">
                <StarLogo className="w-24 h-24 md:w-32 md:h-32 text-brand-purple drop-shadow-[0_0_15px_rgba(139,92,246,0.5)]" />
            </div>
          </div>
          
          {/* Text Content */}
          <div className="space-y-4">
            <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tighter">
              Star Committee <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-purple to-brand-accent">Evaluator</span>
            </h1>
            <p className="text-lg md:text-2xl text-gray-400 max-w-2xl mx-auto font-light">
              Streamline your recruitment process with dynamic evaluation forms, real-time scoring, and automated reporting.
            </p>
          </div>

          {/* CTA Button */}
          <button 
            onClick={onStart}
            className="group relative px-8 py-4 bg-brand-purple hover:bg-brand-purpleDark text-white text-lg md:text-xl font-bold rounded-full transition-all shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:shadow-[0_0_30px_rgba(139,92,246,0.5)] hover:-translate-y-1 flex items-center gap-3 overflow-hidden"
          >
            <span className="relative z-10">Start New Session</span>
            <ArrowRightIcon className="relative z-10 w-6 h-6 group-hover:translate-x-1 transition-transform" />
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
          </button>
       </div>
       
       {/* Footer */}
       <div className="absolute bottom-8 text-gray-600 text-xs uppercase tracking-widest">
          Star System v2.0 • Secured & Confidential
       </div>
    </div>
  );
};

export default WelcomePage;
