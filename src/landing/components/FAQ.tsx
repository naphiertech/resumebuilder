import React, { useState } from 'react';
import { FAQ_DATA } from '../data/landingContent';
import { AccordionChevron } from '../../components/ui/MotionPrimitives';

export const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-16 sm:py-24 border-t border-gray-200/80 bg-gray-50/40 dark:bg-gray-900/30">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center max-w-xl mx-auto mb-12 sm:mb-16">
          <span className="text-xs font-mono uppercase tracking-widest text-orange-600 font-bold block mb-2">
            Frequently Asked Questions
          </span>
          <h2 className="serif-display text-3xl sm:text-4xl lg:text-5xl font-bold text-ink mb-4">
            Got questions? We've got answers
          </h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
            Everything you need to know about exporting, editing, reordering, and privacy.
          </p>
        </div>

        {/* FAQ Accordion List - Always rendered in DOM for SEO crawlability */}
        <div className="space-y-3">
          {FAQ_DATA.map((item, index) => {
            const isOpen = openIndex === index;
            const contentId = `faq-answer-${index}`;
            const headerId = `faq-header-${index}`;

            return (
              <div
                key={item.question}
                data-open={isOpen ? 'true' : 'false'}
                className="t-acc border border-gray-200 rounded-2xl bg-background overflow-hidden transition-[border-color,box-shadow] duration-150 shadow-xs hover:border-gray-300 dark:hover:border-gray-700"
              >
                <button
                  type="button"
                  id={headerId}
                  onClick={() => toggleAccordion(index)}
                  className="w-full flex items-center justify-between p-4 sm:p-5 text-left text-xs sm:text-sm font-semibold text-ink gap-3 select-none"
                  aria-expanded={isOpen}
                  aria-controls={contentId}
                >
                  <span className="leading-snug">{item.question}</span>
                  <div className="w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center shrink-0 text-gray-500">
                    <AccordionChevron isOpen={isOpen} className="w-3.5 h-3.5" />
                  </div>
                </button>

                <div
                  id={contentId}
                  role="region"
                  aria-labelledby={headerId}
                  className="t-acc-panel"
                >
                  <div className="t-acc-panel-inner">
                    <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-3 text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800">
                      <p>{item.answer}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
