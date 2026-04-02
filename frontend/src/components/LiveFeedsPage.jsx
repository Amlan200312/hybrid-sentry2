import React, { useState, useEffect, useRef } from 'react';
import { Camera, Moon, Zap, RefreshCw, Download, FolderOpen, SlidersHorizontal, Trash2, Video, FileText, AlertTriangle, X, Eye } from 'lucide-react';
import { API, authFetch, authWS, getToken } from '../utils/api';
import EventModal from './EventModal';

const LiveFeedsPage = () => {
  const [cameras, setCameras] = useState([]);
  const [activeCameraId, setActiveCameraId] = useState('');
  const [liveBoxes, setLiveBoxes] = useState([]);
  const [events, setEvents] = useState([]);
  const [streamVersion, setStreamVersion] = useState(Date.now());
  const [selectedEvent, setSelectedEvent] = useState(null);
  
  // Toggles
  const [nvEnabled, setNvEnabled] = useState(false);
  const [detectionEnabled, setDetectionEnabled] = useState(false);
  const [modes, setModes] = useState({ edges: false, enhance: false, flow: false, bgsub: false });
  const [videoOn, setVideoOn] = useState(true);
  
  // Clips
  const [showClipsModal, setShowClipsModal] = useState(false);
  const [clips, setClips] = useState([]);
  const [clipDuration, setClipDuration] = useState('5');
  const [savingClip, setSavingClip] = useState(false);
  useEffect(() => {
    // Revert to original layout config if needed
  }, []);

  useEffect(() => {
    // Fetch cameras
    const fetchCameras = async () => {
      try {
        const res = await authFetch('/api/cameras/available');
        if (res && res.ok) {
          const data = await res.json();
          const mappedCameras = (data.cameras || []).map(c => ({
              ...c,
              id: c.cam_id || `CAM-${String(c.id).padStart(2, '0')}`
          }));
          setCameras(mappedCameras);
          if (mappedCameras.length > 0) {
            // Default to USB webcam (CAM-01) if available, otherwise first camera
            const defaultCam = mappedCameras.find(c => c.id === 'CAM-01') || mappedCameras[0];
            setActiveCameraId(defaultCam.id);
          }
        }
      } catch (err) {
        console.error('Failed to fetch cameras', err);
      }
    };
    fetchCameras();
  }, []);

  useEffect(() => {
    // Sync backend detection state when switching cameras
    if (activeCameraId) {
      authFetch('/api/feeds/processing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ detection_enabled: false, camera_id: activeCameraId })
      }).catch(e => console.error('Failed to sync detection state', e));
      setDetectionEnabled(false);
    }
  }, [activeCameraId]);

  useEffect(() => {
    // WebSockets connections
    let wsMonitor = null;
    let wsDetections = null;

    if (activeCameraId) {
       wsMonitor = authWS('/ws/monitor');
       wsMonitor.onopen = () => console.log('Monitor WS connected');
       wsMonitor.onmessage = (e) => {
         const payload = JSON.parse(e.data);
           if (payload.type === 'new_detection' || payload.type === 'detection') {
            const data = payload.event || payload.data || payload;
            console.log("WS Data received:", data); // debugging
            data.label = data.display_label || data.detected_class;
            setEvents(prev => [data, ...prev].slice(0, 100));
         }
       };

       wsDetections = authWS('/ws/detections');
       wsDetections.onopen = () => console.log('Detections WS connected');
       wsDetections.onmessage = (e) => {
         const msg = JSON.parse(e.data);
         if (msg.type === 'detection' || msg.type === 'new_detection') {
            const data = msg.event || msg.data || msg;
            if (data.camera_id === activeCameraId) {
                setLiveBoxes(data.boxes || []);
            }
         }
       };
    }

    return () => {
      if (wsMonitor) wsMonitor.close();
      if (wsDetections) wsDetections.close();
    };
  }, [activeCameraId]);

  const handleToggleProcessing = async (flag, value) => {
    try {
      const payload = { camera_id: activeCameraId, [flag]: value };
      await authFetch('/api/feeds/processing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (flag === 'night') setNvEnabled(value);
      else setModes(prev => ({ ...prev, [flag]: value }));
    } catch (err) {
      console.error('Toggle processing failed', err);
    }
  };

  const handleTestDetection = async () => {
    try {
      await authFetch('/api/test/detection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ camera_id: activeCameraId }),
      });
    } catch (err) {
      console.error('Test detection failed', err);
    }
  };

  const toggleYolo = async () => {
    try {
       const newVal = !detectionEnabled;
       await authFetch('/api/feeds/processing', { 
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ detection_enabled: newVal, camera_id: activeCameraId })
       });
       setDetectionEnabled(newVal);
    } catch(err) {
       console.error(err);
    }
  };

  const handleSaveClip = async () => {
     setSavingClip(true);
     try {
        await authFetch(`/api/recordings/clip/save`, {
            method: 'POST',
            body: JSON.stringify({ camera_id: activeCameraId, duration_sec: parseInt(clipDuration, 10) })
        });
        // Optional alert or toast
     } catch(err) {
        console.error(err);
     } finally {
        setSavingClip(false);
     }
  };

  const loadClips = async () => {
     try {
       const res = await authFetch('/api/recordings/clips');
       if (res && res.ok) {
         setClips(await res.json());
       }
     } catch(err) {
       console.error(err);
     }
  };

  const handleDeleteClip = async (filename) => {
     try {
       await authFetch(`/api/recordings/clips/${filename}`, { method: 'DELETE' });
       loadClips();
     } catch(err) {
       console.error(err);
     }
  };

  const openClipsModal = () => {
     loadClips();
     setShowClipsModal(true);
  };

  const timeAgo = (ts) => {
    if (!ts) return 'Unknown';
    const now = Date.now() / 1000;
    const diff = now - ts;
    if (diff < 60) return `${Math.floor(diff)}s ago`;
    if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
    return `${Math.floor(diff/3600)}h ago`;
  };

  const getConfidenceColor = (conf) => {
    if (conf >= 0.7) return 'bg-green-500/10 text-green-400 border-green-500/20';
    if (conf >= 0.4) return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
    return 'bg-red-500/10 text-red-400 border-red-500/20';
  };

  const attachDescription = (det) => {
      let desc = `${det.display_label || det.label || det.detected_class || 'Object'} detected`;
      if (det.speed) desc += ` moving at ${det.speed} mph`;
      if (det.direction) desc += ` heading ${det.direction}`;
      if (det.zone) desc += ` in ${det.zone}`;
      return desc;
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#161b22] p-4 rounded-xl border border-[#30363d]">
        <div>
          <div className="text-sm text-gray-500 mb-1">Dashboard / Live Feed</div>
          <div className="flex items-center gap-3">
             <h1 className="text-xl font-semibold text-gray-100 flex items-center gap-2">
                Live Feed
                <span className="text-gray-500">&middot;</span>
                <div className="relative">
                  <select 
                    value={activeCameraId}
                    onChange={(e) => setActiveCameraId(e.target.value)}
                    className="bg-white/5 backdrop-blur-md border border-white/20 text-blue-400 font-medium appearance-none px-4 py-2 rounded-xl cursor-pointer focus:outline-none min-h-[44px] transition-all hover:bg-white/10 shadow-lg"
                  >
                    {cameras.map(c => (
                      <option key={c.id} value={c.id} className="bg-[#161b22] text-gray-200">
                        {c.name || c.id}
                      </option>
                    ))}
                  </select>
                </div>
             </h1>
             <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-500/10 border border-green-500/20">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-xs font-medium text-green-400">LIVE</span>
             </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
            {/* Toggles */}
            <div className="flex items-center gap-1 bg-[#0d1117] p-1 rounded-lg border border-[#30363d]">
              {Object.entries(modes).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => handleToggleProcessing(key, !val)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${val ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'}`}
                >
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </button>
              ))}
            </div>
            
            <div className="h-6 w-px bg-[#30363d] mx-1 hidden md:block"></div>

            <button 
              onClick={() => handleToggleProcessing('night', !nvEnabled)}
              title="Night Vision"
              className={`p-2 rounded-xl transition-all border shadow-lg flex-shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center ${nvEnabled ? 'bg-amber-500/20 border-amber-500/30 text-amber-400' : 'bg-white/5 backdrop-blur-md border border-white/10 text-gray-400 hover:text-white hover:bg-white/10'}`}
            >
              <Moon size={18} />
            </button>

            <button
              onClick={() => setVideoOn(!videoOn)}
              className="btn btn-secondary min-h-[44px] px-4"
              title={videoOn ? "Turn video off" : "Turn video on"}
            >
              {videoOn ? 'Video ON' : 'Video OFF'}
            </button>

            <button
              onClick={toggleYolo}
              className="btn btn-secondary min-h-[44px] px-4"
              title={detectionEnabled ? "Disable detection" : "Enable detection"}
            >
              {detectionEnabled ? 'Detection ON' : 'Detection OFF'}
            </button>

            <button 
              onClick={handleTestDetection}
              title="Test Detection"
              className="p-2 bg-white/5 backdrop-blur-md border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all shadow-lg flex-shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              <Zap size={18} />
            </button>

            <button 
              onClick={() => setStreamVersion(Date.now())}
              title="Refresh Stream"
              className="p-2 bg-white/5 backdrop-blur-md border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all shadow-lg flex-shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              <RefreshCw size={18} />
            </button>

            <div className="flex items-center bg-[#0d1117] border border-[#30363d] rounded-lg p-1">
               <select 
                 value={clipDuration}
                 onChange={(e) => setClipDuration(e.target.value)}
                 className="bg-transparent text-sm text-gray-300 pr-2 pl-2 focus:outline-none appearance-none"
               >
                 <option value="3" className="bg-[#161b22]">3s</option>
                 <option value="4" className="bg-[#161b22]">4s</option>
                 <option value="5" className="bg-[#161b22]">5s</option>
                 <option value="10" className="bg-[#161b22]">10s</option>
               </select>
               <button 
                 onClick={handleSaveClip}
                 disabled={savingClip}
                 className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors disabled:opacity-50"
               >
                 <Download size={14} /> {savingClip ? 'Saving...' : 'Save Clip'}
               </button>
            </div>

            <button
               onClick={openClipsModal}
               className="flex items-center gap-1.5 px-3 py-2 bg-[#0d1117] border border-[#30363d] text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors text-sm font-medium"
            >
               <FolderOpen size={16} /> Clips
            </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-4">
        {/* Left Col: Viewport */}
        <div className="flex flex-col gap-4">
           <div className="relative w-full aspect-video bg-black rounded-xl border border-[#30363d] overflow-hidden flex items-center justify-center shadow-xl">
             {activeCameraId ? (
                <>
                  {videoOn ? (
                    <img 
                      src={`${API}/stream/${activeCameraId}?token=${getToken()}&v=${streamVersion}`}
                      className="w-full h-full object-contain"
                      alt="Live Feed"
                      onError={(e) => { e.target.src = ''; e.target.alt = 'Stream Failed or Offline' }}
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500 bg-[#0d1117]">
                      <Video size={48} className="opacity-20 mb-4" />
                      <span className="text-lg font-medium">Video Stream Disabled</span>
                    </div>
                  )}
                  {/* Bounding Boxes */}
                  {detectionEnabled && liveBoxes.map((box, i) => (
                    <div
                      key={i}
                      className="absolute border-2 transition-all duration-100 ease-linear pointer-events-none"
                      style={{
                        left: `${box.x}%`,
                        top: `${box.y}%`,
                        width: `${box.w}%`,
                        height: `${box.h}%`,
                        borderColor: box.confidence > 0.7 ? '#39ff14' : box.confidence > 0.4 ? '#facc15' : '#f85149',
                        boxShadow: '0 0 10px rgba(0,0,0,0.5)'
                      }}
                    >
                      <div className="absolute top-0 left-0 -mt-6 bg-black/80 text-white text-xs px-2 py-1 rounded whitespace-nowrap backdrop-blur-sm border border-white/10 flex items-center gap-2">
                        <span className="font-semibold capitalize">{box.label}</span>
                        <span className="opacity-75">{(box.confidence * 100).toFixed(0)}%</span>
                        {box.track_id && <span className="opacity-50 border-l border-white/20 pl-2">#{box.track_id}</span>}
                      </div>
                    </div>
                  ))}
                  
                  {/* Overlay Controls removed in favor of top bar toggles */}
                </>
             ) : (
                <div className="text-gray-500 flex flex-col items-center gap-2">
                  <Camera size={48} className="opacity-20" />
                  <span>No Camera Selected</span>
                </div>
             )}
           </div>
        </div>

        {/* Right Col: Events Panel */}
        <div className="flex flex-col bg-[#161b22] rounded-xl border border-[#30363d] h-[600px] xl:h-auto overflow-hidden">
           <div className="p-4 border-b border-[#30363d] bg-[#0d1117] flex items-center justify-between">
              <h3 className="font-semibold text-gray-200">Detection Events</h3>
              <span className="text-xs font-mono text-gray-500 bg-black/50 px-2 py-1 rounded">{events.length}</span>
           </div>
           <div className="flex-1 overflow-y-auto p-2 space-y-2 relative scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
             {!detectionEnabled ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500">
                  <SlidersHorizontal size={32} className="opacity-20 mb-2" />
                  <span className="text-sm">Detection disabled</span>
                </div>
             ) : events.length === 0 ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500">
                  <AlertTriangle size={32} className="opacity-20 mb-2" />
                  <span className="text-sm">Waiting for detections...</span>
                </div>
             ) : (
                events.map((ev, i) => (
                  <div 
                    key={i} 
                    onClick={() => setSelectedEvent(ev)}
                    className="p-3 bg-black/20 hover:bg-black/40 border border-[#30363d] hover:border-[#484f58] rounded-lg cursor-pointer transition-all group"
                  >
                    <div className="flex justify-between items-start mb-2">
                       <span className="font-medium text-gray-200 capitalize group-hover:text-blue-400 transition-colors">{ev.label}</span>
                       <span className="text-xs text-gray-500">{timeAgo(ev.timestamp)}</span>
                    </div>
                    <p className="text-sm text-gray-400 line-clamp-2 mb-3">{attachDescription(ev)}</p>
                    <div className="flex flex-wrap gap-2 text-xs">
                       {ev.confidence && (
                         <span className={`px-2 py-0.5 rounded border ${getConfidenceColor(ev.confidence)}`}>
                           {(ev.confidence * 100).toFixed(0)}%
                         </span>
                       )}
                       {ev.distance && (
                         <span className="px-2 py-0.5 rounded bg-[#21262d] border border-[#30363d] text-gray-300">
                           {ev.distance.toFixed(1)}m
                         </span>
                       )}
                    </div>
                  </div>
                ))
             )}
           </div>
        </div>
      </div>

      {/* Clip Management Modal */}
      {showClipsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl shadow-2xl w-full max-w-4xl max-h-[80vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
             <div className="flex items-center justify-between p-4 border-b border-[#30363d] bg-[#0d1117]">
                <h3 className="text-lg font-semibold text-gray-100 flex items-center gap-2">
                  <FolderOpen className="text-blue-500" size={20} />
                  Saved Clips
                </h3>
                <div className="flex items-center gap-2">
                  <button onClick={() => setShowClipsModal(false)} className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg">
                    <X size={20} />
                  </button>
                </div>
             </div>
             <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {clips.length === 0 ? (
                  <div className="text-center text-gray-500 py-12">No clips found</div>
                ) : (
                  clips.map(clip => (
                    <div key={clip.filename} className="flex items-center justify-between p-3 bg-black/30 border border-[#30363d] rounded-lg hover:border-[#484f58] transition-colors">
                      <div className="flex flex-col">
                         <span className="text-sm font-medium text-gray-200">{clip.filename}</span>
                         <div className="flex gap-3 text-xs text-gray-500 mt-1">
                           <span>{new Date(clip.timestamp * 1000).toLocaleString()}</span>
                           <span>{(clip.size / 1024 / 1024).toFixed(2)} MB</span>
                         </div>
                      </div>
                      <div className="flex gap-2">
                         <a 
                           href={`${API}${clip.url}`} 
                           target="_blank" 
                           rel="noreferrer"
                           className="p-2 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 rounded-lg transition-colors"
                           title="View Video"
                         >
                           <Video size={16} />
                         </a>
                         <a 
                           href={`${API}${clip.events_url}`} 
                           target="_blank" 
                           rel="noreferrer"
                           className="p-2 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 rounded-lg transition-colors"
                           title="View JSON Events"
                         >
                           <FileText size={16} />
                         </a>
                         <button 
                           onClick={() => handleDeleteClip(clip.filename)}
                           className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors ml-2"
                         >
                           <Trash2 size={16} />
                         </button>
                      </div>
                    </div>
                  ))
                )}
             </div>
          </div>
        </div>
      )}

      {selectedEvent && (
        <EventModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
      )}
    </div>
  );
};

export default LiveFeedsPage;
