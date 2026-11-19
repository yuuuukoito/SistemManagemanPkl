'use client';

import React, { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';
import {
  MapPin,
  Navigation,
  RefreshCw,
  Building2,
  ShieldCheck,
  AlertTriangle,
  Loader2,
} from 'lucide-react';

interface AttendanceMapProps {
  targetLat: number;
  targetLng: number;
  radiusMeters: number;
  companyName: string;
  companyAddress: string;
  userCoords: { lat: number; lng: number } | null;
  isOutOfRadius: boolean;
  distanceMeters: number | null;
  onRefreshGps: () => void;
  gpsLoading: boolean;
}

export function AttendanceMap({
  targetLat,
  targetLng,
  radiusMeters,
  companyName,
  companyAddress,
  userCoords,
  isOutOfRadius,
  distanceMeters,
  onRefreshGps,
  gpsLoading,
}: AttendanceMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const companyMarkerRef = useRef<any>(null);
  const circleRef = useRef<any>(null);
  const userMarkerRef = useRef<any>(null);
  const polylineRef = useRef<any>(null);

  // Inisialisasi Peta Leaflet
  useEffect(() => {
    let isMounted = true;

    async function init() {
      if (!mapContainerRef.current || mapInstanceRef.current) return;

      const L = (await import('leaflet')).default;
      if (!isMounted || !mapContainerRef.current) return;

      const cLat = Number.isFinite(targetLat) && targetLat !== 0 ? targetLat : -7.782914;
      const cLng = Number.isFinite(targetLng) && targetLng !== 0 ? targetLng : 110.37521;

      const map = L.map(mapContainerRef.current, {
        center: [cLat, cLng],
        zoom: 17,
        zoomControl: false, // kita letakkan zoom control di tempat rapi
      });

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      // Icon Kantor DUDI
      const companyIcon = L.divIcon({
        className: 'custom-company-pin',
        html: `
          <div style="position:relative;width:40px;height:40px;display:flex;align-items:center;justify-content:center;transform:translate(-20px,-40px);">
            <div style="width:38px;height:38px;background:linear-gradient(135deg, #00897B, #004D40);border:3px solid #ffffff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 4px 14px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;">
              <div style="transform:rotate(45deg);color:#ffffff;font-size:16px;line-height:1;font-weight:900;">🏢</div>
            </div>
          </div>
        `,
        iconSize: [40, 40],
        iconAnchor: [20, 40],
      });

      const compMarker = L.marker([cLat, cLng], { icon: companyIcon }).addTo(map);
      compMarker.bindPopup(`
        <div style="font-family:sans-serif;font-size:12px;line-height:1.4;">
          <b style="color:#004D40;font-size:13px;display:block;">🏢 ${companyName}</b>
          <span style="color:#64748b;font-size:11px;display:block;margin-top:2px;">${companyAddress}</span>
          <span style="color:#00897B;font-weight:bold;font-size:11px;display:block;margin-top:4px;">Radius Presensi: ${radiusMeters} Meter</span>
        </div>
      `);
      companyMarkerRef.current = compMarker;

      // Lingkaran Radius Geofence
      const circle = L.circle([cLat, cLng], {
        radius: radiusMeters,
        color: isOutOfRadius ? '#e11d48' : '#00897b',
        fillColor: isOutOfRadius ? '#f43f5e' : '#10b981',
        fillOpacity: 0.18,
        weight: 2,
        dashArray: isOutOfRadius ? '6, 6' : undefined,
      }).addTo(map);
      circleRef.current = circle;

      mapInstanceRef.current = map;
    }

    init();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update koordinat kantor & radius
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;
    const cLat = Number.isFinite(targetLat) && targetLat !== 0 ? targetLat : -7.782914;
    const cLng = Number.isFinite(targetLng) && targetLng !== 0 ? targetLng : 110.37521;

    if (companyMarkerRef.current) {
      companyMarkerRef.current.setLatLng([cLat, cLng]);
      companyMarkerRef.current.setPopupContent(`
        <div style="font-family:sans-serif;font-size:12px;line-height:1.4;">
          <b style="color:#004D40;font-size:13px;display:block;">🏢 ${companyName}</b>
          <span style="color:#64748b;font-size:11px;display:block;margin-top:2px;">${companyAddress}</span>
          <span style="color:#00897B;font-weight:bold;font-size:11px;display:block;margin-top:4px;">Radius Presensi: ${radiusMeters} Meter</span>
        </div>
      `);
    }

    if (circleRef.current) {
      circleRef.current.setLatLng([cLat, cLng]);
      circleRef.current.setRadius(radiusMeters);
      circleRef.current.setStyle({
        color: isOutOfRadius ? '#e11d48' : '#00897b',
        fillColor: isOutOfRadius ? '#f43f5e' : '#10b981',
        dashArray: isOutOfRadius ? '6, 6' : undefined,
      });
    }
  }, [targetLat, targetLng, radiusMeters, isOutOfRadius, companyName, companyAddress]);

  // Update posisi siswa di peta
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    (async () => {
      const L = (await import('leaflet')).default;

      if (userCoords && Number.isFinite(userCoords.lat) && Number.isFinite(userCoords.lng)) {
        const uLat = userCoords.lat;
        const uLng = userCoords.lng;
        const distLabel = distanceMeters !== null
          ? (distanceMeters >= 1000 ? `${(distanceMeters / 1000).toFixed(1)} km` : `${Math.round(distanceMeters)}m`)
          : '';

        const userPinIcon = L.divIcon({
          className: 'custom-user-gps-pin',
          html: `
            <div style="position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;transform:translate(-14px,-14px);">
              <span style="position:absolute;width:34px;height:34px;border-radius:50%;background:${isOutOfRadius ? 'rgba(225,29,72,0.35)' : 'rgba(14,165,233,0.35)'};box-shadow:0 0 10px rgba(0,0,0,0.2);"></span>
              <span style="position:relative;width:18px;height:18px;border-radius:50%;background:${isOutOfRadius ? '#e11d48' : '#0284c7'};border:3px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></span>
            </div>
          `,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });

        if (userMarkerRef.current) {
          userMarkerRef.current.setLatLng([uLat, uLng]);
          userMarkerRef.current.setIcon(userPinIcon);
          userMarkerRef.current.setPopupContent(`
            <div style="font-family:sans-serif;font-size:12px;">
              <b style="color:#0284c7;display:block;">📍 Posisi Anda Saat Ini</b>
              <span style="font-size:11px;color:#475569;">Jarak ke kantor: <b>${distLabel}</b></span>
            </div>
          `);
        } else {
          const uMarker = L.marker([uLat, uLng], { icon: userPinIcon }).addTo(map);
          uMarker.bindPopup(`
            <div style="font-family:sans-serif;font-size:12px;">
              <b style="color:#0284c7;display:block;">📍 Posisi Anda Saat Ini</b>
              <span style="font-size:11px;color:#475569;">Jarak ke kantor: <b>${distLabel}</b></span>
            </div>
          `);
          userMarkerRef.current = uMarker;
        }

        // Garis penghubung rute jika di luar radius
        if (isOutOfRadius) {
          const cLat = Number.isFinite(targetLat) ? targetLat : -7.782914;
          const cLng = Number.isFinite(targetLng) ? targetLng : 110.37521;
          const latlngs: [number, number][] = [
            [uLat, uLng],
            [cLat, cLng],
          ];

          if (polylineRef.current) {
            polylineRef.current.setLatLngs(latlngs);
          } else {
            const poly = L.polyline(latlngs, {
              color: '#f43f5e',
              weight: 2,
              dashArray: '5, 8',
              opacity: 0.8,
            }).addTo(map);
            polylineRef.current = poly;
          }
        } else if (polylineRef.current) {
          polylineRef.current.remove();
          polylineRef.current = null;
        }

        // Sesuaikan zoom agar kantor dan posisi siswa keduanya terlihat
        const cLat = Number.isFinite(targetLat) ? targetLat : -7.782914;
        const cLng = Number.isFinite(targetLng) ? targetLng : 110.37521;
        const bounds = L.latLngBounds(L.latLng(cLat, cLng), L.latLng(uLat, uLng));
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 17 });
      }
    })();
  }, [userCoords, isOutOfRadius, distanceMeters, targetLat, targetLng]);

  const centerToOffice = () => {
    if (!mapInstanceRef.current) return;
    const cLat = Number.isFinite(targetLat) ? targetLat : -7.782914;
    const cLng = Number.isFinite(targetLng) ? targetLng : 110.37521;
    mapInstanceRef.current.setView([cLat, cLng], 17, { animate: true });
    if (companyMarkerRef.current) {
      companyMarkerRef.current.openPopup();
    }
  };

  const centerToUser = () => {
    if (!mapInstanceRef.current || !userCoords) return;
    mapInstanceRef.current.setView([userCoords.lat, userCoords.lng], 17, { animate: true });
    if (userMarkerRef.current) {
      userMarkerRef.current.openPopup();
    }
  };

  const distText = distanceMeters !== null
    ? (distanceMeters >= 1000 ? `${(distanceMeters / 1000).toFixed(1)} km` : `${Math.round(distanceMeters)}m`)
    : '---';

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-xs relative overflow-hidden">
      {/* Header Info */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-teal-700" /> Peta Lokasi Presensi (GPS)
        </span>
        {gpsLoading ? (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-600" /> Mendeteksi GPS...
          </span>
        ) : isOutOfRadius ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" /> Di Luar Radius
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-600" /> Radius Valid
          </span>
        )}
      </div>

      {/* Real Interactive Leaflet Map Container */}
      <div className="relative w-full h-56 sm:h-64 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-inner">
        <div ref={mapContainerRef} className="w-full h-full z-0" />

        {/* Floating Controls Overlay */}
        <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1.5 pointer-events-auto">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 text-[11px] font-bold text-slate-800 shadow-md backdrop-blur-xs border border-slate-200/80">
            <span
              className={`w-2 h-2 rounded-full ${
                gpsLoading
                  ? 'bg-amber-400 animate-ping'
                  : isOutOfRadius
                  ? 'bg-rose-500'
                  : 'bg-emerald-500'
              }`}
            ></span>
            <span>
              {gpsLoading ? 'Mencari sinyal...' : `${distText} ke kantor`}
            </span>
          </div>
        </div>

        {/* Floating Quick Action Buttons (Pusatkan & Refresh) */}
        <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5 pointer-events-auto">
          {userCoords && (
            <button
              type="button"
              onClick={centerToUser}
              className="p-1.5 sm:px-2.5 sm:py-1 rounded-full bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 shadow-md border border-slate-200 transition cursor-pointer flex items-center gap-1 active:scale-95"
              title="Pusatkan peta ke posisi GPS Anda saat ini"
            >
              <Navigation className="w-3.5 h-3.5 text-sky-600" />
              <span className="hidden sm:inline">Saya</span>
            </button>
          )}

          <button
            type="button"
            onClick={centerToOffice}
            className="p-1.5 sm:px-2.5 sm:py-1 rounded-full bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 shadow-md border border-slate-200 transition cursor-pointer flex items-center gap-1 active:scale-95"
            title="Pusatkan peta ke kantor DUDI"
          >
            <Building2 className="w-3.5 h-3.5 text-teal-700" />
            <span className="hidden sm:inline">Kantor</span>
          </button>

          <button
            type="button"
            onClick={onRefreshGps}
            disabled={gpsLoading}
            className="p-1.5 sm:px-2.5 sm:py-1 rounded-full bg-[#00695C] hover:bg-[#004D40] text-white text-[11px] font-semibold shadow-md transition cursor-pointer flex items-center gap-1 active:scale-95 disabled:opacity-50"
            title="Segarkan sinyal GPS"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${gpsLoading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>

        {/* Legend in corner */}
        <div className="absolute bottom-2 left-2 z-10 pointer-events-none hidden sm:flex items-center gap-2 px-2 py-1 rounded-lg bg-white/90 backdrop-blur-xs text-[10px] text-slate-600 border border-slate-200 shadow-2xs">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00897B] inline-block"></span> Kantor
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500 inline-block"></span> Anda
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full border border-teal-500 bg-teal-500/20 inline-block"></span> Batas ({radiusMeters}m)
          </span>
        </div>
      </div>

      {/* Info Details Under Map */}
      <div className="mt-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-black text-slate-900 leading-tight">
              {companyName || 'Area Kantor Mitra DUDI'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 leading-snug">
              {companyAddress || 'Lokasi kantor fisik mitra industri'}
            </p>
          </div>
          <span
            className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${
              isOutOfRadius
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : 'bg-[#E6F4EA] text-[#00695C] border-emerald-200'
            }`}
          >
            {isOutOfRadius ? (
              <>
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600" /> Di Luar ({distText})
              </>
            ) : (
              <>
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Valid ({distText})
              </>
            )}
          </span>
        </div>

        <div className="flex items-center gap-2 mt-2 text-xs text-slate-400">
          <span>Batas jangkauan presensi: <b>{radiusMeters} meter</b></span>
          <span>•</span>
          <span>Toleransi sinyal GPS aktif</span>
        </div>

        {isOutOfRadius && (
          <div className="mt-2.5 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2 animate-in fade-in duration-200">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">
                Anda berada di luar jangkauan ({distText} dari titik kantor).
              </p>
              <p className="text-[11px] text-rose-700 mt-0.5">
                Tombol Absen Masuk & Pulang terkunci otomatis. Silakan mendekat ke area kantor DUDI untuk membuka kunci presensi.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
