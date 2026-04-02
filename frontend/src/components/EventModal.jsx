import React from 'react';
import { X, Play, FileText, AlertTriangle } from 'lucide-react';

const EventModal = ({ event, onClose }) => {
  if (!event) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-[#161b22] border border-[#30363d] rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#30363d] bg-[#0d1117]">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-semibold text-gray-100 flex items-center gap-2">
              <AlertTriangle className="text-amber-500" size={20} />
              Event Details
            </h3>
            <span className="text-xs font-mono bg-blue-500/10 text-blue-400 px-2 py-1 rounded">
              {event.label}
            </span>
          </div>
          <button 
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-6">
          {/* Slow-mo clip if available */}
          {event.slow_mo_clip ? (
            <div className="space-y-2">
               <div className="flex items-center gap-2 text-sm font-medium text-gray-300">
                <Play size={16} className="text-blue-400" /> Slow Motion Clip
              </div>
              <div className="bg-black rounded-lg aspect-video overflow-hidden border border-[#30363d]">
                <video 
                  src={event.slow_mo_clip} 
                  controls 
                  autoPlay 
                  loop 
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
          ) : (
             <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-8 text-center flex flex-col items-center justify-center gap-2">
               <Play size={32} className="text-gray-600" />
               <p className="text-sm text-gray-500">No slow-motion clip available for this event</p>
             </div>
          )}

          {/* OCR Details */}
          {event.ocr_text && (
            <div className="space-y-2">
               <div className="flex items-center gap-2 text-sm font-medium text-gray-300">
                <FileText size={16} className="text-blue-400" /> OCR Extraction Data
              </div>
              <div className="bg-black/50 border border-[#30363d] rounded-lg p-4 max-h-40 overflow-y-auto">
                <pre className="text-sm font-mono text-gray-300 whitespace-pre-wrap">
                  {event.ocr_text}
                </pre>
              </div>
            </div>
          )}
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-[#0d1117] p-3 rounded-lg border border-[#30363d]">
              <span className="text-gray-500 block mb-1">Timestamp</span>
              <span className="text-gray-200">{new Date(event.timestamp * 1000).toLocaleString()}</span>
            </div>
            <div className="bg-[#0d1117] p-3 rounded-lg border border-[#30363d]">
              <span className="text-gray-500 block mb-1">Confidence</span>
              <span className="text-gray-200">{(event.confidence * 100).toFixed(1)}%</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default EventModal;
