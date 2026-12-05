import React from 'react';
import { FileText, Github, Linkedin, Facebook, Globe, ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-gray-200/80 bg-background py-12 select-none">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Col */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-orange-600 text-white flex items-center justify-center font-bold text-xs">
                <FileText className="w-3.5 h-3.5" />
              </div>
              <span className="font-mono text-xs uppercase font-bold tracking-wider text-ink">
                Naphix Resume
              </span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed max-w-xs">
              A modern, visual A4 resume builder with real-time live preview, universal custom sections, and native PDF & Word DOCX export.
            </p>
          </div>

          {/* Product Links */}
          <div className="space-y-2.5">
            <span className="font-mono text-[11px] uppercase font-bold tracking-wider text-gray-400 block">
              Product
            </span>
            <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
              <li>
                <a href="#features" className="hover:text-ink transition-colors">Features</a>
              </li>
              <li>
                <a href="#custom-sections" className="hover:text-ink transition-colors">Custom Sections</a>
              </li>
              <li>
                <a href="#templates" className="hover:text-ink transition-colors">Templates</a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-ink transition-colors">Pricing</a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-ink transition-colors">How It Works</a>
              </li>
            </ul>
          </div>

          {/* Resources & Specifications */}
          <div className="space-y-2.5">
            <span className="font-mono text-[11px] uppercase font-bold tracking-wider text-gray-400 block">
              Document Standards
            </span>
            <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
              <li>
                <span className="text-gray-500">ISO 216 A4 (210 × 297mm)</span>
              </li>
              <li>
                <span className="text-gray-500">ATS Machine-Readable</span>
              </li>
              <li>
                <span className="text-gray-500">Native Vector Print Ready</span>
              </li>
              <li>
                <a href="#faq" className="hover:text-ink transition-colors">Frequently Asked Questions</a>
              </li>
            </ul>
          </div>

          {/* Developer / Connect Section */}
          <div className="space-y-3">
            <span className="font-mono text-[11px] uppercase font-bold tracking-wider text-gray-400 block">
              Developer & Connect
            </span>
            <div className="flex flex-col space-y-2 text-xs text-gray-600 dark:text-gray-400">
              <a
                href="https://naphier-portfolio.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-orange-600 transition-colors font-medium text-ink"
              >
                <Globe className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                <span>Naphier Portfolio</span>
                <ExternalLink className="w-2.5 h-2.5 opacity-60 ml-auto" />
              </a>
              <a
                href="https://github.com/naphiertech"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-ink transition-colors"
              >
                <Github className="w-3.5 h-3.5 shrink-0" />
                <span>github.com/naphiertech</span>
                <ExternalLink className="w-2.5 h-2.5 opacity-60 ml-auto" />
              </a>
              <a
                href="https://linkedin.com/in/awalie-naphier-b-0551983b5"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-ink transition-colors"
              >
                <Linkedin className="w-3.5 h-3.5 text-[#0A66C2] shrink-0" />
                <span>LinkedIn Profile</span>
                <ExternalLink className="w-2.5 h-2.5 opacity-60 ml-auto" />
              </a>
              <a
                href="https://x.com/bagatata05"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-ink transition-colors"
              >
                {/* Custom SVG for X logo */}
                <svg className="w-3.5 h-3.5 shrink-0 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                <span>@bagatata05</span>
                <ExternalLink className="w-2.5 h-2.5 opacity-60 ml-auto" />
              </a>
              <a
                href="https://facebook.com/naph05"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-ink transition-colors"
              >
                <Facebook className="w-3.5 h-3.5 text-[#1877F2] shrink-0" />
                <span>facebook.com/naph05</span>
                <ExternalLink className="w-2.5 h-2.5 opacity-60 ml-auto" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-gray-400">
          <p>© 2026 Naphix Resume. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span>100% Client-Side Storage</span>
            <span>•</span>
            <a href="/privacy.html" className="text-gray-500 hover:text-ink transition-colors">
              Privacy Policy
            </a>
            <span>•</span>
            <a href="/terms.html" className="text-gray-500 hover:text-ink transition-colors">
              Terms of Service
            </a>
            <span>•</span>
            <a
              href="https://naphier-portfolio.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-500 hover:text-orange-600 transition-colors font-medium"
            >
              Created by Naphier
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
