import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Circle, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { authFetch } from '../utils/api';
import { Map as MapIcon } from 'lucide-react';

const GPSMapPage = () => {
  const [zones, setZones] = useState([]);
  // Define default center (can be updated dynamically based on zones)
  const defaultCenter = [51.505, -0.09]; 

  useEffect(() => {
    // Attempt to load zones from backend or use hardcoded placeholder
    const fetchZones = async () => {
      try {
        const res = await authFetch('/api/settings/zones');
        if (res && res.ok) {
          const text = await res.text();
          try {
            const data = JSON.parse(text);
            setZones(data.zones || []);
          } catch(e) {
            console.error("Couldn't parse map zones (API may be unavailable or returned HTML)", e);
          }
        }
      } catch (err) {
        console.error("Couldn't fetch map zones, using empty", err);
      }
    };
    fetchZones();
  }, []);

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Header */}
      <div className="bg-[#161b22] p-4 rounded-xl border border-[#30363d] flex items-center justify-between">
        <div>
           <div className="text-sm text-gray-500 mb-1">Dashboard / Map</div>
           <h1 className="text-xl font-semibold text-gray-100 flex items-center gap-2">
              <MapIcon className="text-blue-500" size={24} />
              GPS Overview
           </h1>
        </div>
      </div>
      
      {/* Map Container */}
      <div className="flex-1 bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden shadow-xl p-1 relative">
         <div className="absolute inset-1 rounded-lg overflow-hidden">
            <MapContainer 
               center={zones.length > 0 ? [zones[0].lat, zones[0].lng] : defaultCenter} 
               zoom={13} 
               style={{ height: '100%', width: '100%', background: '#0d1117' }}
            >
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              />
              {zones.map((zone, idx) => (
                <Circle 
                  key={idx}
                  center={[zone.lat, zone.lng]} 
                  pathOptions={{ color: 'blue', fillColor: 'blue', fillOpacity: 0.2 }}
                  radius={zone.radius || 500}
                >
                  <Popup className="bg-[#161b22] text-gray-200 border-[#30363d]">
                    <span className="font-semibold">{zone.name}</span>
                  </Popup>
                </Circle>
              ))}
            </MapContainer>
         </div>
      </div>
    </div>
  );
};

export default GPSMapPage;
