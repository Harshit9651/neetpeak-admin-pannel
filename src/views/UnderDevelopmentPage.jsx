import React from 'react';
import { Wrench, Code2, Rocket, Clock } from 'lucide-react';
import "../styles/process.css"

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-blue-500 to-indigo-600 flex items-center justify-center p-4 overflow-hidden relative">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-white/5 rounded-full animate-pulse delay-1000"></div>
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-white/10 rounded-full animate-bounce delay-500"></div>
        <div className="absolute bottom-1/4 right-1/4 w-24 h-24 bg-white/15 rounded-full animate-bounce delay-700"></div>
      </div>

      {/* Main content */}
      <div className="relative z-10 text-center max-w-4xl mx-auto">
        {/* Logo/Icon section */}
        <div className="mb-8 animate-fadeInUp">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full mb-6 animate-spin-slow">
            <Code2 className="w-12 h-12 text-white" />
          </div>
        </div>

        {/* Main heading */}
        <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 animate-fadeInUp delay-300">
          Under
          <span className="block bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent animate-shimmer">
            Development
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-xl md:text-2xl text-blue-100 mb-8 animate-fadeInUp delay-500 leading-relaxed">
          We're crafting something amazing for you.<br />
          Our team is working hard to bring you an incredible experience.
        </p>

        {/* Feature icons */}
        <div className="flex justify-center space-x-8 mb-12 animate-fadeInUp delay-700">
          <div className="flex flex-col items-center group">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
              <Wrench className="w-8 h-8 text-white" />
            </div>
            <span className="text-white/80 text-sm">Building</span>
          </div>
          <div className="flex flex-col items-center group">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
              <Rocket className="w-8 h-8 text-white" />
            </div>
            <span className="text-white/80 text-sm">Launching</span>
          </div>
          <div className="flex flex-col items-center group">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
              <Clock className="w-8 h-8 text-white" />
            </div>
            <span className="text-white/80 text-sm">Soon</span>
          </div>
        </div>

  
        {/* Footer text */}
        <p className="text-white/60 mt-8 text-sm animate-fadeInUp delay-1200">
          Expected launch: Coming Soon • Follow us for updates @thedevwix.com
        </p>
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 left-20 w-2 h-2 bg-white/40 rounded-full animate-float delay-0"></div>
        <div className="absolute top-40 right-32 w-1 h-1 bg-white/60 rounded-full animate-float delay-1000"></div>
        <div className="absolute bottom-32 left-40 w-3 h-3 bg-white/30 rounded-full animate-float delay-2000"></div>
        <div className="absolute bottom-20 right-20 w-2 h-2 bg-white/50 rounded-full animate-float delay-1500"></div>
      </div>
    </div>
  );
}

export default App;