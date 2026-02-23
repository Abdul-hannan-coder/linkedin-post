"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-24 pb-16">
      <div className="absolute inset-0 grid-bg opacity-50" />
      <div className="glow-effect top-1/4 -left-20 w-[500px] h-[500px]" />
      <div className="glow-effect bottom-1/4 -right-20 w-[500px] h-[500px]" />

      <div className="container mx-auto px-6 relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 text-primary text-xs font-bold mb-8 shadow-[0_0_20px_rgba(0,119,181,0.15)]"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>LinkedIn Automation & Growth</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 mb-6 leading-[1.1] tracking-tight"
        >
          Grow Your LinkedIn Presence
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-blue-600 to-primary">
            Faster & Smarter
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="max-w-2xl mx-auto text-base md:text-lg text-slate-600 mb-10 leading-relaxed"
        >
          Create, schedule, and publish posts with AI-generated content. Personal profiles and company pages — one platform.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
        >
          <Link href="/signup">
            <Button size="md" className="group h-14 px-10 rounded-xl text-base bg-primary hover:bg-primary/90">
              Start Free Trial
              <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
          <Button
            variant="outline"
            size="md"
            className="h-14 px-10 rounded-xl text-base bg-white/50 backdrop-blur-sm border-primary text-primary hover:bg-primary hover:text-white transition-all duration-300"
          >
            Watch Demo
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.6 }}
          className="max-w-4xl mx-auto flex flex-wrap justify-center items-center gap-x-12 gap-y-6"
        >
          {["Create & Schedule", "AI Content", "Personal & Org", "Media Storage", "Analytics"].map((label, i) => (
            <div
              key={i}
              className="flex items-center gap-3 group cursor-default bg-primary/5 px-5 py-2.5 rounded-2xl border border-primary/10 hover:bg-primary/10 transition-all duration-300"
            >
              <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center text-primary group-hover:scale-110 transition-transform" />
              <span className="font-black text-slate-700 tracking-tight text-sm uppercase">
                {label}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
