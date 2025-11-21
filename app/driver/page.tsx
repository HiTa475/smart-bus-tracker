'use client';
import { useState } from 'react';
import { supabase } from '../../lib/supabaseClient'; // Note the double ../.. to reach the root

export default function DriverPage() {
  const [status, setStatus] = useState('Idle');
  const [isTracking, setIsTracking] = useState(false);
  const [watchId, setWatchId] = useState<number | null>(null);

  const startTracking = () => {
    if (!navigator.geolocation) return alert('GPS not supported');

    setIsTracking(true);
    setStatus('Initializing...');

    const id = navigator.geolocation.watchPosition(
      async (pos) => {
        const { latitude, longitude, speed } = pos.coords;
        setStatus(`Broadcasting: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        
        // Send data to Supabase
        await supabase.from('bus_locations').upsert({
          bus_id: 'Bus-01', 
          latitude,
          longitude,
          speed: (speed || 0) * 3.6, // Convert m/s to km/h
          last_updated: new Date().toISOString()
        });
      },
      (err) => setStatus(`Error: ${err.message}`),
      { enableHighAccuracy: true }
    );
    setWatchId(id);
  };

  const stopTracking = () => {
    if (watchId !== null) navigator.geolocation.clearWatch(watchId);
    setIsTracking(false);
    setStatus('Stopped');
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-slate-900 text-white p-5">
      <h1 className="text-3xl font-bold mb-2">Driver Console</h1>
      <div className="bg-slate-800 p-8 rounded-xl shadow-lg w-full max-w-sm text-center">
        <p className="text-gray-400 text-sm uppercase tracking-wider mb-2">Status</p>
        <p className="text-xl font-mono text-green-400 mb-6">{status}</p>
        
        {!isTracking ? (
          <button onClick={startTracking} className="w-full bg-green-600 py-4 rounded-lg font-bold text-lg hover:bg-green-500">
            START ROUTE
          </button>
        ) : (
          <button onClick={stopTracking} className="w-full bg-red-600 py-4 rounded-lg font-bold text-lg hover:bg-red-500 animate-pulse">
            STOP TRACKING
          </button>
        )}
      </div>
    </div>
  );
}