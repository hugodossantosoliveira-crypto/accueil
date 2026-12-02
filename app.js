// Accueil iPhone — socle PWA. Aucune ressource payante, aucune télémétrie.

const CLE = 'lumen.iphone.v1';

const DEFAUT = {
  ville: 'Le Grand-Bornand',
  lat: 45.9422, lon: 6.4286,
  veille: true, h24: true,
  apps: [
    { nom: 'Téléphone', icone: 'icons/apps/tel.svg', url: 'tel://' },
    { nom: 'Messages', icone: 'icons/apps/sms.svg', url: 'sms://' },
    { nom: 'Musique', icone: 'icons/apps/musique.svg', url: 'music://' },
    { nom: 'Photos', icone: 'icons/apps/photos.svg', url: 'photos-redirect://' },
    { nom: 'Instagram', icone: 'icons/apps/instagram.svg', url: 'instagram://app' },
    { nom: 'YouTube', icone: 'icons/apps/youtube.svg', url: 'youtube://' },
    { nom: 'Netflix', icone: 'icons/apps/netflix.svg', url: 'nflx://' },
    { nom: 'TradingView', icone: 'icons/apps/trading.svg', url: 'https://fr.tradingview.com' },
    { nom: 'Pokémon', icone: 'icons/apps/pokemon.svg', url: 'https://www.pokemontcg.com' },
    { nom: 'Météo', icone: 'icons/apps/meteo.svg', url: 'weather://' },
    { nom: 'Réveil', icone: 'icons/apps/reveil.svg', url: 'clock-worldclock://' },
    { nom: 'Raccourcis', icone: 'icons/apps/raccourcis.svg', url: 'shortcuts://' }
  ]
};

const PHOTOS = [
  'https://upload.wikimedia.org/wikipedia/commons/c/c6/Grand-Bornand2.jpg',
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Massif_des_Bornes-Aravis_%40_Grand_Mont.jpg/1920px-Massif_des_Bornes-Aravis_%40_Grand_Mont.jpg',
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/La_massif_du_mont_blanc_vu_du_col_des_aravis_-_panoramio.jpg/1920px-La_massif_du_mont_blanc_vu_du_col_des_aravis_-_panoramio.jpg',
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Meg%C3%A8ve_et_Massif_des_Aravis_%28novembre_2022%29.JPG/1920px-Meg%C3%A8ve_et_Massif_des_Aravis_%28novembre_2022%29.JPG',
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f5/Barre_des_%C3%89crins_and_D%C3%B4me_de_Neige_des_%C3%89crins_-_South-West_face.jpg/1920px-Barre_des_%C3%89crins_and_D%C3%B4me_de_Neige_des_%C3%89crins_-_South-West_face.jpg'
];

const WMO = {
  0: ['soleil', 'ciel clair'], 1: ['soleil', 'plutôt clair'], 2: ['nuage', 'nuageux'], 3: ['nuage', 'couvert'],
  45: ['brouillard', 'brouillard'], 48: ['brouillard', 'brouillard givrant'],
  51: ['pluie', 'bruine'], 53: ['pluie', 'bruine'], 55: ['pluie', 'bruine forte'],
  61: ['pluie', 'pluie faible'], 63: ['pluie', 'pluie'], 65: ['pluie', 'forte pluie'],
  71: ['neige', 'neige faible'], 73: ['neige', 'neige'], 75: ['neige', 'forte neige'],
  77: ['neige', 'grains de neige'], 80: ['pluie', 'averses'], 81: ['pluie', 'averses'],
  82: ['orage', 'fortes averses'], 85: ['neige', 'averses de neige'], 86: ['neige', 'averses de neige'],
  95: ['orage', 'orage'], 96: ['orage', 'orage grêle'], 99: ['orage', 'orage violent']
};

let etat = charge();
let idxPhoto = 0;
let minuteurVeille = null;

function charge() {
  try {
    const brut = JSON.parse(localStorage.getItem(CLE) || 'null');
    if (brut && Array.isArray(brut.apps)) return { ...DEFAUT, ...brut };
  } catch (e) {}
  return structuredClone(DEFAUT);
}
function sauve() { localStorage.setItem(CLE, JSON.stringify(etat)); }

function heure() {
  const d = new Date();
  const h = d.getHours(), m = String(d.getMinutes()).padStart(2, '0');
  if (etat.h24) return `${String(h).padStart(2, '0')}:${m}`;
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${m}`;
}

function rendu() {
  document.getElementById('horloge').textContent = heure();
  const d = new Date();
  document.getElementById('date').textContent =
    d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  const g = document.getElementById('grille');
  g.innerHTML = '';
  etat.apps.forEach(a => {
    const l = document.createElement('a');
    l.className = 'tuile';
    l.href = a.url;
    l.innerHTML = `<span class="ic"></span><span class="nom"></span>`;
    const ic = l.querySelector('.ic'), nm = l.querySelector('.nom');
    nm.textContent = a.nom;
    if (/^https?:/.test(a.icone) || /\.svg$/.test(a.icone)) {
      const im = document.createElement('img'); im.src = a.icone; im.alt = ''; ic.append(im);
    } else ic.textContent = a.icone || '•';
    if (/^https?:/.test(a.url)) l.target = '_blank';
    g.append(l);
  });
  document.getElementById('veille-heure').textContent = heure();
  document.getElementById('veille-date').textContent =
    d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
}

async function meteo() {
  const ic = document.getElementById('meteo-ic'), tx = document.getElementById('meteo-txt');
  try {
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${etat.lat}&longitude=${etat.lon}` +
      `&current=temperature_2m,weather_code&timezone=auto`;
    const r = await fetch(u);
    if (!r.ok) throw 0;
    const j = await r.json();
    const t = Math.round(j.current.temperature_2m);
    const [e, mot] = WMO[j.current.weather_code] || ['nuage', ''];
    ic.src = `icons/apps/${e}.svg`;
    tx.textContent = `${etat.ville} · ${t} °C · ${mot}`;
  } catch (e) {
    ic.src = 'icons/apps/nuage.svg'; tx.textContent = etat.ville + ' · météo indisponible';
  }
}

function fond() {
  const f = document.getElementById('fond');
  f.style.opacity = 0;
  const url = PHOTOS[idxPhoto++ % PHOTOS.length];
  const im = new Image();
  im.onload = () => { f.style.backgroundImage = `url("${url}")`; f.style.opacity = .9; };
  im.onerror = () => { f.style.backgroundImage = 'linear-gradient(160deg,#1c2b3a,#0a1118 60%,#2a1d1f)'; f.style.opacity = 1; };
  im.src = url;
}

/* veille */
function reveille() {
  const v = document.getElementById('veille');
  if (!v.hidden) { v.hidden = true; }
  clearTimeout(minuteurVeille);
  if (etat.veille) minuteurVeille = setTimeout(dors, 60000);
}
function dors() {
  if (!etat.veille) return;
  const v = document.getElementById('veille');
  v.hidden = false; v.style.opacity = 1;
  const fade = () => { v.style.opacity = 0; setTimeout(() => { v.hidden = true; v.style.opacity = 1; }, 700); };
  const off = () => { document.removeEventListener('touchstart', off); clearTimeout(t); fade(); };
  const t = setTimeout(off, 8000);
  document.addEventListener('touchstart', off, { once: true });
}

/* panneau */
function ouvrePanneau() {
  document.getElementById('r-ville').value = etat.ville;
  document.getElementById('r-lat').value = etat.lat;
  document.getElementById('r-lon').value = etat.lon;
  document.getElementById('r-veille').checked = etat.veille;
  document.getElementById('r-24h').checked = etat.h24;
  listeApplis();
  document.getElementById('panneau').hidden = false;
}
function listeApplis() {
  const z = document.getElementById('liste-applis');
  z.innerHTML = '';
  etat.apps.forEach((a, i) => {
    const r = document.createElement('div'); r.className = 'rangee';
    r.innerHTML = `<span class="vign"></span><span class="nm"></span>`;
    r.querySelector('.nm').textContent = a.nom;
    const v = r.querySelector('.vign');
    if (/^https?:/.test(a.icone) || /\.svg$/.test(a.icone)) {
      const im = document.createElement('img'); im.src = a.icone; im.alt = ''; v.append(im);
    } else v.textContent = a.icone;
    const b = document.createElement('button'); b.textContent = '↑';
    b.onclick = () => { if (i > 0) { [etat.apps[i - 1], etat.apps[i]] = [etat.apps[i], etat.apps[i - 1]]; sauve(); listeApplis(); rendu(); } };
    const s = document.createElement('button'); s.textContent = '✕';
    s.onclick = () => { etat.apps.splice(i, 1); sauve(); listeApplis(); rendu(); };
    r.append(b, s);
    z.append(r);
  });
}

async function geocode(nom) {
  const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(nom)}`,
    { headers: { 'Accept-Language': 'fr' } });
  const j = await r.json();
  if (!j.length) return null;
  return { lat: +j[0].lat, lon: +j[0].lon, ville: j[0].display_name.split(',')[0] };
}

/* écouteurs */
document.getElementById('b-reglages').onclick = ouvrePanneau;
const ferme = () => { document.getElementById('panneau').hidden = true; reveille(); };
document.getElementById('b-fermer').onclick = ferme;
document.getElementById('b-fermer-haut').onclick = ferme;
document.getElementById('b-reset').onclick = () => {
  if (!confirm('Remettre les applis et réglages d’origine ?')) return;
  localStorage.removeItem(CLE); etat = structuredClone(DEFAUT); sauve(); rendu(); meteo(); fond(); ouvrePanneau();
};
document.getElementById('a-ajouter').onclick = () => {
  const nom = document.getElementById('a-nom').value.trim();
  const url = document.getElementById('a-url').value.trim();
  const icone = document.getElementById('a-icone').value.trim() || '•';
  if (!nom || !url) return;
  etat.apps.push({ nom, url, icone }); sauve();
  document.getElementById('a-nom').value = document.getElementById('a-url').value = document.getElementById('a-icone').value = '';
  listeApplis(); rendu();
};
document.getElementById('r-ville').addEventListener('change', async e => {
  const g = await geocode(e.target.value);
  if (g) { etat.ville = g.ville; etat.lat = g.lat; etat.lon = g.lon; sauve(); meteo(); }
});
document.getElementById('r-lat').addEventListener('change', e => { etat.lat = +e.target.value; sauve(); meteo(); });
document.getElementById('r-lon').addEventListener('change', e => { etat.lon = +e.target.value; sauve(); meteo(); });
document.getElementById('r-veille').addEventListener('change', e => { etat.veille = e.target.checked; sauve(); reveille(); });
document.getElementById('r-24h').addEventListener('change', e => { etat.h24 = e.target.checked; sauve(); rendu(); });
document.getElementById('b-lumen').onclick = () => { location.href = 'https://lumen-tv.app/'; };

document.addEventListener('touchstart', reveille, { passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { rendu(); reveille(); } });

/* démarrage */
rendu(); meteo(); fond();
reveille();
setInterval(rendu, 1000);
setInterval(() => location.reload(), 18e5); // recharge toutes les 30 min (fraîcheur météo)
setInterval(fond, 6e5);

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
