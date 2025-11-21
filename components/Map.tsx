'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { useEffect, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { supabase } from '../lib/supabaseClient';

// Fix for missing Leaflet marker icons
const icon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export default function RealtimeMap() {
  const [buses, setBuses] = useState<any>({});

  useEffect(() => {
    // Fetch existing locations
    const fetchInitial = async () => {
      const { data } = await supabase.from('bus_locations').select('*');
      if (data) {
        const initialMap: any = {};
        data.forEach((b) => initialMap[b.bus_id] = b);
        setBuses(initialMap);
      }
    };
    fetchInitial();

    // Listen for live updates
    const channel = supabase
      .channel('live_map')
      .on('postgres_changes', 
        { event: 'UPDATE', schema: 'public', table: 'bus_locations' },
        (payload) => {
          setBuses((prev: any) => ({ ...prev, [payload.new.bus_id]: payload.new }));
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  return (
    <MapContainer center={[20.5937, 78.9629]} zoom={5} style={{ height: '100vh', width: '100%' }}>
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {Object.values(buses).map((bus: any) => (
        <Marker key={bus.bus_id} position={[bus.latitude, bus.longitude]} icon={icon}>
          <Popup>
            <div className="text-black">
              <strong>{bus.bus_id}</strong><br/>
              Speed: {Math.round(bus.speed || 0)} km/h
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
