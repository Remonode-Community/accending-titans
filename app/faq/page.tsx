'use client';

import { ChevronDown, Search, Sparkles, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { LandingTopbar } from '@/components/LandingTopbar';
import { Footer } from '@/components/shared/Footer';
import { useSiteDocuments } from '@/contexts/SiteContactContext';

export default function FAQPage() {
  const faq = useSiteDocuments().faq;
  const [openCategory, setOpenCategory] = useState<string | null>('Getting Started');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const faqs = faq.categories.map((category) => ({
    category: category.title,
    questions: category.questions.map((item) => ({ q: item.question, a: item.answer })),
  }));

  const filteredFaqs = faqs
    .map((faq) => ({
      ...faq,
      questions: faq.questions.filter(
        (q) =>
          q.q.toLowerCase().includes(searchTerm.toLowerCase()) ||
          q.a.toLowerCase().includes(searchTerm.toLowerCase())
      ),
    }))
    .filter((faq) => faq.questions.length > 0);

  return (
    <>
      <LandingTopbar />
      <main className="min-h-screen bg-white text-gray-900">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 sm:pt-20 md:pt-24 pb-12 sm:pb-16 md:pb-20">
        {/* Background */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-[#C9A84C]/10 via-transparent to-[#C9A84C]/5" />
          <div className="absolute inset-0 bg-gradient-to-b from-white via-white/95 to-gray-50" />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-6xl mx-auto px-5 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#C9A84C]/10 border border-[#C9A84C]/30 mb-6">
              <Sparkles size={16} className="text-[#C9A84C]" />
              <span className="text-sm font-semibold text-[#C9A84C]">{faq.eyebrow}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight mb-6 text-gray-900">
              {faq.title}
              <span className="block text-[#C9A84C] mt-2">{faq.title_accent}</span>
            </h1>

            <p className="text-lg sm:text-xl text-gray-700 leading-relaxed max-w-2xl">
              {faq.intro}
            </p>
          </div>
        </div>
      </section>

      {/* Search */}
      <section className="px-5 py-8 lg:px-8 bg-white border-t border-gray-100">
        <div className="max-w-6xl mx-auto">
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search FAQs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-12 pr-4 py-3 text-gray-900 placeholder-gray-400 focus:border-[#C9A84C] focus:outline-none focus:ring-2 focus:ring-[#C9A84C]/20"
            />
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="px-5 py-20 lg:px-8 bg-white border-t border-gray-100">
        <div className="max-w-6xl mx-auto space-y-12">
          {filteredFaqs.map((category) => (
            <div key={category.category}>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#C9A84C]/10 border border-[#C9A84C]/30 mb-8">
                <span className="text-sm font-semibold text-[#C9A84C]">{category.category}</span>
              </div>
              
              <div className="space-y-4">
                {category.questions.map((item, idx) => {
                  const id = `${category.category}-${idx}`;
                  const isExpanded = expandedId === id;

                  return (
                    <div
                      key={id}
                      className="rounded-2xl border border-gray-200 bg-white hover:border-[#C9A84C]/30 hover:shadow-lg transition-all overflow-hidden"
                    >
                      <button
                        onClick={() => {
                          setExpandedId(isExpanded ? null : id);
                        }}
                        className="flex w-full items-center justify-between gap-4 p-6 text-left hover:bg-gray-50"
                      >
                        <span className="font-semibold text-gray-900 text-lg">{item.q}</span>
                        <ChevronDown
                          size={24}
                          className={`flex-shrink-0 text-[#C9A84C] transition-transform ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {isExpanded && (
                        <div className="border-t border-gray-100 px-6 py-4 bg-gray-50 text-gray-700 leading-relaxed">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t border-gray-100 bg-white px-5 py-16 lg:px-8">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">{faq.cta_heading}</h2>
          <p className="text-lg text-gray-600 mb-10 leading-relaxed max-w-2xl mx-auto">
            {faq.cta_body}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/support"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#C9A84C] text-white font-semibold rounded-xl hover:bg-[#B8962E] transition-all shadow-lg shadow-[#C9A84C]/30"
            >
              Contact Support <ArrowRight size={20} />
            </Link>
            <Link
              href="/auth/register"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-[#C9A84C] text-[#C9A84C] font-semibold rounded-xl hover:bg-[#C9A84C]/5 transition-all"
            >
              Join Now
            </Link>
          </div>
        </div>
      </section>
      </main>
      <Footer />
    </>
  );
}
