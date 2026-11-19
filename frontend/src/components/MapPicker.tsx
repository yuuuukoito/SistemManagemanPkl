'use client';

import React, { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { useToast } from '@/lib/toastContext';
import { MapPin, Navigation, Search, Loader2, Crosshair, Check } from 'lucide-react';

interface MapPickerProps {
  latitude: number;
  longitude: number;
  radiusMeters: number;
  onChangeLocation: (lat: number, lng: number) => void;
  className?: string;
  locationName?: string;
}

export function MapPicker({
  latitude,
  longitude,
  radiusMeters,
  onChangeLocation,
  className = '',
  locationName = 'Titik Presensi',
}: MapPickerProps) {
  const { showToast } = useToast();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const circleRef = useRef<any>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [locatingUser, setLocatingUser] = useState(false);

  // Initialize Map
  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      if (!mapContainerRef.current || mapInstanceRef.current) return;

      const L = (await import('leaflet')).default;

      // Check again if still mounted
      if (!isMounted || !mapContainerRef.current) return;

      const validLat = Number.isFinite(latitude) && latitude !== 0 ? latitude : -7.782914;
      const validLng = Number.isFinite(longitude) && longitude !== 0 ? longitude : 110.37521;

      const map = L.map(mapContainerRef.current, {
        center: [validLat, validLng],
        zoom: 17,
        zoomControl: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      // Custom modern HTML Marker Pin
      const customPinIcon = L.divIcon({
        className: 'custom-leaflet-marker',
        html: `
          <div style="
            position: relative;
            width: 38px;
            height: 38px;
            display: flex;
            align-items: center;
            justify-content: center;
            transform: translate(-19px, -38px);
          ">
            <div style="
              width: 36px;
              height: 36px;
              background: #00695C;
              border: 3px solid #ffffff;
              border-radius: 50% 50% 50% 0;
              transform: rotate(-45deg);
              box-shadow: 0 4px 14px rgba(0,0,0,0.35);
              display: flex;
              align-items: center;
              justify-content: center;
            ">
              <div style="
                width: 14px;
                height: 14px;
                background: #ffffff;
                border-radius: 50%;
                transform: rotate(45deg);
              "></div>
            </div>
          </div>
        `,
        iconSize: [38, 38],
        iconAnchor: [19, 38],
      });

      const marker = L.marker([validLat, validLng], {
        icon: customPinIcon,
        draggable: true,
      }).addTo(map);

      marker.bindPopup(`<b>${locationName}</b><br/>Geser pin atau klik peta untuk menyesuaikan titik.`);

      // Radius circle
      const circle = L.circle([validLat, validLng], {
        radius: radiusMeters || 50,
        color: '#00695C',
        weight: 2,
        fillColor: '#00897B',
        fillOpacity: 0.22,
      }).addTo(map);

      // Event: Marker dragged
      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        circle.setLatLng(pos);
        onChangeLocation(Number(pos.lat.toFixed(6)), Number(pos.lng.toFixed(6)));
      });

      // Event: Map clicked
      map.on('click', (e: any) => {
        const { lat, lng } = e.latlng;
        marker.setLatLng([lat, lng]);
        circle.setLatLng([lat, lng]);
        onChangeLocation(Number(lat.toFixed(6)), Number(lng.toFixed(6)));
      });

      mapInstanceRef.current = map;
      markerRef.current = marker;
      circleRef.current = circle;

      // Leaflet resize invalidation
      setTimeout(() => {
        map.invalidateSize();
      }, 250);
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update position if props change
  useEffect(() => {
    if (mapInstanceRef.current && markerRef.current && circleRef.current) {
      const validLat = Number.isFinite(latitude) && latitude !== 0 ? latitude : -7.782914;
      const validLng = Number.isFinite(longitude) && longitude !== 0 ? longitude : 110.37521;
      const currentPos = markerRef.current.getLatLng();

      if (Math.abs(currentPos.lat - validLat) > 0.00001 || Math.abs(currentPos.lng - validLng) > 0.00001) {
        markerRef.current.setLatLng([validLat, validLng]);
        circleRef.current.setLatLng([validLat, validLng]);
        mapInstanceRef.current.panTo([validLat, validLng]);
      }

      circleRef.current.setRadius(radiusMeters || 50);
    }
  }, [latitude, longitude, radiusMeters]);

  // Handle Search Location via Nominatim OSM
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setSearching(true);
    setSearchError('');
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          searchQuery
        )}&countrycodes=id&limit=1`,
        { headers: { 'Accept-Language': 'id' } }
      );
      const data = await res.json();
      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);
        onChangeLocation(Number(lat.toFixed(6)), Number(lon.toFixed(6)));
        if (mapInstanceRef.current) {
          mapInstanceRef.current.setView([lat, lon], 17);
        }
      } else {
        setSearchError('Lokasi tidak ditemukan. Coba ketik nama jalan atau kota yang lebih spesifik.');
      }
    } catch {
      setSearchError('Gagal mencari lokasi. Pastikan koneksi internet tersedia.');
    } finally {
      setSearching(false);
    }
  };

  // Handle GPS Current Position
  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      showToast('warning', 'Browser Anda tidak mendukung deteksi lokasi GPS.', 4000);
      return;
    }

    setLocatingUser(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocatingUser(false);
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        onChangeLocation(Number(lat.toFixed(6)), Number(lng.toFixed(6)));
        if (mapInstanceRef.current) {
          mapInstanceRef.current.setView([lat, lng], 18);
        }
        showToast('success', 'Lokasi GPS Anda berhasil disematkan!', 3000);
      },
      (err) => {
        setLocatingUser(false);
        showToast('error', `Gagal mendeteksi GPS: ${err.message}. Pastikan izin lokasi browser aktif.`, 4500);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Top Search & Actions Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <form onSubmit={handleSearch} className="flex-1 flex items-center gap-1.5">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Cari alamat, nama gedung, atau kota..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 transition"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition flex items-center gap-1 shrink-0 cursor-pointer disabled:opacity-60"
          >
            {searching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Cari'}
          </button>
        </form>

        <button
          type="button"
          onClick={handleCurrentLocation}
          disabled={locatingUser}
          className="px-3.5 py-2 bg-teal-50 hover:bg-teal-100/80 border border-teal-200 text-[#00695C] text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 shrink-0 cursor-pointer active:scale-95 disabled:opacity-60 shadow-xs"
        >
          {locatingUser ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Navigation className="w-3.5 h-3.5 text-teal-600" />
          )}
          <span>Lokasi Saya Saat Ini</span>
        </button>
      </div>

      {searchError && (
        <p className="text-[11px] text-rose-600 font-medium bg-rose-50 border border-rose-200 rounded-xl px-3 py-1.5">
          {searchError}
        </p>
      )}

      {/* Map Container */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-inner">
        <div ref={mapContainerRef} className="w-full h-80 z-0 bg-slate-100" />

        {/* Floating Info Overlay on bottom left */}
        <div className="absolute bottom-2.5 left-2.5 z-[1000] flex flex-wrap items-center gap-1.5 pointer-events-none">
          <div className="px-2.5 py-1 rounded-full bg-slate-900/85 backdrop-blur-xs text-[10px] font-mono font-bold text-white shadow-md flex items-center gap-1">
            <Crosshair className="w-3 h-3 text-emerald-400" />
            <span>
              {latitude.toFixed(6)}, {longitude.toFixed(6)}
            </span>
          </div>

          <div className="px-2.5 py-1 rounded-full bg-[#004D40]/90 backdrop-blur-xs text-[10px] font-bold text-emerald-200 shadow-md flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Radius: {radiusMeters} Meter</span>
          </div>
        </div>

        {/* Floating Tip on top right */}
        <div className="absolute top-2.5 right-2.5 z-[1000] px-2.5 py-1 rounded-xl bg-white/90 backdrop-blur-xs text-[10px] font-semibold text-slate-700 shadow-md border border-slate-200/80 pointer-events-none hidden sm:flex items-center gap-1">
          <MapPin className="w-3 h-3 text-teal-600" />
          <span>Klik peta atau geser pin</span>
        </div>
      </div>
    </div>
  );
}
