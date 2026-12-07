
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { getLanguage } from "../../../i18n/config.js";
import { panelInput } from "../../../styles/inputs.js";

const SARI = [36.5659, 53.0586];
const NOMINATIM = "https://nominatim.openstreetmap.org";

const marker = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const MapEvents = ({ onPick, target }) => {
  const map = useMap();

  useMapEvents({
    click: (event) => onPick(event.latlng.lat, event.latlng.lng),
  });

  useEffect(() => {
    if (target) map.flyTo(target, Math.max(map.getZoom(), 13));
  }, [target, map]);

  return null;
};

const Location = ({ lat, lng, onChange }) => {
  const { t } = useTranslation("panel");
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [target, setTarget] = useState(null);
  const nextRequest = useRef(0);
  const requestId = useRef(0);
  const firstLoad = useRef(true);

  const latitude = parseFloat(lat);
  const longitude = parseFloat(lng);
  const hasPosition = Number.isFinite(latitude) && Number.isFinite(longitude);

  const waitTurn = async () => {
    const now = Date.now();
    const start = Math.max(now, nextRequest.current);
    nextRequest.current = start + 1100;
    if (start > now) await new Promise((resolve) => setTimeout(resolve, start - now));
  };

  const reverse = async (la, ln) => {
    const id = ++requestId.current;
    setLoading(true);
    setMessage("");

    try {
      await waitTurn();
      if (id !== requestId.current) return;

      const response = await fetch(`${NOMINATIM}/reverse?format=jsonv2&accept-language=${getLanguage()}&lat=${la}&lon=${ln}`);
      if (!response.ok) throw new Error();

      const data = await response.json();
      if (id !== requestId.current) return;

      setAddress(data.display_name || "");
      if (!data.display_name) setMessage(t("location.notFound"));
    } catch {
      if (id === requestId.current) setMessage(t("location.reverseError"));
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  };

  const search = async () => {
    const query = address.trim();
    if (!query) return;

    const id = ++requestId.current;
    setLoading(true);
    setMessage("");

    try {
      await waitTurn();
      if (id !== requestId.current) return;

      const response = await fetch(`${NOMINATIM}/search?format=jsonv2&limit=1&accept-language=${getLanguage()}&q=${encodeURIComponent(query)}`);
      if (!response.ok) throw new Error();

      const data = await response.json();
      if (id !== requestId.current) return;

      if (!data.length) {
        setMessage(t("location.noAddress"));
        return;
      }

      const newLat = parseFloat(data[0].lat);
      const newLng = parseFloat(data[0].lon);
      firstLoad.current = false;
      onChange(newLat, newLng);
      setTarget([newLat, newLng]);
      setAddress(data[0].display_name || query);
    } catch {
      if (id === requestId.current) setMessage(t("location.searchError"));
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  };

  const pick = (la, ln) => {
    firstLoad.current = false;
    onChange(la, ln);
    reverse(la, ln);
  };

  const locate = () => {
    setMessage("");

    if (!navigator.geolocation) {
      setMessage(t("location.unsupported"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const la = position.coords.latitude;
        const ln = position.coords.longitude;
        firstLoad.current = false;
        onChange(la, ln);
        setTarget([la, ln]);
        reverse(la, ln);
      },
      () => setMessage(t("location.denied"))
    );
  };

  useEffect(() => {
    if (!firstLoad.current || !hasPosition) return;
    firstLoad.current = false;
    setTarget([latitude, longitude]);
    reverse(latitude, longitude);
  }, [hasPosition, latitude, longitude]);

  return (
    <div className="self-stretch flex flex-col gap-(--space-3)">
      <div className="relative z-0 h-[300px] shrink-0 rounded-2xl overflow-hidden border border-(color:--color-border)">
        <MapContainer center={hasPosition ? [latitude, longitude] : SARI} zoom={hasPosition ? 15 : 12} className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapEvents onPick={pick} target={target} />
          {hasPosition && <Marker position={[latitude, longitude]} icon={marker} />}
        </MapContainer>

        <button
          type="button"
          onClick={locate}
          className="absolute top-2 left-2 z-[1000] px-3 h-9 rounded-(--radius-md) bg-(color:--color-bg) text-(color:--color-text-primary) text-(length:--font-size-sm) font-medium shadow-md cursor-pointer"
        >
          {t("location.myLocation")}
        </button>
      </div>

      <div className="flex gap-(--space-2)">
        <input
          type="text"
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              search();
            }
          }}
          placeholder={t("location.placeholder")}
          className={`${panelInput} min-w-0 flex-1`}
        />
        <button
          type="button"
          onClick={search}
          disabled={loading}
          className="h-[44px] px-5 rounded-(--radius-lg) bg-(color:--color-primary) text-(color:--color-text-inverse) text-(length:--font-size-sm) font-(family-name:--font-dana) font-semibold cursor-pointer hover:bg-(color:--color-primary-hover) disabled:opacity-60"
        >
          {loading ? t("location.searching") : t("location.search")}
        </button>
      </div>

      {message && <p className="text-(color:--color-danger) text-(length:--font-size-xs)">{message}</p>}
    </div>
  );
};

export default Location;
