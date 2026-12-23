import MapGL from 'react-map-gl/mapbox';
import 'mapbox-gl/dist/mapbox-gl.css';

export const MapBackdrop = () => (
  <div aria-hidden="true" className="absolute inset-0 opacity-70">
    {process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN && (
      <MapGL
        mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN}
        initialViewState={{ latitude: 50.45, longitude: -104.618, zoom: 11.5 }}
        interactive={false}
        mapStyle="mapbox://styles/hackregina/cllwzo7vm01bq01qib26b5i0r"
        onLoad={({ target }) => {
          for (const layer of target.getStyle()?.layers ?? []) {
            if (layer.type === 'symbol') target.setLayoutProperty(layer.id, 'visibility', 'none');
          }
        }}
      />
    )}
  </div>
);
