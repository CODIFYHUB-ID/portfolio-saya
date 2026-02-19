import React, { useRef, useState } from "react";
import { Github, ExternalLink, Clock, ArrowLeft, ArrowRight, X, ZoomIn } from "lucide-react";
import { projectsData } from "./data"; // Sesuaikan path import data kamu

const Projects = () => {
  const scrollRef = useRef(null);
  const [selectedImage, setSelectedImage] = useState(null);

  // --- Logic Carousel Scroll ---
  const scroll = (direction) => {
    if (scrollRef.current) {
      const { current } = scrollRef;
      const scrollAmount = 400; // Jarak scroll per klik
      if (direction === "left") {
        current.scrollBy({ left: -scrollAmount, behavior: "smooth" });
      } else {
        current.scrollBy({ left: scrollAmount, behavior: "smooth" });
      }
    }
  };

  return (
    <section id="projects" className="py-24 bg-zinc-950 border-b border-white/5 relative overflow-hidden">
      <div className="container mx-auto px-6">
        
        {/* HEADER SECTION */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 md:pl-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tighter uppercase">
              Selected Projects
            </h2>
            <div className="w-24 h-1 bg-white mt-4"></div>
          </div>
          
          {/* Navigasi Carousel */}
          <div className="flex gap-4 mt-6 md:mt-0">
            <button 
              onClick={() => scroll("left")}
              className="p-3 border border-zinc-700 bg-zinc-900 text-white hover:bg-white hover:text-black transition-colors rounded-none active:scale-95"
            >
              <ArrowLeft size={20} />
            </button>
            <button 
              onClick={() => scroll("right")}
              className="p-3 border border-zinc-700 bg-zinc-900 text-white hover:bg-white hover:text-black transition-colors rounded-none active:scale-95"
            >
              <ArrowRight size={20} />
            </button>
          </div>
        </div>

        {/* CAROUSEL CONTAINER */}
        <div 
          ref={scrollRef}
          className="flex gap-8 overflow-x-auto pb-12 px-4 md:px-12 snap-x snap-mandatory scrollbar-hide"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }} // Hide scrollbar for standard CSS
        >
          {projectsData.map((project) => (
            <div 
              key={project.id}
              className="min-w-[320px] md:min-w-[400px] bg-zinc-900/50 border border-zinc-800 flex flex-col group snap-center relative hover:border-zinc-600 transition-colors duration-300"
            >
              {/* IMAGE SECTION (Click to Zoom) */}
              <div 
                className="relative w-full h-56 overflow-hidden cursor-pointer bg-zinc-800"
                onClick={() => setSelectedImage(project.image)}
              >
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-90 group-hover:opacity-100"
                />
                
                {/* Overlay Icon Zoom */}
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="flex items-center gap-2 text-white bg-black/50 px-3 py-1 backdrop-blur-sm border border-white/20">
                    <ZoomIn size={16} />
                    <span className="text-xs uppercase tracking-widest">Zoom</span>
                  </div>
                </div>
                
                {/* Badge Duration */}
                <div className="absolute top-4 right-4 bg-black/70 backdrop-blur-md border border-white/10 px-3 py-1 flex items-center gap-2">
                  <Clock size={12} className="text-zinc-400" />
                  <span className="text-xs text-zinc-300 font-mono">{project.duration}</span>
                </div>
              </div>

              {/* CONTENT SECTION */}
              <div className="p-6 flex flex-col flex-1 border-t border-zinc-800">
                <h3 className="text-xl font-bold text-white mb-3 uppercase tracking-tight group-hover:text-blue-400 transition-colors">
                  {project.title}
                </h3>
                
                <p className="text-zinc-400 text-sm leading-relaxed mb-6 line-clamp-3">
                  {project.description}
                </p>

                <div className="mt-auto space-y-6">
                  {/* Tech Stack Icons */}
                  <div className="flex flex-wrap gap-3">
                    {project.techStack.map((tech, i) => (
                      <div key={i} className="group/tech relative p-2 bg-zinc-950 border border-zinc-800 hover:border-zinc-500 transition-colors cursor-help">
                        <div className="text-zinc-400 group-hover/tech:text-white transition-colors">
                          {tech.icon}
                        </div>
                        {/* Tooltip Technology Name */}
                        <span className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-white text-black text-[10px] font-bold opacity-0 group-hover/tech:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                          {tech.name}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4 border-t border-zinc-800/50">
                    <a 
                      href={project.github} 
                      target="_blank" 
                      rel="noreferrer"
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-zinc-950 border border-zinc-800 text-zinc-400 text-xs uppercase tracking-wider hover:bg-white hover:text-black hover:border-white transition-all group/btn"
                    >
                      <Github size={14} />
                      Source
                    </a>
                    <a 
                      href={project.live} 
                      target="_blank" 
                      rel="noreferrer"
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-zinc-950 border border-zinc-800 text-zinc-400 text-xs uppercase tracking-wider hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all group/btn"
                    >
                      Visit
                      <ExternalLink size={14} />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
          
          {/* Spacer di akhir carousel agar card terakhir tidak mentok */}
          <div className="w-12 shrink-0"></div>
        </div>
      </div>

      {/* --- LIGHTBOX MODAL (ZOOM IMAGE) --- */}
      {selectedImage && (
        <div 
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          {/* Close Button */}
          <button 
            className="absolute top-6 right-6 text-zinc-400 hover:text-white transition-colors p-2"
          >
            <X size={32} />
          </button>

          {/* Image */}
          <img 
            src={selectedImage} 
            alt="Project Preview" 
            className="max-w-full max-h-[90vh] object-contain shadow-2xl border border-white/10"
            onClick={(e) => e.stopPropagation()} // Mencegah modal tertutup saat gambar diklik
          />
        </div>
      )}
    </section>
  );
};

export default Projects;