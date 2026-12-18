import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LocateFixed, Minus, Plus } from 'lucide-react';
import { CompetitorClinicPin, DistrictPropertyListing, LocationDistrict } from '../types';

export type InspectTarget =
  | { kind: 'clinic'; data: CompetitorClinicPin }
  | { kind: 'property'; data: DistrictPropertyListing }
  | null;

interface DistrictLeafletMapProps {
  district: LocationDistrict;
  radiusMeters: 300 | 500 | 1000;
  isUnlocked: boolean;
  showClinicsLayer: boolean;
  showPropertyLayer: boolean;
  showZoneLayer: boolean;
  showHeatLayer: boolean;
  inspectTarget: InspectTarget;
  hoveredTarget?: InspectTarget;
  onSelectTarget: (target: InspectTarget) => void;
  onHoverTarget?: (target: InspectTarget) => void;
}

const PIN_COLORS: Record<CompetitorClinicPin['type'], string> = {
  general: '#111827',
  implant: '#2563EB',
  ortho: '#0F766E',
  pediatric: '#D97706',
};

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const DistrictLeafletMap: React.FC<DistrictLeafletMapProps> = ({
  district,
  radiusMeters,
  isUnlocked,
  showClinicsLayer,
  showPropertyLayer,
  showZoneLayer,
  showHeatLayer,
  inspectTarget,
  hoveredTarget = null,
  onSelectTarget,
  onHoverTarget,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const overlayGroupRef = useRef<L.LayerGroup | null>(null);
  const onSelectRef = useRef(onSelectTarget);
  const onHoverRef = useRef(onHoverTarget);
  onSelectRef.current = onSelectTarget;
  onHoverRef.current = onHoverTarget;

  const targetZoom = radiusMeters === 300 ? 16 : radiusMeters === 500 ? 15 : 14;

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [district.lat, district.lng],
      zoom: targetZoom,
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);

    mapRef.current = map;
    overlayGroupRef.current = group;

    const t = window.setTimeout(() => {
      map.invalidateSize();
      const bounds = L.latLng(district.lat, district.lng).toBounds(radiusMeters * 2.25);
      map.fitBounds(bounds, { padding: [28, 28], animate: false, maxZoom: 17 });
    }, 120);

    return () => {
      window.clearTimeout(t);
      map.remove();
      mapRef.current = null;
      overlayGroupRef.current = null;
    };
  }, []);

  // Re-center and adjust bounds when district or radius changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const bounds = L.latLng(district.lat, district.lng).toBounds(radiusMeters * 2.25);
    map.fitBounds(bounds, { padding: [28, 28], animate: true, maxZoom: 17 });
  }, [district.id, district.lat, district.lng, radiusMeters]);

  // Pan smoothly to inspected pin when clicked from table/list
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !inspectTarget) return;
    const { lat, lng } = inspectTarget.data;
    if (typeof lat === 'number' && typeof lng === 'number') {
      map.panTo([lat, lng], { animate: true });
    }
  }, [inspectTarget]);

  // Rebuild interactive GIS layers (catchment circle, heat ring, landmarks, clinics, properties)
  useEffect(() => {
    const group = overlayGroupRef.current;
    if (!group) return;
    group.clearLayers();

    if (showHeatLayer) {
      L.circle([district.lat, district.lng], {
        radius: radiusMeters * 0.65,
        stroke: false,
        fillColor: '#2563EB',
        fillOpacity: 0.08,
        interactive: false,
      }).addTo(group);
    }

    L.circle([district.lat, district.lng], {
      radius: radiusMeters,
      color: '#2563EB',
      weight: 2,
      dashArray: '6 5',
      fillColor: '#2563EB',
      fillOpacity: 0.04,
      interactive: false,
    }).addTo(group);

    if (showZoneLayer) {
      district.landmarks.forEach((lm) => {
        const bg = lm.kind === 'subway' ? '#111827' : '#334155';
        const icon = L.divIcon({
          className: 'chisik-map-pin',
          iconSize: [0, 0],
          iconAnchor: [0, 0],
          html: `<div style="transform:translate(-50%,-50%);display:inline-flex;align-items:center;gap:4px;padding:2px 6px;border-radius:6px;background:${bg};color:#ffffff;font-size:10px;font-weight:700;white-space:nowrap;box-shadow:0 2px 6px rgba(17,24,39,0.2);border:1px solid rgba(255,255,255,0.22);">
            <span>${escapeHtml(lm.label)}</span>
          </div>`,
        });
        L.marker([lm.lat, lm.lng], { icon, interactive: false, zIndexOffset: 90 }).addTo(group);
      });
    }

    if (showClinicsLayer) {
      district.clinicPins.forEach((pin) => {
        const isPicked = inspectTarget?.kind === 'clinic' && inspectTarget.data.id === pin.id;
        const isHovered = hoveredTarget?.kind === 'clinic' && hoveredTarget.data.id === pin.id;
        const active = isPicked || isHovered;
        const dotColor = PIN_COLORS[pin.type];
        const border = active ? '2px solid #2563EB' : '1px solid #CBD5E1';
        const shadow = active
          ? '0 6px 16px rgba(37,99,235,0.28)'
          : '0 2px 5px rgba(17,24,39,0.14)';
        const scale = isHovered ? 1.1 : isPicked ? 1.05 : 1;
        const chairText = isUnlocked ? ` · ${pin.chairsEstimate}체어` : '';

        const icon = L.divIcon({
          className: 'chisik-map-pin',
          iconSize: [0, 0],
          iconAnchor: [0, 0],
          html: `<div style="transform:translate(-50%,-50%) scale(${scale});display:inline-flex;align-items:center;gap:4px;padding:2.5px 7px;border-radius:7px;background:#ffffff;color:#111827;font-size:10px;font-weight:700;white-space:nowrap;border:${border};box-shadow:${shadow};cursor:pointer;">
            <span style="width:6.5px;height:6.5px;border-radius:9999px;background:${dotColor};flex-shrink:0;"></span>
            <span>${escapeHtml(pin.label)}${escapeHtml(chairText)}</span>
          </div>`,
        });

        const marker = L.marker([pin.lat, pin.lng], {
          icon,
          alt: `${pin.label}${chairText}`,
          zIndexOffset: isHovered ? 920 : isPicked ? 650 : 300,
        }).addTo(group);

        marker.on('click', () => onSelectRef.current({ kind: 'clinic', data: pin }));
        marker.on('mouseover', () => onHoverRef.current?.({ kind: 'clinic', data: pin }));
        marker.on('mouseout', () => onHoverRef.current?.(null));
      });
    }

    if (showPropertyLayer) {
      district.properties.forEach((prop, idx) => {
        const isPicked = inspectTarget?.kind === 'property' && inspectTarget.data.id === prop.id;
        const isHovered = hoveredTarget?.kind === 'property' && hoveredTarget.data.id === prop.id;
        const active = isPicked || isHovered;
        const bg = active ? '#1D4ED8' : '#2563EB';
        const ring = active
          ? '0 0 0 3px rgba(37,99,235,0.28), 0 8px 18px rgba(17,24,39,0.25)'
          : '0 3px 10px rgba(37,99,235,0.26)';
        const scale = isHovered ? 1.1 : isPicked ? 1.05 : 1;
        const priceLabel = isUnlocked
          ? `추천${idx + 1} · ${prop.pyeong}평 / 월 ${prop.rentManwon}만`
          : `추천${idx + 1} · ${prop.pyeong}평`;

        const icon = L.divIcon({
          className: 'chisik-map-pin',
          iconSize: [0, 0],
          iconAnchor: [0, 0],
          html: `<div style="transform:translate(-50%,-100%) scale(${scale});transform-origin:bottom center;display:inline-flex;flex-direction:column;align-items:center;cursor:pointer;">
            <span style="display:inline-flex;align-items:center;gap:4px;padding:3.5px 8px;border-radius:7px;background:${bg};color:#ffffff;font-size:10.5px;font-weight:700;white-space:nowrap;box-shadow:${ring};border:1.5px solid #ffffff;">
              <span>${escapeHtml(priceLabel)}</span>
            </span>
            <span style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:6px solid ${bg};margin-top:-1px;"></span>
          </div>`,
        });

        const marker = L.marker([prop.lat, prop.lng], {
          icon,
          alt: `${prop.buildingName} ${priceLabel}`,
          zIndexOffset: isHovered ? 950 : isPicked ? 800 : 500,
        }).addTo(group);

        marker.on('click', () => onSelectRef.current({ kind: 'property', data: prop }));
        marker.on('mouseover', () => onHoverRef.current?.({ kind: 'property', data: prop }));
        marker.on('mouseout', () => onHoverRef.current?.(null));
      });
    }
  }, [
    district,
    radiusMeters,
    isUnlocked,
    showClinicsLayer,
    showPropertyLayer,
    showZoneLayer,
    showHeatLayer,
    inspectTarget,
    hoveredTarget,
  ]);

  const handleZoomIn = () => mapRef.current?.zoomIn();
  const handleZoomOut = () => mapRef.current?.zoomOut();
  const handleRecenter = () => {
    const bounds = L.latLng(district.lat, district.lng).toBounds(radiusMeters * 2.25);
    mapRef.current?.fitBounds(bounds, { padding: [28, 28], animate: true, maxZoom: 17 });
  };

  return (
    <div className="relative w-full h-[440px] sm:h-[520px] lg:h-[550px] rounded-xl overflow-hidden border border-neutral-200 bg-[#EEF2F6]">
      <div
        ref={containerRef}
        className="w-full h-full chisik-leaflet-tiles"
        aria-label={`${district.name} 실시간 상권 GIS 지도`}
      />

      <div className="absolute bottom-4 right-4 z-[400] flex flex-col bg-white border border-neutral-200 rounded-xl shadow-md overflow-hidden">
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label="지도 확대"
          className="p-2 text-[#111827] hover:bg-[#F4F5F7] border-b border-neutral-200 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label="지도 축소"
          className="p-2 text-[#111827] hover:bg-[#F4F5F7] border-b border-neutral-200 transition-colors cursor-pointer"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleRecenter}
          aria-label="상권 중심으로 이동"
          className="p-2 text-[#2563EB] hover:bg-[#F4F5F7] transition-colors cursor-pointer"
        >
          <LocateFixed className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
