"use client";

import { motion } from "framer-motion";
import { Check, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const pricingPlans = [
  {
    id: 1,
    display_name: "Starter",
    description: "For professionals getting started",
    price_pkr: 500,
    features: [
      "10 AI-generated content items / month",
      "5 scheduled posts / month",
      "Basic analytics",
      "Email support",
    ],
    popular: false,
  },
  {
    id: 2,
    display_name: "Growth",
    description: "For growing presence",
    price_pkr: 1000,
    features: [
      "40 AI-generated content items / month",
      "20 scheduled posts / month",
      "Growth trends & snapshots",
      "Priority support",
      "Persona builder",
    ],
    popular: true,
  },
  {
    id: 3,
    display_name: "Pro",
    description: "For full-time creators & teams",
    price_pkr: 2000,
    features: [
      "Unlimited AI generation",
      "Unlimited scheduling",
      "Advanced analytics",
      "Premium support",
      "Personal & organization pages",
    ],
    popular: false,
  },
];

export default function Pricing() {
  return (
    <section id="pricing" className="py-24 relative overflow-hidden bg-white">
      <div className="absolute inset-0 grid-bg opacity-40 -z-10" />
      <div className="glow-effect top-1/4 -left-20 w-[500px] h-[500px] -z-10" />
      <div className="glow-effect bottom-1/4 -right-20 w-[500px] h-[500px] -z-10" />

      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-12 sm:mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-primary/10 text-primary text-xs font-black mb-6 tracking-widest uppercase"
          >
            <Sparkles className="w-4 h-4" />
            <span>PRICING</span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 mb-6 uppercase tracking-tight px-4"
          >
            Simple <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">Pricing</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-base sm:text-lg text-slate-500 max-w-2xl mx-auto font-medium px-6"
          >
            Choose the plan that fits your LinkedIn growth goals.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto items-stretch">
          {pricingPlans.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -10, transition: { duration: 0.3 } }}
              className={`group flex flex-col relative rounded-[2.5rem] p-6 sm:p-7 border ${
                plan.popular
                  ? "bg-primary text-white border-primary shadow-2xl shadow-primary/40 lg:-mt-4 lg:mb-4 lg:scale-105 z-20"
                  : "bg-white text-slate-900 border-slate-100 shadow-xl hover:shadow-2xl hover:shadow-primary/10"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-white text-primary text-[10px] font-black px-6 py-2 rounded-full uppercase tracking-widest shadow-xl z-30 border-2 border-primary/20">
                  Most Popular
                </div>
              )}
              <div className="mb-4 pt-2">
                <h3 className={`text-xl font-black mb-2 uppercase tracking-tight ${plan.popular ? "text-white" : "text-slate-900"}`}>
                  {plan.display_name}
                </h3>
                <p className={`text-xs font-medium leading-relaxed ${plan.popular ? "text-white/80" : "text-slate-500"}`}>
                  {plan.description}
                </p>
              </div>
              <div className="mb-6">
                <div className={`pt-4 pb-1 border-t ${plan.popular ? "border-white/20" : "border-slate-200"} border-dashed`}>
                  <div className="flex items-baseline gap-1">
                    <span className={`text-3xl sm:text-4xl font-black ${plan.popular ? "text-white" : "text-slate-900"}`}>
                      {plan.price_pkr.toLocaleString()}
                    </span>
                    <span className={`text-sm font-bold uppercase ${plan.popular ? "text-white/80" : "text-slate-500"}`}>
                      PKR
                    </span>
                  </div>
                  <div className={`text-[9px] font-black uppercase tracking-[0.2em] mt-1 ${plan.popular ? "text-white/60" : "text-slate-400"}`}>
                    Per Month
                  </div>
                </div>
              </div>
              <div className="space-y-3 mb-8">
                {plan.features.map((feature, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${plan.popular ? "bg-white/20" : "bg-primary/10"}`}>
                      <Check className={`w-3 h-3 stroke-[3] ${plan.popular ? "text-white" : "text-primary"}`} />
                    </div>
                    <span className={`text-xs font-bold tracking-tight ${plan.popular ? "text-white/90" : "text-slate-600"}`}>
                      {feature}
                    </span>
                  </div>
                ))}
              </div>
              <Link href="/login" className="mt-auto">
                <Button
                  className={`w-full py-6 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg ${
                    plan.popular
                      ? "bg-white text-primary hover:bg-white/90"
                      : "bg-primary text-white hover:bg-primary/90"
                  }`}
                >
                  Get Started
                  <ArrowRight className="w-3.5 h-3.5 ml-2" />
                </Button>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
