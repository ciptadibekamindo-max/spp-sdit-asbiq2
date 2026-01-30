import React from 'react';
import { Menu } from 'lucide-react';
import { Button } from '../ui/Button';

interface HeaderProps {
  onMenuClick: () => void;
}

const Header = ({ onMenuClick }: HeaderProps) => {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="flex items-center justify-between px-4 h-16 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="sm" 
            className="lg:hidden"
            onClick={onMenuClick}
          >
            <Menu className="h-6 w-6 text-gray-700" />
          </Button>
          <div className="flex items-center gap-2">
            {/* Logo Placeholder */}
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold">
              AS
            </div>
            <h1 className="text-lg font-bold text-primary hidden sm:block">
              SDIT As-Saabiqun
            </h1>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-gray-900">Wali Murid</p>
            <p className="text-xs text-gray-500">2023/2024</p>
          </div>
          <div className="h-8 w-8 bg-gray-200 rounded-full overflow-hidden">
             {/* Avatar placeholder */}
             <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="Avatar" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
