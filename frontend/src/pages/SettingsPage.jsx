import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Users, Camera as CameraIcon, Cpu, Save } from 'lucide-react';
import { authFetch } from '../utils/api';

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('config');
  const [models, setModels] = useState([]);
  const [sysConfig, setSysConfig] = useState({ active_yolo_model: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Dummy fetch for models list, usually from backend
    setModels(['yolov8n.pt', 'yolov8s.pt', 'yolov8m.pt', 'yolov8m_defence.pt']);
    
    // Fetch current setting
    const fetchConfig = async () => {
       try {
         const res = await authFetch('/api/system/model');
         if (res && res.ok) {
            const data = await res.json();
            setSysConfig({ active_yolo_model: data.active_yolo_model || 'yolov8n.pt' });
         }
       } catch(err) {
         setSysConfig({ active_yolo_model: 'yolov8n.pt' });
       }
    };
    fetchConfig();
  }, []);

  const handleSave = async () => {
     setSaving(true);
     try {
       await authFetch('/api/system/model', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ model: sysConfig.active_yolo_model })
       });
       // Show success
     } catch(err) {
       console.error(err);
     } finally {
       setSaving(false);
     }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 w-full h-full flex flex-col gap-6">
       <div className="bg-[#161b22] p-6 rounded-xl border border-[#30363d] flex items-center gap-4 shadow-xl">
         <div className="p-3 bg-blue-500/10 rounded-lg">
           <SettingsIcon className="text-blue-500" size={28} />
         </div>
         <div>
           <h1 className="text-2xl font-bold text-gray-100">Portal Settings</h1>
           <p className="text-gray-400 text-sm mt-1">Admin Configuration Dashboard</p>
         </div>
       </div>

       <div className="flex flex-col md:flex-row gap-6 flex-1 min-h-0">
          {/* Tabs */}
          <div className="w-full md:w-64 flex flex-col gap-2 shrink-0">
            <button 
              onClick={() => setActiveTab('config')}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'config' ? 'bg-[#21262d] text-blue-400 border border-[#30363d]' : 'text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent'}`}
            >
              <Cpu size={18} /> System Config
            </button>
            <button 
              onClick={() => setActiveTab('cameras')}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'cameras' ? 'bg-[#21262d] text-blue-400 border border-[#30363d]' : 'text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent'}`}
            >
              <CameraIcon size={18} /> Cameras
            </button>
            <button 
              onClick={() => setActiveTab('users')}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'users' ? 'bg-[#21262d] text-blue-400 border border-[#30363d]' : 'text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent'}`}
            >
              <Users size={18} /> User Management
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 bg-[#161b22] border border-[#30363d] rounded-xl overflow-y-auto p-6 shadow-xl">
             {activeTab === 'config' && (
                <div className="space-y-8 animate-in fade-in duration-300">
                  <h2 className="text-lg font-semibold text-gray-200 border-b border-[#30363d] pb-2">Inference Engine</h2>
                  
                  <div className="space-y-4 max-w-md">
                     <label className="block text-sm font-medium text-gray-300">YOLO Detection Model</label>
                     <p className="text-xs text-gray-500 mb-2">Select the trained model file from the backend/models directory.</p>
                     <select 
                        value={sysConfig.active_yolo_model}
                        onChange={(e) => setSysConfig({...sysConfig, active_yolo_model: e.target.value})}
                        className="w-full bg-[#0d1117] border border-[#30363d] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors appearance-none"
                     >
                       <option value="">Select Model</option>
                       {models.map(m => (
                          <option key={m} value={m}>{m}</option>
                       ))}
                     </select>
                  </div>

                  <div className="pt-6 border-t border-[#30363d]">
                     <button 
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2.5 rounded-lg transition-colors shadow-lg shadow-blue-500/20 disabled:opacity-50"
                     >
                        <Save size={18} />
                        {saving ? 'Saving...' : 'Save Configuration'}
                     </button>
                  </div>
                </div>
             )}

             {activeTab === 'cameras' && (
                <div className="text-gray-400 flex flex-col items-center justify-center h-48 gap-3">
                   <CameraIcon size={32} className="opacity-50" />
                   <p>Camera management controls go here</p>
                </div>
             )}

             {activeTab === 'users' && (
                <div className="text-gray-400 flex flex-col items-center justify-center h-48 gap-3">
                   <Users size={32} className="opacity-50" />
                   <p>User management table goes here</p>
                </div>
             )}
          </div>
       </div>
    </div>
  );
};

export default SettingsPage;
