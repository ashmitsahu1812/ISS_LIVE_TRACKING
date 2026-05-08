import React from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { ISSPosition } from '../../types/iss';

// Red dot icon matching the screenshot
const issIcon = L.divIcon({
  html: `<div class="iss-dot"></div>`,
  className: '',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

const RecenterMap: React.FC<{ position: [number, number] }> = ({ position }) => {
  const map = useMap();
  React.useEffect(() => {
    map.setView(position, map.getZoom(), { animate: true });
  }, [position, map]);
  return null;
};

interface ISSMapProps {
  currentPosition: ISSPosition | null;
  trajectory: ISSPosition[];
}

export const ISSMap: React.FC<ISSMapProps> = ({ currentPosition, trajectory }) => {
  if (!currentPosition) {
    return (
      <div
        className="skeleton"
        style={{ height: 320, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading map...</span>
      </div>
    );
  }

  const position: [number, number] = [currentPosition.latitude, currentPosition.longitude];
  const path = trajectory.slice(-15).map(p => [p.latitude, p.longitude] as [number, number]);

  return (
    <div style={{ height: 320, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)' }}>
      <MapContainer
        center={position}
        zoom={3}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%' }}
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {path.length > 1 && (
          <Polyline
            positions={path}
            color="#e05c5c"
            weight={2}
            opacity={0.7}
          />
        )}
        <Marker position={position} icon={issIcon}>
          <Tooltip direction="top" offset={[0, -10]}>
            <div style={{ fontSize: 12 }}>
              <strong>ISS</strong><br />
              {currentPosition.latitude.toFixed(4)}, {currentPosition.longitude.toFixed(4)}<br />
              {currentPosition.locationName}
            </div>
          </Tooltip>
        </Marker>
        <RecenterMap position={position} />
      </MapContainer>
    </div>
  );
};
