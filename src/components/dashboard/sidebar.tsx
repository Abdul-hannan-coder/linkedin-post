"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  FileText,
  Clock,
  LogOut,
  Sparkles,
  Crown,
  X,
  Menu,
  Brain,
  HardDrive,
  MessageCircle,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthContext } from "@/lib/hooks/auth/AuthContext";
import { useSubscription, getStoredSubscription } from "@/lib/hooks/tier/useSubscription";

const menuItems = [
  { title: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
  { title: "Create Post", icon: FileText, href: "/post" },
  { title: "Published Posts", icon: FileText, href: "/published-posts" },
  { title: "Scheduled Posts", icon: Clock, href: "/scheduled-posts" },
  { title: "AI Comment Replier", icon: MessageCircle, href: "/ai-comment-replier" },
  { title: "Persona", icon: Sparkles, href: "/persona" },
  { title: "Storage", icon: HardDrive, href: "/storage" },
  { title: "AI Usage", icon: Brain, href: "/ai-usage" },
  { title: "Settings", icon: Settings, href: "/settings" },
];

interface DashboardSidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export function DashboardSidebar({ isOpen, setIsOpen }: DashboardSidebarProps) {
  const pathname = usePathname();
  const { logout } = useAuthContext();
  const { subscription } = useSubscription("linkedin");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const subscriptionInfo = subscription || (mounted ? getStoredSubscription() : null);
  const tierName = subscriptionInfo?.tier_name ?? "free";

  const handleLogout = async () => {
    await logout();
  };

  const collapsed = !isOpen;

  return (
    <>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-[100] md:hidden"
        />
      )}

      <div
        className={cn(
          "inset-y-0 left-0 z-[110] shrink-0 bg-white border-r border-slate-100 flex flex-col h-screen max-h-screen transition-[width] duration-300 overflow-hidden",
          collapsed
            ? "fixed w-20 min-w-20 p-3 -translate-x-full md:translate-x-0 md:static"
            : "fixed w-72 min-w-72 xl:w-80 xl:min-w-80 2xl:w-96 2xl:min-w-96 p-5 xl:p-6 2xl:p-8 translate-x-0 md:static"
        )}
      >
        {/* Header: logo + expand/collapse */}
        <div
          className={cn(
            "shrink-0 flex mb-8 md:mb-10",
            collapsed ? "flex-col items-center gap-3" : "flex-row items-center justify-between ml-1"
          )}
        >
          <Link
            href="/"
            className={cn(
              "flex items-center rounded-xl",
              collapsed ? "justify-center" : "gap-2.5 xl:gap-3"
            )}
          >
            <div className="w-9 h-9 xl:w-10 xl:h-10 2xl:w-12 2xl:h-12 bg-primary rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-primary/30 shrink-0">
              <span className="text-lg xl:text-xl 2xl:text-2xl font-black">in</span>
            </div>
            {!collapsed && (
              <span className="text-xl xl:text-2xl 2xl:text-3xl font-black text-slate-900 tracking-tight whitespace-nowrap">
                Post<span className="text-primary">siva</span>
              </span>
            )}
          </Link>
          {!collapsed && (
            <button
              onClick={() => setIsOpen(false)}
              className="flex w-8 h-8 bg-slate-50 rounded-lg items-center justify-center text-slate-500 hover:text-primary transition-colors shrink-0"
              aria-label="Collapse sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          )}
          {collapsed && (
            <button
              onClick={() => setIsOpen(true)}
              className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center text-slate-500 hover:text-primary transition-colors shrink-0"
              aria-label="Expand sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Nav: full or icon-only */}
        <nav className="flex-1 min-h-0 overflow-y-auto space-y-1 xl:space-y-1.5">
          {menuItems.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(item.href + "/");
            const linkContent = collapsed ? (
              <div
                className={cn(
                  "flex items-center justify-center w-12 h-12 mx-auto rounded-xl transition-all duration-200",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                )}
                title={item.title}
              >
                <item.icon className="w-5 h-5 xl:w-6 xl:h-6 shrink-0" />
              </div>
            ) : (
              <div
                className={cn(
                  "flex items-center gap-3.5 xl:gap-4 px-4 py-3.5 xl:px-5 xl:py-4 2xl:px-6 2xl:py-4 rounded-xl transition-all duration-200 group relative",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <item.icon
                  className={cn(
                    "w-5 h-5 xl:w-6 xl:h-6 2xl:w-6 2xl:h-6 transition-transform duration-200",
                    isActive ? "scale-110" : "group-hover:scale-110"
                  )}
                />
                <span className="font-bold text-sm xl:text-base 2xl:text-lg flex-1 whitespace-nowrap">{item.title}</span>
                {isActive && (
                  <motion.div
                    layoutId="active-pill"
                    className="absolute left-0 w-1 h-6 xl:h-7 2xl:h-8 bg-primary rounded-r-full"
                  />
                )}
              </div>
            );
            return (
              <Link
                key={item.href}
                href={item.href}
                className="block relative"
              >
                {linkContent}
              </Link>
            );
          })}
        </nav>

        {/* Bottom: subscription + logout */}
        <div
          className={cn(
            "shrink-0 pt-5 xl:pt-6 2xl:pt-8 border-t border-slate-100 space-y-2 xl:space-y-2.5",
            collapsed && "flex flex-col items-center gap-2"
          )}
        >
          <Link
            href="/pricing"
            title="Pricing"
            className={cn(
              "flex rounded-xl transition-colors",
              collapsed
                ? "w-12 h-12 justify-center items-center text-slate-500 hover:bg-slate-50"
                : "w-full items-center gap-3.5 xl:gap-4 px-4 py-3.5 xl:px-5 xl:py-4 2xl:px-6 2xl:py-4 text-slate-500 hover:bg-slate-50 group"
            )}
          >
            <Crown className="w-5 h-5 xl:w-6 xl:h-6 shrink-0" />
            {!collapsed && (
              <div className="flex-1 text-left">
                <span className="font-bold text-sm xl:text-base 2xl:text-lg block capitalize">{tierName} Plan</span>
                <span className="text-xs xl:text-sm font-medium text-slate-400">View Subscription</span>
              </div>
            )}
          </Link>
          <button
            onClick={handleLogout}
            title="Logout"
            className={cn(
              "flex rounded-xl text-red-500 hover:bg-red-50 transition-colors group",
              collapsed
                ? "w-12 h-12 justify-center items-center mx-auto"
                : "w-full items-center gap-3.5 xl:gap-4 px-4 py-3.5 xl:px-5 xl:py-4 2xl:px-6 2xl:py-4"
            )}
          >
            <LogOut className="w-5 h-5 xl:w-6 xl:h-6 shrink-0" />
            {!collapsed && <span className="font-bold text-sm xl:text-base 2xl:text-lg">Logout</span>}
          </button>
        </div>
      </div>
    </>
  );
}
