import React, { useEffect, useRef } from 'react';
import { Text, View } from 'react-native';
import type { Venue } from '../data/venues';
import { useColors } from './UI';
import { usePreferences } from '../state/Preferences';

const center = { lat: 40.9983, lng: 71.6726 };
const valid = (lat: number, lng: number) => Number.isFinite(lat) && Number.isFinite(lng) && lat >= 40.2 && lat <= 41.6 && lng >= 70.5 && lng <= 72.5;
const safe = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');

function documentFor(mode: 'venues' | 'picker', data: string, lat: number, lng: number) {
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
  <link rel="stylesheet" href="https://unpkg.com/maplibre-gl@5.24.1/dist/maplibre-gl.css">
  <style>html,body,#map{margin:0;width:100%;height:100%;font-family:system-ui}body{background:#D8D6D2}
  .ball{width:38px;height:38px;border:2px solid #fff;border-radius:50%;background:#222428;color:white;display:grid;place-items:center;font-size:21px;box-shadow:0 2px 8px #0005;cursor:pointer}
  .pin{width:28px;height:28px;border:3px solid white;border-radius:50% 50% 50% 0;background:#222428;transform:rotate(-45deg);box-shadow:0 2px 8px #0006;cursor:grab}
  .locate{position:absolute;right:10px;top:78px;z-index:2;background:white;border:0;border-radius:5px;box-shadow:0 1px 4px #0004;width:33px;height:33px;cursor:pointer;font-size:23px;color:#222428}
  .hint{position:absolute;bottom:12px;left:12px;right:12px;z-index:2;background:#222428;color:white;padding:9px;border-radius:8px;display:none;font-size:13px}</style></head>
  <body><div id="map"></div><button class="locate" title="Joylashuvim" aria-label="Joylashuvim">⌾</button><div id="hint" class="hint"></div>
  <script src="https://unpkg.com/maplibre-gl@5.24.1/dist/maplibre-gl.js"></script><script>
  const map=new maplibregl.Map({container:'map',style:'https://tiles.openfreemap.org/styles/liberty',center:[${lng},${lat}],zoom:${mode === 'picker' ? 12 : 11},attributionControl:false});
  map.addControl(new maplibregl.AttributionControl({compact:true}),'bottom-right');
  map.addControl(new maplibregl.NavigationControl({showCompass:false}),'top-right');
  document.querySelector('.locate').onclick=()=>parent.postMessage({kind:'namarena-locate'},'*');
  const hint=document.querySelector('.hint');
  function message(s){hint.textContent=s;hint.style.display='block';setTimeout(()=>hint.style.display='none',4000)}
  ${mode === 'venues' ? `${data}.forEach(v=>{if(!Number.isFinite(v.lat)||!Number.isFinite(v.lng))return;const el=document.createElement('div');el.className='ball';el.textContent='⚽';el.title=v.name;new maplibregl.Marker({element:el}).setLngLat([v.lng,v.lat]).addTo(map);el.onclick=()=>parent.postMessage({kind:'namarena-venue',id:v.id},'*')});` : `const el=document.createElement('div');el.className='pin';const pin=new maplibregl.Marker({element:el,draggable:true}).setLngLat([${lng},${lat}]).addTo(map);function send(p){parent.postMessage({kind:'namarena-coordinate',lat:p.lat,lng:p.lng},'*')}pin.on('dragend',()=>send(pin.getLngLat()));map.on('click',e=>{pin.setLngLat(e.lngLat);send(e.lngLat)});`}
  window.addEventListener('message',e=>{if(e.data?.kind==='namarena-pan'&&Number.isFinite(e.data.lat)&&Number.isFinite(e.data.lng)){map.flyTo({center:[e.data.lng,e.data.lat],zoom:Math.max(map.getZoom(),14)});${mode === 'picker' ? 'pin.setLngLat([e.data.lng,e.data.lat]);send(pin.getLngLat());' : ''}}
  if(e.data?.kind==='namarena-update'&&Number.isFinite(e.data.lat)&&Number.isFinite(e.data.lng)){${mode === 'picker' ? 'pin.setLngLat([e.data.lng,e.data.lat]);map.flyTo({center:[e.data.lng,e.data.lat]});' : ''}}
  if(e.data?.kind==='namarena-location-error')message('Joylashuvga ruxsat berilmadi')});
  map.on('error',()=>message('Xarita yuklanmadi. Internet aloqasini tekshiring.'));
  </script></body></html>`;
}

function mount(host: React.ElementRef<typeof View> | null, page: string) {
  if (!host) return null;
  const frame = window.document.createElement('iframe');
  frame.title = 'Namangan xaritasi'; frame.setAttribute('sandbox', 'allow-scripts');
  frame.style.cssText = 'width:100%;height:100%;border:0;display:block'; frame.srcdoc = page;
  (host as unknown as HTMLElement).appendChild(frame); return frame;
}

function locate(frame: HTMLIFrameElement | null) {
  navigator.geolocation?.getCurrentPosition(p => frame?.contentWindow?.postMessage({ kind: 'namarena-pan', lat: p.coords.latitude, lng: p.coords.longitude }, '*'),
    () => frame?.contentWindow?.postMessage({ kind: 'namarena-location-error' }, '*'), { timeout: 10000 });
}

export function MapPanel({ venues, onSelect }: { venues: Venue[]; selectedId: string | null; onSelect: (id: string) => void }) {
  const colors = useColors(), { language } = usePreferences();
  const host = useRef<React.ElementRef<typeof View>>(null), callback = useRef(onSelect);
  useEffect(() => { callback.current = onSelect; }, [onSelect]);
  const pins = safe(venues.map(v => ({ id: v.id, name: v.name, lat: v.latitude, lng: v.longitude })));
  useEffect(() => {
    const frame = mount(host.current, documentFor('venues', pins, center.lat, center.lng));
    const receive = (e: MessageEvent) => { if (e.source !== frame?.contentWindow) return;
      if (e.data?.kind === 'namarena-venue' && venues.some(v => v.id === e.data.id)) callback.current(e.data.id);
      if (e.data?.kind === 'namarena-locate') locate(frame);
    };
    window.addEventListener('message', receive); return () => { window.removeEventListener('message', receive); frame?.remove(); };
  }, [pins, venues]);
  return <View style={{ flex: 1, backgroundColor: colors.cream }}><View ref={host} style={{ flex: 1, minHeight: 260 }} /><Text style={{ color: colors.muted, fontSize: 12, paddingHorizontal: 12, paddingVertical: 5 }}>{language === 'uz' ? 'Namangan xaritasi · OpenFreeMap' : language === 'ru' ? 'Карта Намангана · OpenFreeMap' : 'Namangan map · OpenFreeMap'}</Text></View>;
}

export function PinPicker({ latitude, longitude, onChange }: { latitude: number; longitude: number; onChange: (a: number, b: number) => void }) {
  const colors = useColors(), { t } = usePreferences();
  const host = useRef<React.ElementRef<typeof View>>(null), frameRef = useRef<HTMLIFrameElement | null>(null), callback = useRef(onChange);
  const initial = useRef({ lat: valid(latitude, longitude) ? latitude : center.lat, lng: valid(latitude, longitude) ? longitude : center.lng });
  useEffect(() => { callback.current = onChange; }, [onChange]);
  useEffect(() => {
    const frame = mount(host.current, documentFor('picker', '[]', initial.current.lat, initial.current.lng)); frameRef.current = frame;
    const receive = (e: MessageEvent) => { if (e.source !== frame?.contentWindow) return;
      if (e.data?.kind === 'namarena-coordinate' && valid(e.data.lat, e.data.lng)) callback.current(e.data.lat, e.data.lng);
      if (e.data?.kind === 'namarena-locate') locate(frame);
    };
    window.addEventListener('message', receive); return () => { window.removeEventListener('message', receive); frame?.remove(); frameRef.current = null; };
  }, []);
  useEffect(() => { if (valid(latitude, longitude)) frameRef.current?.contentWindow?.postMessage({ kind: 'namarena-update', lat: latitude, lng: longitude }, '*'); }, [latitude, longitude]);
  return <View style={{ backgroundColor: colors.card, borderRadius: 16, overflow: 'hidden' }}><View ref={host} style={{ height: 300 }} /><Text style={{ color: colors.dark, padding: 10 }}>{t('coordinates')}: {latitude.toFixed(5)}, {longitude.toFixed(5)}</Text></View>;
}
