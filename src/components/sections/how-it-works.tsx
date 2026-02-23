"use client";

import { motion } from "framer-motion";
import { Link2, Sparkles, Calendar, Image, BarChart3 } from "lucide-react";

const steps = [
  {
    title: "Connect LinkedIn",
    description: "Sign in with Google and connect your LinkedIn account. We use official LinkedIn APIs — safe and secure.",
    icon: Link2,
  },
  {
    title: "Create with AI",
    description: "Use idea-to-post, enhance, image-to-content, content-to-image, or edit-image. Build a persona so content matches your voice.",
    icon: Sparkles,
  },
  {
    title: "Schedule or Publish",
    description: "Schedule for the best time or publish immediately. Post to your personal profile or selected company page.",
    icon: Calendar,
  },
  {
    title: "Media & Storage",
    description: "Upload images and videos to storage. Attach them to posts and reuse across content.",
    icon: Image,
  },
  {
    title: "Track & Grow",
    description: "View published and scheduled posts, AI usage, and subscription. Optimize with data.",
    icon: BarChart3,
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-40 -z-10" />
      <div className="glow-effect top-1/2 -left-20 w-[500px] h-[500px] -z-10" />
      <div className="container mx-auto px-6">
        <div className="text-center mb-20">
          <h2 className="text-4xl font-black text-slate-900 mb-4 uppercase tracking-tight">
            How It Works
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Get your LinkedIn automation running in five simple steps.
          </p>
        </div>

        <div className="relative max-w-5xl mx-auto">
          <div className="absolute left-[23px] md:left-1/2 top-0 bottom-0 w-0.5 bg-slate-200 -translate-x-1/2 rounded-full hidden md:block" />
          <div className="space-y-24">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className={`relative flex flex-col md:flex-row items-center gap-12 ${
                  index % 2 === 1 ? "md:flex-row-reverse" : ""
                }`}
              >
                <div className="flex-1 text-center md:text-left">
                  <div className={`md:flex flex-col ${index % 2 === 1 ? "md:items-end md:text-right" : ""}`}>
                    <div className="text-primary font-black text-5xl mb-4 opacity-10">
                      0{index + 1}
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900 mb-4">{step.title}</h3>
                    <p className="text-slate-600 text-lg leading-relaxed">{step.description}</p>
                  </div>
                </div>
                <div className="absolute left-0 md:left-1/2 -translate-x-1/2 w-14 h-14 bg-white border-4 border-primary rounded-full z-20 hidden md:flex items-center justify-center text-primary shadow-xl">
                  <step.icon className="w-6 h-6" />
                </div>
                <div className="flex-1 w-full min-h-[120px] md:min-h-0" />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
