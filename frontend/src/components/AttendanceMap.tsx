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
  Compass,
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
  const leafletRef = useRef<any>(null);
  const companyMarkerRef = useRef<any>(null);
  const circleRef = useRef<any>(null);
  const userMarkerRef = useRef<any>(null);
  const polylineRef = useRef<any>(null);
  const distanceMarkerRef = useRef<any>(null);

  // Inisialisasi Peta Leaflet
  useEffect(() => {
    let isMounted = true;

    async function init() {
      if (!mapContainerRef.current || mapInstanceRef.current) return;

      const L = (await import('leaflet')).default;
      if (!isMounted || !mapContainerRef.current) return;
      leafletRef.current = L;

      const cLat = Number.isFinite(targetLat) && targetLat !== 0 ? targetLat : -7.782914;
      const cLng = Number.isFinite(targetLng) && targetLng !== 0 ? targetLng : 110.37521;

      const map = L.map(mapContainerRef.current, {
        center: [cLat, cLng],
        zoom: 17,
        zoomControl: false,
      });

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      // Icon Kantor DUDI / Titik Presensi
      const companyIcon = L.divIcon({
        className: 'custom-company-pin',
        html: `
          <div style="position:relative;display:flex;flex-direction:column;align-items:center;transform:translate(-50%, -100%);">
            <div style="background:#00695C;color:#ffffff;font-size:10px;font-weight:800;padding:2px 8px;border-radius:999px;box-shadow:0 3px 8px rgba(0,0,0,0.3);white-space:nowrap;margin-bottom:3px;border:1.5px solid #ffffff;display:flex;align-items:center;gap:3px;">
              <span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:#34d399;"></span>
              <span>Area Presensi DUDI</span>
            </div>
            <div style="width:36px;height:36px;background:linear-gradient(135deg, #059669, #004D40);border:3px solid #ffffff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 4px 14px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(45deg);"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect><path d="M9 22v-4h6v4"></path><path d="M8 6h.01"></path><path d="M16 6h.01"></path><path d="M8 10h.01"></path><path d="M16 10h.01"></path><path d="M8 14h.01"></path><path d="M16 14h.01"></path></svg>
            </div>
          </div>
        `,
        iconSize: [120, 50],
        iconAnchor: [60, 50],
      });

      const compMarker = L.marker([cLat, cLng], { icon: companyIcon }).addTo(map);
      compMarker.bindPopup(`
        <div style="font-family:sans-serif;font-size:12px;line-height:1.4;">
          <b style="color:#004D40;font-size:13px;display:block;">${companyName}</b>
          <span style="color:#64748b;font-size:11px;display:block;margin-top:2px;">${companyAddress}</span>
          <span style="color:#00897B;font-weight:bold;font-size:11px;display:block;margin-top:4px;">Radius Presensi: ${radiusMeters} Meter</span>
        </div>
      `);
      companyMarkerRef.current = compMarker;

      // Lingkaran Radius Geofence (SELALU HIJAU AKTIF AGAR SISWA TAHU LOKASI TUJUAN PRESENSI)
      const circle = L.circle([cLat, cLng], {
        radius: radiusMeters,
        color: '#059669', // Emerald green border
        fillColor: '#10b981', // Emerald green fill
        fillOpacity: 0.22,
        weight: 3,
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

  // Update koordinat kantor & radius (tetap hijau dan update jika props berubah)
  useEffect(() => {
    if (!mapInstanceRef.current) return;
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
        color: '#059669',
        fillColor: '#10b981',
        fillOpacity: 0.22,
        weight: 3,
      });
    }
  }, [targetLat, targetLng, radiusMeters, companyName, companyAddress]);

  // Update posisi siswa & garis panduan arah ke lingkaran presensi
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    (async () => {
      const L = leafletRef.current || (await import('leaflet')).default;
      leafletRef.current = L;

      if (userCoords && Number.isFinite(userCoords.lat) && Number.isFinite(userCoords.lng)) {
        const uLat = userCoords.lat;
        const uLng = userCoords.lng;
        const distLabel = distanceMeters !== null
          ? (distanceMeters >= 1000 ? `${(distanceMeters / 1000).toFixed(1)} km` : `${Math.round(distanceMeters)}m`)
          : '';

        // Pin Siswa yang sangat jelas dengan label "Posisi Anda"
        const userPinIcon = L.divIcon({
          className: 'custom-user-gps-pin',
          html: `
            <div style="position:relative;display:flex;flex-direction:column;align-items:center;transform:translate(-50%, -100%);">
              <div style="background:#0284c7;color:#ffffff;font-size:10px;font-weight:800;padding:2px 8px;border-radius:999px;box-shadow:0 3px 8px rgba(0,0,0,0.3);white-space:nowrap;margin-bottom:3px;border:1.5px solid #ffffff;display:flex;align-items:center;gap:3px;">
                <span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:#38bdf8;"></span>
                <span>Posisi Anda</span>
              </div>
              <div style="width:34px;height:34px;background:linear-gradient(135deg, #0284c7, #0369a1);border:3px solid #ffffff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 4px 14px rgba(2,132,199,0.45);display:flex;align-items:center;justify-content:center;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(45deg);"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg>
              </div>
            </div>
          `,
          iconSize: [100, 48],
          iconAnchor: [50, 48],
        });

        if (userMarkerRef.current) {
          userMarkerRef.current.setLatLng([uLat, uLng]);
          userMarkerRef.current.setIcon(userPinIcon);
          userMarkerRef.current.setPopupContent(`
            <div style="font-family:sans-serif;font-size:12px;">
              <b style="color:#0284c7;display:block;">Posisi Anda Saat Ini</b>
              <span style="font-size:11px;color:#475569;">Jarak ke kantor: <b>${distLabel}</b></span>
            </div>
          `);
        } else {
          const uMarker = L.marker([uLat, uLng], { icon: userPinIcon }).addTo(map);
          uMarker.bindPopup(`
            <div style="font-family:sans-serif;font-size:12px;">
              <b style="color:#0284c7;display:block;">Posisi Anda Saat Ini</b>
              <span style="font-size:11px;color:#475569;">Jarak ke kantor: <b>${distLabel}</b></span>
            </div>
          `);
          userMarkerRef.current = uMarker;
        }

        // Garis panduan arah dari posisi siswa ke titik lingkaran presensi
        const cLat = Number.isFinite(targetLat) && targetLat !== 0 ? targetLat : -7.782914;
        const cLng = Number.isFinite(targetLng) && targetLng !== 0 ? targetLng : 110.37521;
        const latlngs: [number, number][] = [
          [uLat, uLng],
          [cLat, cLng],
        ];

        if (polylineRef.current) {
          polylineRef.current.setLatLngs(latlngs);
        } else {
          const poly = L.polyline(latlngs, {
            color: '#00897B',
            weight: 3,
            dashArray: '6, 8',
            opacity: 0.85,
          }).addTo(map);
          polylineRef.current = poly;
        }

        // Midpoint badge penunjuk jarak & arah
        const midLat = (uLat + cLat) / 2;
        const midLng = (uLng + cLng) / 2;
        const midIcon = L.divIcon({
          className: 'custom-dist-midpoint',
          html: `
            <div style="background:#ffffff;border:1.5px solid #00897B;color:#004D40;font-size:10px;font-weight:800;padding:2px 8px;border-radius:999px;box-shadow:0 3px 8px rgba(0,0,0,0.18);white-space:nowrap;display:flex;align-items:center;gap:4px;transform:translate(-50%, -50%);">
              <span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:#00897B;"></span>
              <span>Arah Presensi: <b>${distLabel || `${Math.round(distanceMeters || 0)}m`}</b></span>
            </div>
          `,
          iconSize: [140, 24],
          iconAnchor: [70, 12],
        });

        if (distanceMarkerRef.current) {
          distanceMarkerRef.current.setLatLng([midLat, midLng]);
          distanceMarkerRef.current.setIcon(midIcon);
        } else {
          const distMarker = L.marker([midLat, midLng], {
            icon: midIcon,
            interactive: false,
          }).addTo(map);
          distanceMarkerRef.current = distMarker;
        }

        // Sesuaikan zoom agar lingkaran kantor dan posisi siswa keduanya selalu terlihat
        const bounds = L.latLngBounds(L.latLng(cLat, cLng), L.latLng(uLat, uLng));
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 17 });
      }
    })();
  }, [userCoords, distanceMeters, targetLat, targetLng]);

  const fitBoth = () => {
    if (!mapInstanceRef.current || !leafletRef.current) return;
    const L = leafletRef.current;
    const cLat = Number.isFinite(targetLat) && targetLat !== 0 ? targetLat : -7.782914;
    const cLng = Number.isFinite(targetLng) && targetLng !== 0 ? targetLng : 110.37521;
    if (userCoords && Number.isFinite(userCoords.lat) && Number.isFinite(userCoords.lng)) {
      const bounds = L.latLngBounds(L.latLng(cLat, cLng), L.latLng(userCoords.lat, userCoords.lng));
      mapInstanceRef.current.fitBounds(bounds, { padding: [55, 55], maxZoom: 17 });
    } else {
      mapInstanceRef.current.setView([cLat, cLng], 17, { animate: true });
    }
  };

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
          <MapPin className="w-3.5 h-3.5 text-teal-700" /> Peta Lokasi & Panduan Presensi (GPS)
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
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Dalam Lingkaran Presensi
          </span>
        )}
      </div>

      {/* Real Interactive Leaflet Map Container */}
      <div className="relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-inner">
        <div ref={mapContainerRef} className="w-full h-full z-0" />

        {/* Floating Distance Badge Top Left */}
        <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1.5 pointer-events-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 text-[11px] font-bold text-slate-800 shadow-md backdrop-blur-xs border border-slate-200/80">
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
              {gpsLoading ? 'Mencari sinyal...' : `${distText} ke lingkaran presensi`}
            </span>
          </div>
        </div>

        {/* Floating Quick Action Buttons (Pusatkan, Rute, & Refresh) */}
        <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5 pointer-events-auto">
          {userCoords && (
            <button
              type="button"
              onClick={fitBoth}
              className="p-1.5 sm:px-2.5 sm:py-1 rounded-full bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 shadow-md border border-slate-200 transition cursor-pointer flex items-center gap-1 active:scale-95"
              title="Tampilkan posisi Anda dan titik absen sekaligus (Rute)"
            >
              <Compass className="w-3.5 h-3.5 text-teal-700" />
              <span className="hidden sm:inline">Rute</span>
            </button>
          )}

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
        <div className="absolute bottom-2 left-2 z-10 pointer-events-none hidden sm:flex items-center gap-2.5 px-2.5 py-1 rounded-xl bg-white/95 backdrop-blur-xs text-[10px] text-slate-700 border border-slate-200 shadow-sm font-semibold">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00897B] inline-block"></span> Kantor DUDI
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500 inline-block"></span> Posisi Anda
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full border-2 border-emerald-600 bg-emerald-500/25 inline-block"></span> Area Presensi ({radiusMeters}m)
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
                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
            }`}
          >
            {isOutOfRadius ? (
              <>
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600" /> Di Luar ({distText})
              </>
            ) : (
              <>
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Dalam Area ({distText})
              </>
            )}
          </span>
        </div>

        {/* Petunjuk Arah yang Jelas untuk Siswa */}
        <div className="mt-2.5 p-3 rounded-2xl bg-teal-50/70 border border-teal-200/80 text-teal-950 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
            <span className="font-semibold text-slate-700">
              Titik Presensi: <span className="font-bold text-teal-900">Lingkaran Hijau di Peta</span> (Radius {radiusMeters} meter)
            </span>
          </div>
          <span className="text-[11px] font-bold text-teal-700 bg-white px-2 py-0.5 rounded-md border border-teal-200 shrink-0 self-start sm:self-auto">
            {isOutOfRadius ? 'Ikuti garis panduan menuju area presensi' : 'Anda berada di dalam radius presensi'}
          </span>
        </div>

        {isOutOfRadius && (
          <div className="mt-2 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2 animate-in fade-in duration-200">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">
                Anda berjarak {distText} dari titik presensi.
              </p>
              <p className="text-[11px] text-rose-700 mt-0.5">
                Silakan mendekat dan masuk ke dalam <span className="font-bold underline">lingkaran hijau</span> untuk membuka kunci tombol Absen Masuk & Pulang.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
