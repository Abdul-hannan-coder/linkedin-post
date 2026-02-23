"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, HelpCircle } from "lucide-react";

const faqs = [
  {
    question: "How does LinkedIn automation work?",
    answer:
      "We use the official LinkedIn API. You connect your account via OAuth. Our AI generates and enhances content based on your persona. You can schedule posts or publish immediately for personal profiles and company pages.",
  },
  {
    question: "Is my LinkedIn account safe?",
    answer:
      "Yes. We only use official LinkedIn APIs. We never store your password. OAuth tokens are stored securely. You can disconnect your account at any time from the dashboard.",
  },
  {
    question: "Can I use this for both personal and company pages?",
    answer:
      "Yes. You can switch between your personal profile and organization pages in the header. Create and schedule posts for both from a single dashboard.",
  },
  {
    question: "What AI features are included?",
    answer:
      "Idea-to-post, enhance content, image-to-content, video-to-content, content-to-image, and edit-image. Build a persona so generated content matches your voice and brand.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-40 -z-10" />
      <div className="glow-effect bottom-0 -left-20 w-[500px] h-[500px] -z-10" />
      <div className="container mx-auto px-6 relative z-10">
        <div className="flex flex-col lg:flex-row gap-16">
          <div className="lg:w-1/3">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="sticky top-24"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-xs font-bold mb-6">
                <HelpCircle className="w-4 h-4" />
                <span>FAQ</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 leading-tight">
                Common
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">
                  Questions
                </span>
              </h2>
              <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                Can&apos;t find what you need? Contact support and we&apos;ll help.
              </p>
            </motion.div>
          </div>

          <div className="lg:w-2/3 space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className={`group rounded-4xl transition-all duration-300 border ${
                    isOpen
                      ? "bg-white border-primary shadow-2xl shadow-primary/10"
                      : "bg-slate-50 border-transparent hover:border-slate-200"
                  }`}
                >
                  <button
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="w-full px-8 py-7 text-left flex items-center gap-6"
                  >
                    <span
                      className={`text-xl font-bold transition-colors ${
                        isOpen ? "text-slate-900" : "text-slate-700 group-hover:text-slate-900"
                      }`}
                    >
                      {faq.question}
                    </span>
                    <div
                      className={`ml-auto transition-transform duration-300 ${
                        isOpen ? "rotate-180 text-primary" : "text-slate-400"
                      }`}
                    >
                      <ChevronDown className="w-6 h-6" />
                    </div>
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4 }}
                      >
                        <div className="px-8 pb-8 text-slate-600 text-lg leading-relaxed border-t border-slate-100 pt-4">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
