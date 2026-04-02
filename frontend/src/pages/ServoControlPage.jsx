import React, { useState, useEffect, useRef } from 'react';
import { Camera, RefreshCcw, Move, Target } from 'lucide-react';
import { authFetch } from '../utils/api';

const ServoControlPage = () => {
  const [pan, setPan] = useState(90);
  const [tilt, setTilt] = useState(90);
  const [panPin, setPanPin] = useState(17);
  const [tiltPin, setTiltPin] = useState(18);
  const [status, setStatus] = useState('');
  const timeoutRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem('servo_pins');
    if (saved) {
      try {
        const p = JSON.parse(saved);
        if (p.panPin) setPanPin(p.panPin);
        if (p.tiltPin) setTiltPin(p.tiltPin);
      } catch (e) {}
    }
  }, []);

  // Debounced API call
  const sendServoCommand = async (p, t, pPin, tPin) => {
     try {
       setStatus('Sending...');
       const res = await authFetch('/api/sensors/servo', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ pan: p, tilt: t, pan_pin: pPin, tilt_pin: tPin })
       });
       if (res && res.ok) {
         setStatus('Synced');
         setTimeout(() => setStatus(''), 2000);
       } else {
         setStatus('Failed');
       }
     } catch (err) {
       console.error(err);
       setStatus('Error');
     }
  };

  const handleSliderChange = (type, val) => {
     const value = parseInt(val, 10);
     if (type === 'pan') setPan(value);
     else setTilt(value);

     if (timeoutRef.current) clearTimeout(timeoutRef.current);
     timeoutRef.current = setTimeout(() => {
        sendServoCommand(type === 'pan' ? value : pan, type === 'tilt' ? value : tilt, panPin, tiltPin);
     }, 300);
  };

  const centerServos = () => {
    setPan(90);
    setTilt(90);
    sendServoCommand(90, 90, panPin, tiltPin);
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto mt-8 px-4">
      <div className="bg-[#161b22] p-6 rounded-xl border border-[#30363d] shadow-2xl relative overflow-hidden">
        {/* Decorative Grid */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjEiIGZpbGw9IiMzMDM2M2QiLz48L3N2Zz4=')] opacity-30 pointer-events-none"></div>

        <div className="relative z-10">
            <div className="flex items-center justify-between mb-8">
               <div>
                 <h1 className="text-2xl font-semibold text-gray-100 flex items-center gap-3">
                   <Target className="text-blue-500" size={28} />
                   Hardware Servo Control
                 </h1>
                 <p className="text-gray-400 mt-1">Adjust Pan and Tilt mechanisms and configure GPIO mappings.</p>
               </div>
               {status && (
                 <span className={`px-3 py-1 text-sm rounded-full border ${
                   status === 'Synced' ? 'bg-green-500/10 text-green-400 border-green-500/30' : 
                   status === 'Failed' || status === 'Error' ? 'bg-red-500/10 text-red-400 border-red-500/30' : 
                   'bg-blue-500/10 text-blue-400 border-blue-500/30 font-medium'
                 }`}>
                   {status}
                 </span>
               )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
               {/* Controls */}
               <div className="space-y-8 bg-[#0d1117] p-6 rounded-xl border border-[#30363d]">
                  
                  {/* Pin Config */}
                  <div className="grid grid-cols-2 gap-4 pb-4 border-b border-[#30363d]">
                    <div>
                      <label className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2 block">Pan GPIO Pin</label>
                      <input 
                        type="number"
                        min="2" max="27"
                        value={panPin}
                        onChange={(e) => {
                          const v = parseInt(e.target.value, 10);
                          setPanPin(v);
                          localStorage.setItem('servo_pins', JSON.stringify({ panPin: v, tiltPin }));
                          sendServoCommand(pan, tilt, v, tiltPin);
                        }}
                        className="bg-[#161b22] border border-[#30363d] rounded-lg px-3 py-2 text-white w-full text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2 block">Tilt GPIO Pin</label>
                      <input 
                        type="number"
                        min="2" max="27"
                        value={tiltPin}
                        onChange={(e) => {
                          const v = parseInt(e.target.value, 10);
                          setTiltPin(v);
                          localStorage.setItem('servo_pins', JSON.stringify({ panPin, tiltPin: v }));
                          sendServoCommand(pan, tilt, panPin, v);
                        }}
                        className="bg-[#161b22] border border-[#30363d] rounded-lg px-3 py-2 text-white w-full text-sm font-mono"
                      />
                    </div>
                  </div>

                  {/* Pan Slider */}
                  <div className="space-y-4">
                     <div className="flex items-center justify-between">
                       <label className="text-gray-300 font-medium flex items-center gap-2">
                         <Move size={18} className="text-gray-500" /> Pan Angle
                       </label>
                       <span className="text-blue-400 font-mono bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">{pan}&deg;</span>
                     </div>
                     <input 
                       type="range" 
                       min="0" max="180" 
                       value={pan}
                       onChange={(e) => handleSliderChange('pan', e.target.value)}
                       className="w-full h-2 bg-[#30363d] rounded-lg appearance-none cursor-pointer accent-blue-500"
                     />
                     <div className="flex justify-between text-xs text-gray-500">
                        <span>0&deg; (Left)</span>
                        <span>180&deg; (Right)</span>
                     </div>
                  </div>

                  {/* Tilt Slider */}
                  <div className="space-y-4">
                     <div className="flex items-center justify-between">
                       <label className="text-gray-300 font-medium flex items-center gap-2">
                         <Move size={18} className="text-gray-500 rotate-90" /> Tilt Angle
                       </label>
                       <span className="text-blue-400 font-mono bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">{tilt}&deg;</span>
                     </div>
                     <input 
                       type="range" 
                       min="0" max="180" 
                       value={tilt}
                       onChange={(e) => handleSliderChange('tilt', e.target.value)}
                       className="w-full h-2 bg-[#30363d] rounded-lg appearance-none cursor-pointer accent-blue-500"
                     />
                     <div className="flex justify-between text-xs text-gray-500">
                        <span>0&deg; (Down)</span>
                        <span>180&deg; (Up)</span>
                     </div>
                  </div>

                  <button 
                     onClick={centerServos}
                     className="w-full py-3 bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-gray-200 font-medium rounded-lg transition-colors flex items-center justify-center gap-2 mt-4 shadow-lg active:scale-95"
                  >
                     <RefreshCcw size={18} />
                     Center Camera (90&deg;, 90&deg;)
                  </button>
               </div>

               {/* Visualizer */}
               <div className="flex items-center justify-center invisible md:visible">
                  <div className="relative w-48 h-48 rounded-full border border-[#30363d] bg-[#0d1117] flex items-center justify-center shadow-inner">
                     <div className="absolute inset-0 border-2 border-dashed border-[#30363d] rounded-full opacity-50"></div>
                     <div 
                        className="w-24 h-24 bg-blue-500/20 border-2 border-blue-500 rounded-xl flex items-center justify-center shadow-[0_0_30px_rgba(56,139,253,0.3)] transition-transform duration-300 ease-out backdrop-blur-md"
                        style={{
                           transform: `rotate(${(pan - 90)}deg) rotateX(${(tilt - 90)}deg)`
                        }}
                     >
                       <Camera size={32} className="text-blue-400 drop-shadow-md" />
                     </div>
                  </div>
               </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ServoControlPage;
