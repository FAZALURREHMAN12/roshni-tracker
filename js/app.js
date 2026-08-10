// ============================================
// Roshni — app.js
// Data now lives in Firebase Firestore and syncs in real time —
// a report submitted on one phone appears on everyone else's screen
// within a second or two, no refresh needed.
// ============================================

import { firebaseConfig } from './firebase-config.js';
import { CITY_COORDS, jitterFor } from './data.js';

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore, collection, addDoc, onSnapshot, query, orderBy, limit
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);
const reportsCol = collection(db, "reports");

let map, markersLayer;
let currentCity = "Lahore";
let allReports = []; // kept in sync with Firestore via onSnapshot below
let connectionOk = true;

function initMap() {
  map = L.map('map', { zoomControl: true, attributionControl: true })
    .setView(CITY_COORDS[currentCity], 12);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 18,
  }).addTo(map);

  markersLayer = L.layerGroup().addTo(map);
}

// Live subscription — this is what makes it "shared." Every client
// with this page open gets pushed new reports automatically.
function subscribeReports() {
  const recentQuery = query(reportsCol, orderBy("ts", "desc"), limit(500));
  onSnapshot(
    recentQuery,
    (snapshot) => {
      connectionOk = true;
      setConnectionStatus(true);
      allReports = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      render();
    },
    (error) => {
      console.error("Firestore listen failed:", error);
      connectionOk = false;
      setConnectionStatus(false);
    }
  );
}

function setConnectionStatus(ok) {
  const dot = document.getElementById('pulseMark');
  if (!dot) return;
  dot.style.background = ok ? 'var(--ember)' : 'var(--danger)';
  dot.title = ok ? 'Live — connected' : 'Offline — reports may not be up to date';
}

function timeAgo(ts) {
  const diffMin = Math.round((Date.now() - ts) / 60000);
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.round(diffHr / 24)}d ago`;
}

// --- geocoding: turn "Model Town, Lahore" into real coordinates ---
// Uses Nominatim (OpenStreetMap's free geocoder, no API key needed).
// Cached per session so the same area name isn't looked up twice.
const geocodeCache = new Map();

async function geocodeArea(area, city) {
  const cacheKey = `${area}|${city}`.toLowerCase();
  if (geocodeCache.has(cacheKey)) return geocodeCache.get(cacheKey);

  const q = `${area}, ${city}, Pakistan`;
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=pk&q=${encodeURIComponent(q)}`;

  try {
    const res = await fetch(url, { headers: { 'Accept-Language': 'en' } });
    if (!res.ok) throw new Error(`Nominatim responded ${res.status}`);
    const data = await res.json();
    const result = data.length ? [parseFloat(data[0].lat), parseFloat(data[0].lon)] : null;
    geocodeCache.set(cacheKey, result);
    return result;
  } catch (err) {
    console.warn("Geocoding failed, will fall back to approximate location:", err);
    return null;
  }
}

function reportsForCity(city) {
  return allReports.filter(r => r.city === city);
}

// consider a report "active" if it's an 'out' status logged within the last 6 hours
// and not superseded by a later 'restored' report for the same area
function activeReports(reports) {
  const byArea = {};
  reports.slice().sort((a, b) => a.ts - b.ts).forEach(r => { byArea[r.area] = r; });
  const sixHrsAgo = Date.now() - 6 * 60 * 60 * 1000;
  return Object.values(byArea).filter(r => r.status === "out" && r.ts > sixHrsAgo);
}

function render() {
  const reports = reportsForCity(currentCity);
  const active = activeReports(reports);

  // --- hero stats ---
  document.getElementById('statActive').textContent = active.length;
  document.getElementById('statAreas').textContent = new Set(active.map(r => r.area)).size;
  const durations = reports.filter(r => r.duration).map(r => r.duration);
  const avg = durations.length ? (durations.reduce((a, b) => a + b, 0) / durations.length).toFixed(1) : "—";
  document.getElementById('statAvg').textContent = avg;

  // --- map ---
  markersLayer.clearLayers();
  const seen = new Set();
  reports.slice().forEach(r => {
    if (seen.has(r.area)) return; // one marker per area, most recent (list is already newest-first)
    seen.add(r.area);
    const pos = (typeof r.lat === "number" && typeof r.lon === "number")
      ? [r.lat, r.lon]
      : jitterFor(r.area, CITY_COORDS[currentCity]);
    const color = r.status === "out" ? "#D9622E" : "#6B9C93";
    const marker = L.circleMarker(pos, {
      radius: 9,
      color: color,
      fillColor: color,
      fillOpacity: 0.75,
      weight: 2,
    });
    marker.bindPopup(
      `<strong>${escapeHtml(r.area)}</strong><br>` +
      `${r.status === "out" ? "Power out" : "Power restored"} · ${timeAgo(r.ts)}` +
      (r.note ? `<br><em>${escapeHtml(r.note)}</em>` : "")
    );
    marker.addTo(markersLayer);
  });
  document.getElementById('mapCityLabel').textContent = currentCity;

  // --- area board ---
  renderAreaBoard(reports);

  // --- pattern chart ---
  renderPatternChart(reports);
}

function renderAreaBoard(reports) {
  const board = document.getElementById('areaBoard');
  const counts = {};
  reports.forEach(r => {
    if (r.status !== "out") return;
    counts[r.area] = (counts[r.area] || 0) + 1;
  });
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);

  if (entries.length === 0) {
    board.innerHTML = `<p class="empty-state">No reports yet for ${escapeHtml(currentCity)}. Be the first to log one above.</p>`;
    return;
  }

  const max = entries[0][1];
  board.innerHTML = entries.slice(0, 10).map(([area, count]) => `
    <div class="area-row">
      <span class="area-name">${escapeHtml(area)}</span>
      <span class="area-bar-track"><span class="area-bar-fill" style="width:${(count / max) * 100}%"></span></span>
      <span class="area-count">${count} report${count > 1 ? 's' : ''}</span>
    </div>
  `).join('');
}

function renderPatternChart(reports) {
  const chart = document.getElementById('patternsChart');
  const hourCounts = new Array(24).fill(0);
  reports.forEach(r => {
    if (r.status !== "out") return;
    const hr = new Date(r.ts).getHours();
    hourCounts[hr]++;
  });
  const max = Math.max(...hourCounts, 1);
  const currentHour = new Date().getHours();

  chart.innerHTML = hourCounts.map((c, hr) => {
    const heightPct = Math.max((c / max) * 100, 2);
    return `<div class="hour-bar" data-active="${hr === currentHour}" style="height:${heightPct}%" title="${hr}:00 — ${c} report${c !== 1 ? 's' : ''}"></div>`;
  }).join('');
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

async function handleSubmit(e) {
  e.preventDefault();
  const area = document.getElementById('areaInput').value.trim();
  const status = document.getElementById('statusInput').value;
  const durationRaw = document.getElementById('durationInput').value;
  const note = document.getElementById('noteInput').value.trim();
  const submitBtn = e.target.querySelector('.btn-primary');

  if (!area) return;

  submitBtn.disabled = true;
  submitBtn.textContent = 'Locating area…';
  const coords = await geocodeArea(area, currentCity);

  submitBtn.textContent = 'Submitting…';
  try {
    await addDoc(reportsCol, {
      city: currentCity,
      area,
      status,
      duration: durationRaw ? parseFloat(durationRaw) : null,
      note: note || null,
      ts: Date.now(),
      lat: coords ? coords[0] : null,
      lon: coords ? coords[1] : null,
    });
    e.target.reset();
  } catch (err) {
    console.error("Failed to submit report:", err);
    alert("Couldn't submit your report — check your internet connection and try again.");
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<span class="btn-dot"></span>Submit report';
  }
}

function init() {
  initMap();
  subscribeReports();

  document.getElementById('reportForm').addEventListener('submit', handleSubmit);

  document.getElementById('citySelect').addEventListener('change', (e) => {
    currentCity = e.target.value;
    map.setView(CITY_COORDS[currentCity], 12);
    render();
  });

  render();
}

document.addEventListener('DOMContentLoaded', init);
