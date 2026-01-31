import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Home, CreditCard, Upload, Clock, LogOut, Database, Settings, Users, BookOpen, Utensils, GraduationCap, Trophy, ChevronDown, ChevronRight, FileText, ClipboardList, Calendar } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut, profile } = useAuth();
  
  const [expandedMenus, setExpandedMenus] = useState<string[]>(['kbm']);

  const toggleMenu = (key: string) => {
    setExpandedMenus(prev => 
      prev.includes(key) 
        ? prev.filter(k => k !== key) 
        : [...prev, key]
    );
  };
  
  // Define sections
  const sections = [
    {
      title: 'Utama',
      items: [
        { icon: Home, label: 'Dashboard', path: '/dashboard' },
      ]
    },
    {
      title: 'Keuangan',
      items: [
        { icon: CreditCard, label: 'Tagihan', path: '/bills' },
        { icon: Upload, label: 'Upload Bukti', path: '/upload' },
        { icon: Clock, label: 'Riwayat', path: '/history' },
      ]
    },
    {
      title: 'Akademik',
      items: [
        { icon: BookOpen, label: 'HafidzPro', path: '/hafidz' },
        { 
            icon: GraduationCap, 
            label: 'Kegiatan KBM', 
            path: '/kbm',
            key: 'kbm',
            submenu: [
                { icon: FileText, label: 'LPA', path: '/kbm/lpa' },
                { icon: ClipboardList, label: 'Raport', path: '/kbm/raport' },
            ]
        },
        { icon: Trophy, label: 'Kegiatan Eskul', path: '/eskul' },
        { icon: Utensils, label: 'Program MBG', path: '/mbg' },
      ]
    }
  ];

  // Add Admin section
  if (profile?.role === 'admin') {
    sections.push({
      title: 'Administrator',
      items: [
        { icon: Database, label: 'Dashboard Admin', path: '/admin' },
        { icon: Home, label: 'Data Siswa', path: '/admin/students' },
        { icon: CreditCard, label: 'Data Tagihan', path: '/admin/bills' },
        { icon: Users, label: 'Manajemen User', path: '/admin/users' },
        { 
            icon: GraduationCap, 
            label: 'Manajemen Akademik', 
            path: '/admin/academic',
            key: 'admin_academic',
            submenu: [
                { icon: Calendar, label: 'Jadwal & Agenda', path: '/admin/academic/schedules' },
                // { icon: Trophy, label: 'Data Eskul', path: '/admin/academic/eskul' }, // Moved to Eskul Page
                // { icon: Utensils, label: 'Menu MBG', path: '/admin/academic/mbg' }, // Moved to MBG Page
                { icon: FileText, label: 'Input LPA', path: '/admin/academic/lpa' },
                { icon: ClipboardList, label: 'Input Raport', path: '/admin/academic/raport' },
            ]
        },
      ]
    });
  }

  // Add Settings to the last section or a new one
  sections.push({
    title: 'Lainnya',
    items: [
      { icon: Settings, label: 'Pengaturan', path: '/settings' },
    ]
  });

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:shadow-none lg:border-r lg:border-gray-200",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b border-gray-100 lg:hidden">
            <span className="text-xl font-bold text-primary">Menu</span>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-6 w-6" />
            </Button>
          </div>

          <div className="p-6 hidden lg:flex items-center gap-3">
             <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary-dark rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-md">
               S
             </div>
             <div>
               <h1 className="text-2xl font-bold text-primary leading-none tracking-tight">siSabiq</h1>
               <p className="text-[10px] text-gray-500 font-medium mt-0.5 uppercase tracking-wider">Sistem Informasi As-Saabiqun</p>
             </div>
          </div>

          <nav className="flex-1 overflow-y-auto p-4 space-y-6">
            {sections.map((section, idx) => (
              <div key={idx}>
                {section.title && (
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-4">
                    {section.title}
                  </h3>
                )}
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path || (item.submenu && location.pathname.startsWith(item.path));
                    const isExpanded = item.key && expandedMenus.includes(item.key);
                    
                    if (item.submenu) {
                        return (
                            <div key={item.path}>
                                <button
                                    onClick={() => toggleMenu(item.key!)}
                                    className={cn(
                                        "w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-sm font-medium transition-colors",
                                        isActive 
                                            ? "bg-primary/10 text-primary" 
                                            : "text-gray-600 hover:bg-gray-50 hover:text-primary"
                                    )}
                                >
                                    <div className="flex items-center gap-3">
                                        <Icon className={cn("h-4 w-4", isActive ? "text-primary" : "text-gray-500")} />
                                        {item.label}
                                    </div>
                                    {isExpanded ? (
                                        <ChevronDown className="h-4 w-4" />
                                    ) : (
                                        <ChevronRight className="h-4 w-4" />
                                    )}
                                </button>
                                {isExpanded && (
                                    <div className="ml-9 mt-1 space-y-1 border-l-2 border-gray-100 pl-2">
                                        <Link
                                            to={item.path}
                                            onClick={() => onClose()}
                                            className={cn(
                                                "block px-3 py-2 rounded-md text-sm transition-colors",
                                                location.pathname === item.path
                                                    ? "text-primary font-medium bg-blue-50"
                                                    : "text-gray-500 hover:text-primary hover:bg-gray-50"
                                            )}
                                        >
                                            Dashboard KBM
                                        </Link>
                                        {item.submenu.map((sub) => {
                                            const SubIcon = sub.icon;
                                            const isSubActive = location.pathname === sub.path;
                                            return (
                                                <Link
                                                    key={sub.path}
                                                    to={sub.path}
                                                    onClick={() => onClose()}
                                                    className={cn(
                                                        "flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors",
                                                        isSubActive
                                                            ? "text-primary font-medium bg-blue-50"
                                                            : "text-gray-500 hover:text-primary hover:bg-gray-50"
                                                    )}
                                                >
                                                    <SubIcon className="h-3 w-3" />
                                                    {sub.label}
                                                </Link>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    }

                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => onClose()}
                        className={cn(
                          "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors",
                          isActive 
                            ? "bg-primary/10 text-primary" 
                            : "text-gray-600 hover:bg-gray-50 hover:text-primary"
                        )}
                      >
                        <Icon className={cn("h-4 w-4", isActive ? "text-primary" : "text-gray-500")} />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="p-4 border-t border-gray-100">
            <div className="mb-4 px-2">
                <div className="flex items-center gap-2 text-xs text-gray-400">
                    <div className="w-6 h-6 bg-gradient-to-tr from-blue-500 to-cyan-400 rounded flex items-center justify-center text-[10px] font-bold text-white shadow-sm animate-pulse">
                        CD
                    </div>
                    <div>
                        <p className="font-medium text-gray-600 leading-none font-sans tracking-wide">CiptaDigital.iD</p>
                        <p className="text-[10px] text-blue-500 font-medium leading-none mt-0.5">Moslem App Developer</p>
                    </div>
                </div>
            </div>
            <Button 
              variant="ghost" 
              className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4 mr-3" />
              Keluar
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
