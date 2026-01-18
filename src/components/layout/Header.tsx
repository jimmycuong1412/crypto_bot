'use client';

import { useState, useEffect } from 'react';
import { Menu, Bell, User, Globe, Wifi, WifiOff } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useTestnetStore } from '@/store/useTestnetStore';
import { useTranslation } from '@/hooks/useTranslation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export function Header() {
  const { toggleSidebar, sidebarOpen } = useStore();
  const { mode, isConnected } = useTestnetStore();
  const { t, language, changeLanguage, languages } = useTranslation();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#30363d] bg-[#0d1117]/95 backdrop-blur px-4">
      {/* Left section */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg hover:bg-[#21262d] text-[#8b949e] hover:text-white transition-colors lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Connection status */}
        <div className="flex items-center gap-2">
          {isConnected ? (
            <Badge variant="outline" className="bg-[#3fb950]/10 text-[#3fb950] border-[#3fb950]/30">
              <Wifi className="h-3 w-3 mr-1" />
              Live
            </Badge>
          ) : (
            <Badge variant="outline" className="bg-[#8b949e]/10 text-[#8b949e] border-[#8b949e]/30">
              <WifiOff className="h-3 w-3 mr-1" />
              Offline
            </Badge>
          )}

          {/* Trading mode indicator */}
          <Badge
            variant="outline"
            className={
              mode === 'testnet'
                ? 'bg-[#f0883e]/10 text-[#f0883e] border-[#f0883e]/30'
                : 'bg-[#a371f7]/10 text-[#a371f7] border-[#a371f7]/30'
            }
          >
            {mode === 'testnet' ? 'Testnet' : 'Demo'}
          </Badge>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3">
        {/* Time */}
        <span className="text-sm text-[#8b949e] font-mono hidden sm:block">
          {currentTime.toLocaleTimeString()}
        </span>

        {/* Language selector */}
        <Select value={language} onValueChange={(value) => changeLanguage(value as typeof language)}>
          <SelectTrigger className="w-[80px] h-9 bg-[#21262d] border-[#30363d]">
            <Globe className="h-4 w-4 mr-1" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {languages.map((lang) => (
              <SelectItem key={lang} value={lang}>
                {lang.toUpperCase()}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Notifications */}
        <Button variant="ghost" size="icon" className="text-[#8b949e] hover:text-white">
          <Bell className="h-5 w-5" />
        </Button>

        {/* User menu */}
        <Button variant="ghost" size="icon" className="text-[#8b949e] hover:text-white">
          <User className="h-5 w-5" />
        </Button>
      </div>
    </header>
  );
}
