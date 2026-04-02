import React, { useState } from 'react';
import LiveFeedsPage from '../components/LiveFeedsPage';
import { Bell } from 'lucide-react';

const MonitorDashboard = () => {
  return (
    <div className="flex-1 flex flex-col min-w-0">
        <header className="min-h-16 border-b border-[#30363d] bg-[#161b22]/80 backdrop-blur-sm px-4 md:px-6 py-3 flex items-center justify-between shrink-0 gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <h2 className="text-base sm:text-lg font-medium text-gray-100">Live Monitor</h2>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 relative flex items-center justify-center transition-colors">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full border-2 border-[#161b22]"></span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4 md:p-6 flex flex-col gap-6">
          <LiveFeedsPage />
        </main>
    </div>
  );
};

export default MonitorDashboard;
