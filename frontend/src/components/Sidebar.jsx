import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Camera, MapPin, BarChart3, Settings, LogOut, ChevronLeft } from 'lucide-react';
import { getUser } from '../utils/api';

const Sidebar = () => {
  const navigate = useNavigate();
  const user = getUser();

  const [collapsed, setCollapsed] = useState(() => {
    const saved = localStorage.getItem('sidebarCollapsed');
    return saved !== null ? JSON.parse(saved) : false;
  });

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    navigate('/login');
  };

  const navItems = [
    { name: 'Live Feed', icon: Camera, path: '/monitor' },
    { name: 'GPS Map', icon: MapPin, path: '/gps' },
    { name: 'Analytics', icon: BarChart3, path: '/analytics' },
    { name: 'Servo Control', icon: Camera, path: '/servo' },
  ];

  if (user?.role === 'admin') {
    navItems.push({ name: 'Settings', icon: Settings, path: '/settings' });
  }

  const toggleCollapsed = () => {
    const newValue = !collapsed;
    setCollapsed(newValue);
    localStorage.setItem('sidebarCollapsed', JSON.stringify(newValue));
  };

  return (
    <div className={`transition-all duration-300 ease-in-out flex flex-col h-screen bg-[#161b22] border-r border-[#30363d] relative z-20 ${collapsed ? 'w-16' : 'w-64'}`}>
      
      {/* Top Logo Zone */}
      <div className="h-16 flex items-center justify-center border-b border-[#30363d] relative whitespace-nowrap">
        <div className={`flex items-center transition-all duration-300 ${collapsed ? 'px-0' : 'w-full px-4 gap-3'}`}>
          <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex flex-shrink-0 items-center justify-center">
            <Camera className="w-5 h-5 text-blue-400" />
          </div>
          <span className={`font-semibold text-gray-100 transition-opacity duration-300 ${collapsed ? 'opacity-0 w-0 hidden' : 'opacity-100'}`}>
            Hybrid Sentry
          </span>
        </div>
      </div>

      <button 
        onClick={toggleCollapsed}
        className="absolute top-4 -right-3 z-50 p-1 rounded-full bg-[#161b22] border border-[#30363d] text-gray-400 hover:text-white hover:bg-[#30363d] transition-all hidden md:flex items-center justify-center shadow-lg transform translate-x-1/2"
      >
        <ChevronLeft size={16} className={`transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`} />
      </button>

      {/* Nav Middle Zone */}
      <div className="flex-1 py-4 overflow-y-auto w-full">
        <div className="flex flex-col gap-2 p-4">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center rounded-xl transition-all h-[44px] group ${
                  isActive 
                    ? 'bg-blue-500/10 text-blue-400 shadow-sm' 
                    : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
                } ${collapsed ? 'justify-center px-0' : 'px-3'}`
              }
              title={collapsed ? item.name : undefined}
            >
              <div className="flex-shrink-0 flex items-center justify-center w-6 h-6">
                 <item.icon className="w-5 h-5 flex-shrink-0" />
              </div>
              <span className={`ml-3 text-sm font-medium transition-all duration-300 whitespace-nowrap overflow-hidden ${collapsed ? 'w-0 opacity-0 hidden' : 'w-auto opacity-100'}`}>
                {item.name}
              </span>
            </NavLink>
          ))}
        </div>
      </div>

      {/* User Info & Logout Zone */}
      <div className="p-4 border-t border-[#30363d] w-full">
        <div className={`flex items-center transition-all duration-300 ${collapsed ? 'justify-center flex-col gap-4' : 'justify-between'}`}>
          <div className={`flex items-center gap-3 overflow-hidden ${collapsed ? 'w-8' : 'w-auto'}`}>
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {user?.username?.[0]?.toUpperCase() || 'U'}
            </div>
            {!collapsed && (
              <div className="flex flex-col min-w-0 pr-2">
                <span className="text-sm font-medium text-gray-200 truncate">{user?.username}</span>
                <span className="text-xs text-gray-500 capitalize truncate">{user?.role}</span>
              </div>
            )}
          </div>
          <button 
            onClick={handleLogout} 
            title="Logout" 
            className="flex-shrink-0 p-2 text-gray-400 hover:text-red-400 transition-colors rounded-lg hover:bg-white/5 relative group"
          >
            <LogOut size={collapsed ? 20 : 18} />
            {collapsed && (
              <span className="absolute left-12 top-1/2 -translate-y-1/2 bg-gray-800 text-gray-200 text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none">
                Logout
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
