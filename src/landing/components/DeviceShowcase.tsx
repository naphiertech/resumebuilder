import React from 'react';
import { Laptop, Smartphone, Tablet } from 'lucide-react';

export const DeviceShowcase: React.FC = () => {
  return (
    <section className="py-14 sm:py-20 md:py-24 border-t border-gray-200/80 bg-gray-50/40 dark:bg-gray-900/30 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14 md:mb-16">
          <span className="text-xs font-mono uppercase tracking-widest text-orange-600 font-bold block mb-2">
            Responsive Design
          </span>
          <h2 className="serif-display text-3xl sm:text-4xl lg:text-5xl font-bold text-ink mb-3 sm:mb-4">
            Your resume, wherever you work
          </h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
            Build on your laptop, review on your phone, or make a quick change from your tablet. The editor adapts naturally to the screen you're using.
          </p>
        </div>

        {/* Device Composition: Laptop + Overlapping Phone (Proportionally Scaled) */}
        <div className="relative max-w-4xl mx-auto flex items-center justify-center pt-2 sm:pt-4 pb-4 sm:pb-8">
          {/* Main Laptop (Desktop split view) */}
          <div className="w-full sm:w-11/12 relative">
            <div className="laptop-frame p-1.5 xs:p-2 sm:p-3 pb-0 bg-neutral-900 border border-neutral-800 rounded-t-xl sm:rounded-t-2xl shadow-2xl">
              {/* Browser chrome */}
              <div className="flex items-center justify-between px-2 sm:px-3 py-1 sm:py-1.5 bg-neutral-800/80 rounded-t-lg mb-1 border-b border-neutral-700/50">
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <div className="w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full bg-red-500/70" />
                  <div className="w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full bg-yellow-500/70" />
                  <div className="w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full bg-green-500/70" />
                </div>
                <span className="font-mono text-[8px] sm:text-[9px] text-neutral-400">Desktop Split Editor & Preview</span>
                <div className="w-6 sm:w-8" />
              </div>

              {/* Laptop Screen Content */}
              <div className="overflow-hidden rounded-b-md bg-background aspect-16/10">
                <img
                  src="/landing/screenshots/desktop_100_percent_zoom.png"
                  alt="Desktop split-screen resume builder on laptop"
                  className="w-full h-full object-cover object-top"
                  loading="lazy"
                  width="1000"
                  height="625"
                />
              </div>
            </div>
            <div className="laptop-base" />

            {/* Overlapping Phone Mockup (Proportionally Scaled to Laptop) */}
            <div className="absolute -bottom-2 -right-1 xs:-right-2 sm:-bottom-4 sm:-right-4 md:right-1 w-28 xs:w-32 sm:w-48 md:w-56 lg:w-60 z-20 shadow-2xl transform rotate-1 sm:rotate-2 hover:rotate-0 transition-transform duration-300">
              <div className="phone-frame bg-neutral-900 border sm:border-2 border-neutral-700 rounded-[20px] xs:rounded-[24px] sm:rounded-[34px] md:rounded-[38px] p-1 sm:p-1.5 shadow-2xl">
                <div className="phone-notch hidden sm:block" />
                <div className="phone-screen rounded-[16px] xs:rounded-[20px] sm:rounded-[28px] md:rounded-[32px] overflow-hidden aspect-[9/19] bg-neutral-900 relative flex flex-col">
                  <img
                    src="/landing/screenshots/landing_page_mobile_wide.png"
                    alt="Mobile responsive resume preview on smartphone"
                    className="w-full h-full object-cover object-top"
                    loading="lazy"
                    width="360"
                    height="760"
                  />
                  {/* Home Indicator Bar */}
                  <div className="absolute bottom-1 sm:bottom-1.5 left-1/2 -translate-x-1/2 w-12 sm:w-20 h-0.5 sm:h-1 bg-neutral-900/40 dark:bg-neutral-100/40 rounded-full z-10 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Small feature pill footer */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 max-w-2xl mx-auto mt-6 sm:mt-8 text-center">
          <div className="p-2.5 sm:p-3 rounded-xl border border-gray-200/80 bg-background text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center justify-center gap-2">
            <Laptop className="w-4 h-4 text-orange-600 shrink-0" />
            <span>Side-by-Side on Desktop</span>
          </div>
          <div className="p-2.5 sm:p-3 rounded-xl border border-gray-200/80 bg-background text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center justify-center gap-2">
            <Tablet className="w-4 h-4 text-orange-600 shrink-0" />
            <span>Adaptive Tablet Tabs</span>
          </div>
          <div className="p-2.5 sm:p-3 rounded-xl border border-gray-200/80 bg-background text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center justify-center gap-2">
            <Smartphone className="w-4 h-4 text-orange-600 shrink-0" />
            <span>Responsive Mobile Layout</span>
          </div>
        </div>
      </div>
    </section>
  );
};
