import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export const AboutArtist = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <section id="about" className="p-6">
      {/* About Alkebulan */}
      <Card className="glass-card gradient-mesh-1 relative overflow-hidden">
        <div className="absolute inset-0 gradient-aurora opacity-50 animate-gentle-pulse pointer-events-none" />

        <CardContent className="p-6 relative z-10">
          <h2 className="text-2xl font-bold text-[#FEF7CD] relative">
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              aria-expanded={isExpanded}
              aria-controls="about-alkebulan-content"
              aria-label={isExpanded ? "Collapse About Alkebulan" : "Expand About Alkebulan"}
              className="flex w-full items-center justify-between gap-3 text-left"
            >
              <span>About Alkebulan</span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 transition-transform duration-300 ${
                  isExpanded ? "rotate-180" : "rotate-0"
                }`}
              />
            </button>
            <div className="absolute -inset-1 bg-gradient-to-r from-[#1EAEDB]/20 via-transparent to-[#FEF7CD]/10 blur-sm -z-10 opacity-50" />
          </h2>

          <div
            id="about-alkebulan-content"
            aria-hidden={!isExpanded}
            className={`grid transition-all duration-300 ease-out ${
              isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <div className="space-y-4 text-[#F2FCE2] pt-6">
                <p className="leading-relaxed">
                  Each track in the Alkebulan collection tells a story, weaving together melodies that speak to the soul 
                  and rhythms that move the body. The music explores themes of identity, culture, and the human experience.
                </p>
                
                <p className="leading-relaxed">
                  Discover the artistry behind the sound and join thousands of listeners who have made Alkebulan 
                  part of their daily soundtrack.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
};
