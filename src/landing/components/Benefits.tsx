import React from 'react';
import { USE_CASES_DATA } from '../data/landingContent';
import { GraduationCap, Code, Briefcase } from 'lucide-react';

export const Benefits: React.FC = () => {
  const getIcon = (name: string) => {
    switch (name) {
      case 'GraduationCap':
        return <GraduationCap className="w-5 h-5 text-orange-600" />;
      case 'Code':
        return <Code className="w-5 h-5 text-orange-600" />;
      case 'Briefcase':
        return <Briefcase className="w-5 h-5 text-orange-600" />;
      default:
        return <Briefcase className="w-5 h-5 text-orange-600" />;
    }
  };

  return (
    <section className="py-16 sm:py-24 border-t border-gray-200/80 bg-gray-50/40 dark:bg-gray-900/30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <span className="text-xs font-mono uppercase tracking-widest text-orange-600 font-bold block mb-2">
            Tailored For You
          </span>
          <h2 className="serif-display text-3xl sm:text-4xl lg:text-5xl font-bold text-ink mb-4">
            Built for those who care about the details
          </h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
            Whether you are applying for your first software internship or stepping into senior leadership.
          </p>
        </div>

        {/* 3 Audience Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {USE_CASES_DATA.map((item) => (
            <div
              key={item.id}
              className="p-6 rounded-2xl border border-gray-200 bg-background hover:border-gray-300 dark:hover:border-gray-700 shadow-xs hover:shadow-md transition-all duration-200"
            >
              <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200/60 flex items-center justify-center mb-4">
                {getIcon(item.iconName)}
              </div>

              <span className="font-mono text-[10px] uppercase font-bold text-orange-600 tracking-wider block mb-1">
                {item.tag}
              </span>

              <h3 className="text-lg font-bold text-ink mb-1">
                {item.title}
              </h3>
              <p className="text-xs text-gray-400 font-mono mb-3">
                {item.subtitle}
              </p>

              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
