import React, { useEffect, useState } from 'react';
import { BarChart as BarC, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from 'recharts';
import { authFetch } from '../utils/api';
import { BarChart, Activity } from 'lucide-react';

const AnalyticsPage = () => {
  const [stats, setStats] = useState({ distribution: [], timeline: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const res = await authFetch('/api/analytics/summary');
        if (res && res.ok) {
          const data = await res.json();
          // Mock formatting - adapt to real backend response structure
          setStats({
            distribution: data.distribution || [
              { name: 'Person', value: 120 },
              { name: 'Vehicle', value: 45 },
              { name: 'Animal', value: 12 }
            ],
            timeline: data.timeline || [
              { time: '10:00', events: 5 },
              { time: '11:00', events: 12 },
              { time: '12:00', events: 3 },
              { time: '13:00', events: 18 },
            ]
          });
        } else {
             // Fallback dummy data for visualization
             setStats({
                distribution: [{ name: 'Person', value: 120 }, { name: 'Vehicle', value: 45 }, { name: 'Animal', value: 12 }],
                timeline: [{ time: '10:00', events: 5 }, { time: '11:00', events: 12 }, { time: '12:00', events: 3 }, { time: '13:00', events: 18 }]
             })
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadAnalytics();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-[#161b22] p-4 rounded-xl border border-[#30363d]">
        <div className="text-sm text-gray-500 mb-1">Dashboard / Analytics</div>
        <h1 className="text-xl font-semibold text-gray-100 flex items-center gap-2">
           <BarChart className="text-blue-500" size={24} />
           System Analytics
        </h1>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-12 text-gray-500">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           <div className="bg-[#161b22] p-6 rounded-xl border border-[#30363d] shadow-xl">
             <h3 className="text-lg font-medium text-gray-200 mb-6 flex items-center gap-2">
               <Activity size={20} className="text-purple-400" /> Event Distribution
             </h3>
             <div className="h-72">
               <ResponsiveContainer width="100%" height="100%">
                 <BarC data={stats.distribution}>
                   <CartesianGrid strokeDasharray="3 3" stroke="#30363d" vertical={false} />
                   <XAxis dataKey="name" stroke="#8b949e" tick={{fill: '#8b949e'}} />
                   <YAxis stroke="#8b949e" tick={{fill: '#8b949e'}} />
                   <Tooltip 
                     contentStyle={{ backgroundColor: '#161b22', borderColor: '#30363d', color: '#e6edf3' }} 
                     itemStyle={{ color: '#388bfd' }}
                   />
                   <Bar dataKey="value" fill="#388bfd" radius={[4, 4, 0, 0]} />
                 </BarC>
               </ResponsiveContainer>
             </div>
           </div>

           <div className="bg-[#161b22] p-6 rounded-xl border border-[#30363d] shadow-xl">
             <h3 className="text-lg font-medium text-gray-200 mb-6 flex items-center gap-2">
               <Activity size={20} className="text-green-400" /> Timeline Activity
             </h3>
             <div className="h-72">
               <ResponsiveContainer width="100%" height="100%">
                 <LineChart data={stats.timeline}>
                   <CartesianGrid strokeDasharray="3 3" stroke="#30363d" vertical={false} />
                   <XAxis dataKey="time" stroke="#8b949e" tick={{fill: '#8b949e'}} />
                   <YAxis stroke="#8b949e" tick={{fill: '#8b949e'}} />
                   <Tooltip 
                     contentStyle={{ backgroundColor: '#161b22', borderColor: '#30363d', color: '#e6edf3' }}
                     itemStyle={{ color: '#39ff14' }}
                   />
                   <Line type="monotone" dataKey="events" stroke="#39ff14" strokeWidth={3} dot={{ fill: '#0d1117', r: 4, strokeWidth: 2 }} />
                 </LineChart>
               </ResponsiveContainer>
             </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default AnalyticsPage;
