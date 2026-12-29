"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import {
  MapContainer,
  TileLayer,
  FeatureGroup,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet";
import { EditControl } from "react-leaflet-draw";
import { Search, MapPin, X, Loader2 } from "lucide-react";

const DEFAULT_CENTER = [26.8467, 80.9462];

function PolygonSync({ initialPolygon, featureGroupRef }) {
  const map = useMap();

  useEffect(() => {
    const group = featureGroupRef.current;
    if (!group) return;

    group.clearLayers();

    const ring = initialPolygon?.coordinates?.[0];
    if (!Array.isArray(ring) || ring.length < 3) {
      map.setView(DEFAULT_CENTER, 12);
      return;
    }

    const latLngs = ring.map(([lng, lat]) => [lat, lng]);
    const polygonLayer = L.polygon(latLngs, {
      color: "#2563eb",
      weight: 2,
      fillOpacity: 0.25,
    });

    group.addLayer(polygonLayer);

    const bounds = polygonLayer.getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [24, 24], maxZoom: 15 });
    }
  }, [initialPolygon, featureGroupRef, map]);

  return null;
}

function MapViewportController({ targetLocation }) {
  const map = useMap();

  useEffect(() => {
    if (!targetLocation) return;

    if (
      Array.isArray(targetLocation.boundingbox) &&
      targetLocation.boundingbox.length === 4
    ) {
      const [south, north, west, east] = targetLocation.boundingbox.map(Number);
      if ([south, north, west, east].every(Number.isFinite)) {
        map.fitBounds(
          [
            [south, west],
            [north, east],
          ],
          { padding: [24, 24], maxZoom: 15 }
        );
        return;
      }
    }

    map.flyTo([targetLocation.lat, targetLocation.lng], 14, { duration: 0.8 });
  }, [targetLocation, map]);

  return null;
}

function parseCoordinates(input) {
  const match = input
    .trim()
    .match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) return null;

  const lat = Number(match[1]);
  const lng = Number(match[2]);

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return null;
  }

  return { lat, lng };
}

const LeafletMap = ({
  initialPolygon = null,
  onPolygonChange,
  readOnly = false,
  height = "350px",
}) => {
  const featureGroupRef = useRef(null);
  const searchAbortRef = useRef(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);

  useEffect(() => {
    return () => {
      searchAbortRef.current?.abort();
    };
  }, []);

  const searchLocations = async (searchText, { autoSelectFirst = false } = {}) => {
    const trimmed = searchText.trim();
    if (!trimmed) {
      setResults([]);
      setShowDropdown(false);
      setSearchError("");
      return;
    }

    // Direct "lat, lng" coordinate input support
    const directCoords = parseCoordinates(trimmed);
    if (directCoords) {
      const directResult = {
        id: `coords-${directCoords.lat}-${directCoords.lng}`,
        label: `Coordinates (${directCoords.lat.toFixed(5)}, ${directCoords.lng.toFixed(5)})`,
        lat: directCoords.lat,
        lng: directCoords.lng,
      };
      setResults([directResult]);
      setSearchError("");
      if (autoSelectFirst) {
        setSelectedLocation(directResult);
        setShowDropdown(false);
      } else {
        setShowDropdown(true);
      }
      return;
    }

    if (trimmed.length < 2) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    searchAbortRef.current?.abort();
    const controller = new AbortController();
    searchAbortRef.current = controller;

    setSearching(true);
    setSearchError("");

    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&addressdetails=1&q=${encodeURIComponent(
        trimmed
      )}`;
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          Accept: "application/json",
        },
      });

      if (!res.ok) {
        throw new Error("Location lookup failed");
      }

      const data = await res.json();
      const mapped = Array.isArray(data)
        ? data.map((item) => ({
            id: item.place_id,
            label: item.display_name,
            lat: Number(item.lat),
            lng: Number(item.lon),
            boundingbox: item.boundingbox,
          }))
        : [];

      setResults(mapped);

      if (mapped.length === 0) {
        setSearchError("No locations found");
        setShowDropdown(true);
      } else if (autoSelectFirst) {
        setSelectedLocation(mapped[0]);
        setQuery(mapped[0].label);
        setShowDropdown(false);
      } else {
        setShowDropdown(true);
      }
    } catch (err) {
      if (err.name === "AbortError") return;
      setSearchError("Unable to search location right now");
      setShowDropdown(true);
    } finally {
      if (!controller.signal.aborted) {
        setSearching(false);
      }
    }
  };

  // Debounced live suggestions while typing
  useEffect(() => {
    if (readOnly) return;
    const trimmed = query.trim();

    if (!trimmed || (selectedLocation && trimmed === selectedLocation.label)) {
      return;
    }

    const timer = setTimeout(() => {
      searchLocations(trimmed, { autoSelectFirst: false });
    }, 450);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, readOnly]);

  const handleSelectLocation = (loc) => {
    setSelectedLocation(loc);
    setQuery(loc.label);
    setShowDropdown(false);
    setSearchError("");
  };

  const clearSearch = () => {
    searchAbortRef.current?.abort();
    setQuery("");
    setResults([]);
    setSearchError("");
    setShowDropdown(false);
    setSelectedLocation(null);
  };

  const handleCreated = (e) => {
    const group = featureGroupRef.current;
    const newLayer = e.layer;

    // Keep only one active polygon per service area
    if (group) {
      group.eachLayer((existingLayer) => {
        if (existingLayer !== newLayer) {
          group.removeLayer(existingLayer);
        }
      });
    }

    const geoJSON = newLayer.toGeoJSON();
    onPolygonChange?.(geoJSON.geometry);
  };

  const handleEdited = (e) => {
    let updatedGeometry = null;
    e.layers.eachLayer((layer) => {
      updatedGeometry = layer.toGeoJSON().geometry;
    });
    if (updatedGeometry) {
      onPolygonChange?.(updatedGeometry);
    }
  };

  const handleDeleted = () => {
    const group = featureGroupRef.current;
    if (!group || group.getLayers().length === 0) {
      onPolygonChange?.(null);
    }
  };

  return (
    <div className="space-y-2">
      {!readOnly && (
        <div className="relative z-[1000]">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-base-content/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (!e.target.value.trim()) {
                    setResults([]);
                    setShowDropdown(false);
                    setSearchError("");
                  }
                }}
                onFocus={() => {
                  if (results.length > 0 || searchError) {
                    setShowDropdown(true);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    searchLocations(query, { autoSelectFirst: true });
                  }
                }}
                placeholder="Search city, area, pincode, or lat, lng..."
                className="input input-bordered input-sm w-full pl-9 pr-8 focus:input-primary"
              />
              {query && (
                <button
                  type="button"
                  onClick={clearSearch}
                  title="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-base-content/50 hover:text-base-content"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <button
              type="button"
              disabled={searching || !query.trim()}
              onClick={() => searchLocations(query, { autoSelectFirst: true })}
              className="btn btn-sm btn-outline btn-primary gap-1.5 shrink-0"
            >
              {searching ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Search size={14} />
              )}
              <span>Find</span>
            </button>
          </div>

          {showDropdown && (results.length > 0 || searchError) && (
            <div className="absolute left-0 right-0 mt-1 rounded-xl border border-base-300 bg-base-100 shadow-lg max-h-52 overflow-y-auto">
              {searchError && results.length === 0 ? (
                <div className="px-3 py-2.5 text-xs text-base-content/60">
                  {searchError}
                </div>
              ) : (
                results.map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => handleSelectLocation(loc)}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-base-200 flex items-start gap-2 border-b border-base-200 last:border-b-0 transition"
                  >
                    <MapPin
                      size={14}
                      className="text-primary shrink-0 mt-0.5"
                    />
                    <span className="text-base-content line-clamp-2">
                      {loc.label}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      )}

      <div
        className="w-full rounded-xl overflow-hidden border border-base-300"
        style={{ height }}
      >
        <MapContainer
          center={DEFAULT_CENTER}
          zoom={12}
          scrollWheelZoom={true}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapViewportController targetLocation={selectedLocation} />

          {selectedLocation && (
            <CircleMarker
              center={[selectedLocation.lat, selectedLocation.lng]}
              radius={8}
              pathOptions={{
                color: "#2563eb",
                fillColor: "#3b82f6",
                fillOpacity: 0.7,
              }}
            >
              <Popup>{selectedLocation.label}</Popup>
            </CircleMarker>
          )}

          <FeatureGroup ref={featureGroupRef}>
            <PolygonSync
              initialPolygon={initialPolygon}
              featureGroupRef={featureGroupRef}
            />
            {!readOnly && (
              <EditControl
                position="topright"
                onCreated={handleCreated}
                onEdited={handleEdited}
                onDeleted={handleDeleted}
                draw={{
                  rectangle: false,
                  circle: false,
                  circlemarker: false,
                  marker: false,
                  polyline: false,
                  polygon: {
                    allowIntersection: false,
                    showArea: true,
                  },
                }}
              />
            )}
          </FeatureGroup>
        </MapContainer>
      </div>
    </div>
  );
};

export default LeafletMap;
