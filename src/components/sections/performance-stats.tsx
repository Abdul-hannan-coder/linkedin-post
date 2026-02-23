"use client";

import { motion } from "framer-motion";

const stats = [
  {
    title: "Create & Publish",
    description: "Draft posts with AI, attach media from storage, and publish or schedule to LinkedIn in one flow.",
  },
  {
    title: "AI-Powered Content",
    description: "Idea-to-post, enhance, image-to-content, content-to-image, and edit-image — all tuned to your persona.",
  },
  {
    title: "Growth & Usage",
    description: "Track published and scheduled posts, AI usage, and subscription tier from your dashboard.",
  },
];

export default function PerformanceStats() {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-40 -z-10" />
      <div className="glow-effect bottom-0 -right-20 w-[500px] h-[500px] -z-10" />
      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-20">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-black text-slate-900 mb-6"
          >
            <span className="font-black text-slate-900">
              Built for Professionals
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">
                See Results for Yourself
              </span>
            </span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-lg text-slate-600 max-w-2xl mx-auto"
          >
            Streamline your LinkedIn workflow and grow your presence with AI and scheduling.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-7xl mx-auto">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -10 }}
              className="group bg-white rounded-[2.5rem] border border-slate-100 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.08)] hover:shadow-[0_25px_60px_-15px_rgba(0,119,181,0.15)] transition-all duration-500 p-10"
            >
              <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors" />
              <h3 className="text-2xl font-bold text-slate-900 mb-4 group-hover:text-primary transition-colors">
                {stat.title}
              </h3>
              <p className="text-slate-600 leading-relaxed font-medium opacity-80">
                {stat.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
