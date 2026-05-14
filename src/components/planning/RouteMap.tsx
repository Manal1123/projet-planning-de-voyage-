// src/components/planning/RouteMap.tsx
import React, { useEffect, useRef, useState } from 'react';
import { useSettings } from '@/context/SettingsContext';
import type { Planning, Activite } from '@/types';

interface RouteMapProps {
  plannings: Planning[];
  destination: string;
  selectedDay: number | null;
}

const DAY_COLORS = [
  '#6366f1', '#10b981', '#f59e0b', '#ef4444',
  '#8b5cf6', '#06b6d4', '#f97316', '#ec4899',
];

const typeColors: Record<string, string> = {
  sightseeing: '#7c3aed',
  culture: '#2563eb',
  food: '#d97706',
  restaurant: '#d97706',
  gastronomie: '#d97706',
  entertainment: '#dc2626',
  nature: '#16a34a',
  sport: '#0891b2',
  shopping: '#db2777',
  transport: '#6b7280',
  default: '#6366f1',
};

const getTypeColor = (type: string) =>
  typeColors[type?.toLowerCase()] ?? typeColors.default;

const getDayColor = (dayIdx: number) => DAY_COLORS[dayIdx % DAY_COLORS.length];

const buildPinSVG = (bgColor: string, label: string | number) => `
<svg xmlns="http://www.w3.org/2000/svg" width="38" height="48" viewBox="0 0 38 48">
  <defs>
    <filter id="sh" x="-40%" y="-20%" width="180%" height="160%">
      <feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#00000040"/>
    </filter>
  </defs>
  <path d="M19 0C8.507 0 0 8.507 0 19c0 12.426 19 29 19 29S38 31.426 38 19C38 8.507 29.493 0 19 0z"
    fill="${bgColor}" filter="url(#sh)"/>
  <circle cx="19" cy="19" r="12" fill="white" opacity="0.95"/>
  <text x="19" y="24" text-anchor="middle"
    font-size="${String(label).length > 3 ? '8' : String(label).length > 2 ? '9' : '11'}"
    font-weight="700" fill="${bgColor}" font-family="system-ui,sans-serif">${label}</text>
</svg>`;

const geocodeCache = new Map<string, [number, number] | null>();

const geocodePlace = async (
  place: string,
  destination: string
): Promise<[number, number] | null> => {
  const key = `${place}__${destination}`;
  if (geocodeCache.has(key)) return geocodeCache.get(key)!;
  try {
    const query = `${place}, ${destination}`;
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`;
    const res = await fetch(url, { headers: { 'Accept-Language': 'fr' } });
    const data = await res.json();
    const result: [number, number] | null = data?.[0]
      ? [parseFloat(data[0].lat), parseFloat(data[0].lon)]
      : null;
    geocodeCache.set(key, result);
    return result;
  } catch {
    return null;
  }
};

interface RichActivity extends Activite {
  dayIdx: number;
  actIdx: number;
  dayColor: string;
  globalIdx: number;
}

export const RouteMap: React.FC<RouteMapProps> = ({
  plannings,
  destination,
  selectedDay,
}) => {
  const { t } = useSettings();
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const layersRef = useRef<any[]>([]);
  const legendControlRef = useRef<any>(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [selectedActivity, setSelectedActivity] = useState<RichActivity | null>(null);
  const [leafletLoaded, setLeafletLoaded] = useState(false);

  useEffect(() => {
    if ((window as any).L) { setLeafletLoaded(true); return; }
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => setLeafletLoaded(true);
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (!leafletLoaded || !mapRef.current || mapInstanceRef.current) return;
    const L = (window as any).L;
    const map = L.map(mapRef.current, { zoomControl: false }).setView([31.6295, -7.9811], 6);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: 'Leaflet | © OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);
    L.control.zoom({ position: 'topright' }).addTo(map);
    mapInstanceRef.current = map;
  }, [leafletLoaded]);

  useEffect(() => {
    if (!mapInstanceRef.current || !leafletLoaded) return;
    const L = (window as any).L;
    const map = mapInstanceRef.current;

    layersRef.current.forEach(l => { try { map.removeLayer(l); } catch {} });
    layersRef.current = [];
    if (legendControlRef.current) {
      try { legendControlRef.current.remove(); } catch {}
      legendControlRef.current = null;
    }

    const filtered = selectedDay === null
      ? plannings
      : plannings.filter((_, i) => i === selectedDay);

    let globalCounter = 0;
    const allActs: RichActivity[] = [];
    filtered.forEach((p, di) => {
      const realIdx = selectedDay !== null ? selectedDay : di;
      (p.activites || []).forEach((a, ai) => {
        allActs.push({
          ...a,
          dayIdx: realIdx,
          actIdx: ai,
          dayColor: getDayColor(realIdx),
          globalIdx: globalCounter++,
        });
      });
    });

    if (allActs.length === 0) { setLoading(false); return; }

    setLoading(true);
    setProgress(0);

    const coordsMap = new Map<number, [number, number]>();
    let done = 0;

    const render = () => {
      const byDay = new Map<number, { act: RichActivity; coord: [number, number] }[]>();
      allActs.forEach(act => {
        const coord = coordsMap.get(act.globalIdx);
        if (!coord) return;
        const arr = byDay.get(act.dayIdx) || [];
        arr.push({ act, coord });
        byDay.set(act.dayIdx, arr);
      });

      const allCoords: [number, number][] = [];

      byDay.forEach((items, dayIdx) => {
        const color = getDayColor(dayIdx);
        const lineCoords = items.map(i => i.coord);
        allCoords.push(...lineCoords);

        if (lineCoords.length > 1) {
          const shadow = L.polyline(lineCoords, { color: '#fff', weight: 6, opacity: 0.5 }).addTo(map);
          layersRef.current.push(shadow);

          const poly = L.polyline(lineCoords, {
            color,
            weight: 3.5,
            opacity: 0.9,
            dashArray: '9 5',
            lineJoin: 'round',
          }).addTo(map);
          layersRef.current.push(poly);

          lineCoords.slice(0, -1).forEach((start, si) => {
            const end = lineCoords[si + 1];
            const lat = (start[0] + end[0]) / 2;
            const lng = (start[1] + end[1]) / 2;
            const angle = (Math.atan2(end[1] - start[1], end[0] - start[0]) * 180) / Math.PI;
            const arrowIcon = L.divIcon({
              html: `<div style="transform:rotate(${angle}deg);font-size:13px;color:${color};text-shadow:0 0 3px #fff,0 0 3px #fff;line-height:1">➤</div>`,
              className: '',
              iconSize: [16, 16],
              iconAnchor: [8, 8],
            });
            const arr = L.marker([lat, lng], { icon: arrowIcon, interactive: false }).addTo(map);
            layersRef.current.push(arr);
          });
        }

        items.forEach(({ act, coord }) => {
          const label = selectedDay === null
            ? `${act.dayIdx + 1}.${act.actIdx + 1}`
            : `${act.actIdx + 1}`;

          const icon = L.divIcon({
            html: buildPinSVG(color, label),
            className: '',
            iconSize: [38, 48],
            iconAnchor: [19, 48],
            popupAnchor: [0, -50],
          });

          const marker = L.marker(coord, { icon })
            .addTo(map)
            .on('click', () =>
              setSelectedActivity(prev =>
                prev?.globalIdx === act.globalIdx ? null : act
              )
            );
          layersRef.current.push(marker);
        });
      });

      if (allCoords.length > 0) {
        map.fitBounds(allCoords, { padding: [50, 50], maxZoom: 14 });
      }

      if (selectedDay === null && byDay.size > 1) {
        const legend = L.control({ position: 'bottomleft' });
        legend.onAdd = () => {
          const div = L.DomUtil.create('div');
          div.style.cssText = 'background:white;border-radius:12px;padding:10px 14px;box-shadow:0 2px 10px #0002;font-family:system-ui,sans-serif;font-size:12px;';
          let html = `<div style="font-weight:700;color:#1f2937;margin-bottom:7px;font-size:11px;text-transform:uppercase;letter-spacing:.05em">${t('routeMapDays')}</div>`;
          byDay.forEach((items, dayIdx) => {
            const c = getDayColor(dayIdx);
            html += `<div style="display:flex;align-items:center;gap:7px;margin-bottom:4px">
              <span style="display:inline-block;width:26px;height:4px;background:${c};border-radius:2px;"></span>
              <span style="color:#374151">${t('routeMapDay')} ${dayIdx + 1}</span>
              <span style="color:#9ca3af;font-size:10px">(${items.length})</span>
            </div>`;
          });
          div.innerHTML = html;
          return div;
        };
        legend.addTo(map);
        legendControlRef.current = legend;
      }

      setLoading(false);
    };

    allActs.forEach(act => {
      geocodePlace(act.lieu || act.nom, destination).then(coord => {
        if (coord) coordsMap.set(act.globalIdx, coord);
        done++;
        setProgress(Math.round((done / allActs.length) * 100));
        if (done === allActs.length) render();
      });
    });
  }, [plannings, destination, selectedDay, leafletLoaded, t]);

  const sidebarPlannings = selectedDay === null
    ? plannings
    : plannings.filter((_, i) => i === selectedDay);

  const badgeStyle = (type: string) => ({
    backgroundColor: getTypeColor(type) + '22',
    color: getTypeColor(type),
    border: `1px solid ${getTypeColor(type)}44`,
  });

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-[620px]">

      <div className="w-full lg:w-72 flex-shrink-0 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800 text-sm">
            {selectedDay === null
              ? `${t('routeMapItinerary')} · ${plannings.length} ${t('routeMapDays')}`
              : `${t('routeMapDay')} ${selectedDay + 1} · ${plannings[selectedDay]?.activites?.length ?? 0} ${t('routeMapActivities')}`}
          </h3>
        </div>

        <div className="overflow-y-auto flex-1 p-2 space-y-1">
          {sidebarPlannings.map((p, di) => {
            const realIdx = selectedDay !== null ? selectedDay : di;
            const color = getDayColor(realIdx);
            return (
              <div key={p.idPlanning}>
                {selectedDay === null && (
                  <div
                    className="flex items-center gap-2 px-2 py-1.5 mt-2"
                    style={{ borderLeft: `3px solid ${color}` }}
                  >
                    <span
                      className="text-xs font-bold px-2 py-0.5 rounded-full text-stone-800"
                      style={{ backgroundColor: color }}
                    >
                      {t('routeMapDay')} {realIdx + 1}
                    </span>
                    <span className="text-xs text-gray-400">
                      {new Date(p.date).toLocaleDateString('fr-FR', {
                        weekday: 'short', day: 'numeric', month: 'short',
                      })}
                    </span>
                  </div>
                )}

                {(p.activites || []).map((a, ai) => {
                  const isSelected = selectedActivity?.idActivite === a.idActivite;
                  const label = selectedDay === null
                    ? `${realIdx + 1}.${ai + 1}`
                    : `${ai + 1}`;

                  return (
                    <div
                      key={`${a.idActivite}-${di}-${ai}`}
                      onClick={() =>
                        setSelectedActivity(
                          isSelected ? null : {
                            ...a, dayIdx: realIdx, actIdx: ai,
                            dayColor: color, globalIdx: 0,
                          }
                        )
                      }
                      className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-all ${
                        isSelected ? 'bg-indigo-50 ring-1 ring-indigo-200' : 'hover:bg-gray-50'
                      }`}
                    >
                      <div
                        className="flex-shrink-0 h-7 w-7 rounded-full flex items-center justify-center text-stone-800 text-xs font-bold shadow"
                        style={{ backgroundColor: color }}
                      >
                        {label}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">{a.nom}</p>
                        <div className="flex items-center gap-1 mt-0.5">
                          <span className="text-xs text-gray-400">⏰ {a.heure}</span>
                          <span
                            className="ml-1 text-xs px-1.5 py-0.5 rounded-full font-medium"
                            style={badgeStyle(a.type)}
                          >
                            {a.type}
                          </span>
                        </div>
                      </div>
                      <svg className="h-4 w-4 text-gray-300 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex-1 relative rounded-2xl overflow-hidden border border-gray-100 shadow-sm" style={{ isolation: 'isolate' }}>
        <div className="absolute top-3 left-3 z-[1000] bg-white/90 backdrop-blur-sm rounded-xl shadow px-3 py-1.5">
          <p className="text-xs text-gray-400 leading-none">{t('routeMapViewing')}</p>
          <p className="text-sm font-semibold text-gray-800">{destination}</p>
        </div>

        {loading && (
          <div className="absolute inset-0 z-[999] bg-white/75 backdrop-blur-sm flex flex-col items-center justify-center gap-3">
            <div className="h-9 w-9 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" style={{ borderWidth: 3 }} />
            <p className="text-sm text-gray-600 font-medium">{t('routeMapGeocoding')}</p>
            {progress > 0 && (
              <div className="w-44 bg-gray-200 rounded-full h-1.5">
                <div
                  className="bg-indigo-500 h-1.5 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
          </div>
        )}

        <div ref={mapRef} className="w-full h-full" />

        {selectedActivity && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-[1000] bg-white rounded-2xl shadow-xl p-4 w-72 border border-gray-100">
            <div className="flex items-start gap-3">
              <div
                className="flex-shrink-0 h-9 w-9 rounded-full flex items-center justify-center text-stone-800 text-sm font-bold shadow"
                style={{ backgroundColor: selectedActivity.dayColor }}
              >
                {selectedActivity.actIdx + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-800 text-sm">{selectedActivity.nom}</p>
                {selectedActivity.lieu && (
                  <p className="text-xs text-gray-400 truncate mt-0.5">📍 {selectedActivity.lieu}</p>
                )}
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <span
                    className="text-xs px-2 py-0.5 rounded-full font-medium text-stone-800"
                    style={{ backgroundColor: selectedActivity.dayColor }}
                  >
                    {t('routeMapDay')} {selectedActivity.dayIdx + 1}
                  </span>
                  <span className="text-xs text-gray-500">⏰ {selectedActivity.heure}</span>
                  <span
                    className="text-xs px-1.5 py-0.5 rounded-full font-medium"
                    style={badgeStyle(selectedActivity.type)}
                  >
                    {selectedActivity.type}
                  </span>
                </div>
                {selectedActivity.prix > 0 && (
                  <p className="text-xs font-semibold text-indigo-600 mt-1.5">
                    💰 {selectedActivity.prix} MAD
                  </p>
                )}
              </div>
              <button
                onClick={() => setSelectedActivity(null)}
                className="text-gray-300 hover:text-gray-500 text-xl leading-none mt-0.5"
              >×</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};