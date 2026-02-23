"use client";

import { motion } from "framer-motion";

const features = [
  {
    title: "AI Content Generation",
    description:
      "Turn ideas into posts, enhance drafts, or generate images from content. Idea-to-post, content-to-image, and edit-image AI — all in one place.",
  },
  {
    title: "Personal & Organization",
    description:
      "Switch between your personal profile and company pages. Create and schedule posts for both from a single dashboard.",
  },
  {
    title: "Schedule & Publish",
    description:
      "Schedule posts for the best times. Publish to LinkedIn with one click when you're ready.",
  },
  {
    title: "Media Storage",
    description:
      "Upload and manage images and videos. Reuse media across posts with a single click.",
  },
  {
    title: "Persona Builder",
    description:
      "Build a persona so AI-generated content matches your voice and brand — for personal and organization pages.",
  },
  {
    title: "Analytics & Usage",
    description:
      "Track AI usage and subscription tier. View published and scheduled posts in one place.",
    highlight: true,
  },
];

export default function StandoutFeatures() {
  return (
    <section id="features" className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-40 -z-10" />
      <div className="glow-effect top-0 -left-20 w-[500px] h-[500px] -z-10" />
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-black text-slate-900 mb-6"
          >
            Everything You Need to
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">
              Grow on LinkedIn
            </span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-lg text-slate-600 max-w-2xl mx-auto"
          >
            From idea to post to analytics — one platform for your entire LinkedIn workflow.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className={`group relative p-6 rounded-3xl border transition-all duration-300 ${
                (feature as { highlight?: boolean }).highlight
                  ? "bg-primary/5 border-primary/30 shadow-[0_8px_30px_-8px_rgba(0,119,181,0.25)] hover:shadow-[0_20px_40px_-12px_rgba(0,119,181,0.2)] ring-2 ring-primary/20"
                  : "bg-white border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] hover:shadow-[0_20px_40px_-12px_rgba(0,119,181,0.12)]"
              }`}
            >
              <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-primary transition-colors">
                {feature.title}
              </h3>
              <p className="text-slate-600 leading-relaxed text-sm">{feature.description}</p>
              <div className="absolute inset-0 bg-gradient-to-br from-transparent to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl pointer-events-none" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
