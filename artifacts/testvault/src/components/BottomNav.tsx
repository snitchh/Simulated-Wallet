import React from "react";
import { Link, useLocation } from "wouter";
import { Home, BarChart2, Clock, Settings } from "lucide-react";

export function BottomNav() {
  const [location] = useLocation();

  const tabs = [
    { path: "/", label: "Portfolio", icon: Home },
    { path: "/assets", label: "Assets", icon: BarChart2 },
    { path: "/activity", label: "Activity", icon: Clock },
    { path: "/settings", label: "Settings", icon: Settings },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around bg-card/80 backdrop-blur-md border-t border-border pb-safe pt-2 px-2 pb-[env(safe-area-inset-bottom)] sm:max-w-[430px] sm:mx-auto">
      {tabs.map((tab) => {
        const isActive = location === tab.path || (tab.path !== "/" && location.startsWith(tab.path));
        const Icon = tab.icon;
        
        return (
          <Link key={tab.path} href={tab.path} className="w-full">
            <div 
              className="flex flex-col items-center justify-center p-2 rounded-xl transition-colors"
              data-testid={`nav-tab-${tab.label.toLowerCase()}`}
            >
              <div className={`p-1 transition-all duration-300 ${isActive ? "text-primary scale-110" : "text-muted-foreground"}`}>
                <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className={`text-[10px] mt-1 font-medium transition-colors ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                {tab.label}
              </span>
            </div>
          </Link>
        );
      })}
    </nav>
  );
}
