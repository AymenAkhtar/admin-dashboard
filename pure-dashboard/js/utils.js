// ============================================================
// utils.js — Shared Utilities, Sidebar, Charts (pure JS)
// ============================================================

// ── Format helpers ──
function fmtCurrency(n) {
  return '$' + parseFloat(n || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
function fmtDate(s) {
  if (!s) return '—';
  return new Date(s).toLocaleDateString('en-US', { year:'numeric', month:'short', day:'numeric' });
}
function getInitials(name) {
  return (name || 'AD').split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
}

// ── Status badge ──
function statusBadge(status) {
  const map = {
    'Active':'b-success','Inactive':'b-gray','Suspended':'b-danger',
    'In Stock':'b-success','Low Stock':'b-warning','Out of Stock':'b-danger',
    'Delivered':'b-success','Pending':'b-warning','Cancelled':'b-danger',
  };
  return `<span class="badge ${map[status]||'b-gray'}">${status}</span>`;
}
function roleBadge(role) {
  const map = { Admin:'b-primary', Editor:'b-success', Moderator:'b-warning', Viewer:'b-gray' };
  return `<span class="badge ${map[role]||'b-gray'}">${role}</span>`;
}

// ── Toast ──
function showToast(msg, type = 'success') {
  const icons = { success:'✅', error:'❌', warning:'⚠️', info:'ℹ️' };
  let wrap = document.getElementById('toast-container');
  if (!wrap) { wrap = document.createElement('div'); wrap.id = 'toast-container'; document.body.appendChild(wrap); }
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span>${icons[type]||'💬'}</span><span>${msg}</span>`;
  wrap.appendChild(t);
  setTimeout(() => { t.style.animation = 'toastIn .3s ease reverse forwards'; setTimeout(() => t.remove(), 320); }, 3000);
}

// ── Dark mode ──
function applyDarkMode() {
  const s = getSettings();
  document.body.classList.toggle('dark', !!s.darkMode);
}

// ── Sidebar ──
const NAV_LINKS = [
  { href:'dashboard.html',     icon:'📊', label:'Dashboard',     key:'dashboard' },
  { href:'users.html',         icon:'👥', label:'Users',         key:'users' },
  { href:'products.html',      icon:'📦', label:'Products',      key:'products' },
  { href:'analytics.html',     icon:'📈', label:'Analytics',     key:'analytics' },
  { href:'notifications.html', icon:'🔔', label:'Notifications', key:'notifications', badge:true },
  { href:'settings.html',      icon:'⚙️', label:'Settings',      key:'settings' },
];

function buildSidebar(activePage) {
  const el = document.getElementById('sidebar');
  if (!el) return;
  const user   = getCurrentUser();
  const notifs = getNotifs();
  const unread = notifs.filter(n => !n.read).length;
  const inits  = getInitials(user.name);

  const navHTML = NAV_LINKS.map(link => {
    const badge = link.badge && unread > 0 ? `<span class="nav-badge">${unread}</span>` : '';
    return `<a href="${link.href}" class="nav-item ${activePage===link.key?'active':''}">${
      ''}<span class="nav-icon">${link.icon}</span><span>${link.label}</span>${badge}</a>`;
  }).join('');

  el.innerHTML = `
    <div class="sidebar-logo">
      <div class="logo-icon">A</div>
      <span class="logo-text">AdminPanel</span>
    </div>
    <nav class="sidebar-nav">
      <div class="nav-section">Main Menu</div>
      ${navHTML}
      <div class="nav-section" style="margin-top:16px;">Account</div>
      <a href="#" class="nav-item" onclick="doLogout()">
        <span class="nav-icon">🚪</span><span>Logout</span>
      </a>
    </nav>
    <div class="sidebar-user">
      <div class="user-av">${inits}</div>
      <div style="flex:1;min-width:0;">
        <div class="user-name">${user.name||'Admin'}</div>
        <div class="user-role">Administrator</div>
      </div>
    </div>`;
}

function buildHeaderUser() {
  const el = document.getElementById('headerUser');
  if (!el) return;
  const user  = getCurrentUser();
  const inits = getInitials(user.name);
  el.innerHTML = `
    <div class="user-av" style="width:32px;height:32px;font-size:12px;">${inits}</div>
    <span class="hdr-uname">${user.name||'Admin'}</span>`;
}

function toggleSidebar() {
  document.getElementById('sidebar')?.classList.toggle('open');
  document.getElementById('sidebar-backdrop')?.classList.toggle('open');
}

// ── Modal helpers ──
function openModal(id)  { document.getElementById(id)?.classList.add('show');    }
function closeModal(id) { document.getElementById(id)?.classList.remove('show'); }

// ── Confirm dialog ──
function confirmAction(msg, onOk) {
  const bd = document.createElement('div');
  bd.className = 'modal-backdrop show';
  bd.innerHTML = `
    <div class="modal-box" style="max-width:360px;text-align:center;">
      <div style="font-size:44px;margin-bottom:14px;">⚠️</div>
      <div style="font-size:16px;font-weight:800;margin-bottom:8px;">Are you sure?</div>
      <p class="text-muted" style="margin-bottom:24px;">${msg}</p>
      <div style="display:flex;gap:10px;justify-content:center;">
        <button class="btn btn-outline" id="cfCancel">Cancel</button>
        <button class="btn btn-danger"  id="cfOk">Delete</button>
      </div>
    </div>`;
  document.body.appendChild(bd);
  bd.querySelector('#cfCancel').onclick = () => bd.remove();
  bd.querySelector('#cfOk').onclick     = () => { bd.remove(); onOk(); };
}

// ── Page init ──
function initPage(activePage) {
  requireAuth();
  applyDarkMode();
  buildSidebar(activePage);
  buildHeaderUser();

  // Notification dot
  const dot = document.getElementById('notifDot');
  if (dot) {
    const unread = getNotifs().filter(n => !n.read).length;
    dot.style.display = unread > 0 ? 'block' : 'none';
  }

  // Mobile backdrop
  document.getElementById('sidebar-backdrop')?.addEventListener('click', toggleSidebar);
}

// ============================================================
// PURE CANVAS CHARTS — No external library
// ============================================================

// ── BAR CHART ──
function drawBarChart(canvasId, labels, data, color = '#2563eb', label = 'Value') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const pad = { top: 20, right: 20, bottom: 50, left: 60 };
  const chartW = W - pad.left - pad.right;
  const chartH = H - pad.top  - pad.bottom;
  const max = Math.max(...data) * 1.15 || 1;
  const barW = (chartW / data.length) * 0.55;
  const gap  = (chartW / data.length) * 0.45;

  ctx.clearRect(0, 0, W, H);

  // Grid lines
  ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + chartH - (i / 4) * chartH;
    ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(pad.left + chartW, y); ctx.stroke();
    ctx.fillStyle = '#64748b'; ctx.font = '11px Inter,sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(Math.round((max * i / 4)).toLocaleString(), pad.left - 6, y + 4);
  }

  // Y axis
  ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(pad.left, pad.top); ctx.lineTo(pad.left, pad.top + chartH); ctx.stroke();

  // Bars
  data.forEach((val, i) => {
    const x    = pad.left + i * (chartW / data.length) + gap / 2;
    const barH = (val / max) * chartH;
    const y    = pad.top + chartH - barH;

    // shadow
    ctx.shadowColor = 'rgba(37,99,235,.15)'; ctx.shadowBlur = 8;
    // gradient fill
    const grad = ctx.createLinearGradient(0, y, 0, y + barH);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color + '88');
    ctx.fillStyle = grad;
    // rounded top
    ctx.beginPath();
    ctx.moveTo(x + 6, y);
    ctx.lineTo(x + barW - 6, y);
    ctx.quadraticCurveTo(x + barW, y, x + barW, y + 6);
    ctx.lineTo(x + barW, y + barH);
    ctx.lineTo(x, y + barH);
    ctx.lineTo(x, y + 6);
    ctx.quadraticCurveTo(x, y, x + 6, y);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Value on top
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 10px Inter,sans-serif'; ctx.textAlign = 'center';
    if (barH > 18) ctx.fillText(val.toLocaleString(), x + barW / 2, y - 5);

    // Labels
    ctx.fillStyle = '#64748b'; ctx.font = '11px Inter,sans-serif';
    ctx.fillText(labels[i], x + barW / 2, pad.top + chartH + 18);
  });
}

// ── LINE CHART ──
function drawLineChart(canvasId, labels, datasets) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const pad = { top: 20, right: 20, bottom: 50, left: 60 };
  const chartW = W - pad.left - pad.right;
  const chartH = H - pad.top  - pad.bottom;
  const allVals = datasets.flatMap(d => d.data);
  const max = Math.max(...allVals) * 1.15 || 1;
  const n = labels.length;

  ctx.clearRect(0, 0, W, H);

  // Grid
  ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + chartH - (i / 4) * chartH;
    ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(pad.left + chartW, y); ctx.stroke();
    ctx.fillStyle = '#64748b'; ctx.font = '11px Inter,sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(Math.round(max * i / 4).toLocaleString(), pad.left - 6, y + 4);
  }

  // X labels
  ctx.fillStyle = '#64748b'; ctx.font = '11px Inter,sans-serif'; ctx.textAlign = 'center';
  labels.forEach((lbl, i) => {
    const x = pad.left + (i / (n - 1)) * chartW;
    ctx.fillText(lbl, x, pad.top + chartH + 18);
  });

  // Lines + fills
  datasets.forEach(ds => {
    const pts = ds.data.map((v, i) => ({
      x: pad.left + (i / (n - 1)) * chartW,
      y: pad.top + chartH - (v / max) * chartH,
    }));

    // Area fill
    const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + chartH);
    grad.addColorStop(0, ds.color + '28');
    grad.addColorStop(1, ds.color + '00');
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pad.top + chartH);
    pts.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(pts[pts.length - 1].x, pad.top + chartH);
    ctx.fillStyle = grad; ctx.fill();

    // Line
    ctx.strokeStyle = ds.color; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
    if (ds.dashed) ctx.setLineDash([6, 4]); else ctx.setLineDash([]);
    ctx.beginPath(); pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.stroke(); ctx.setLineDash([]);

    // Dots
    pts.forEach(p => {
      ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#fff'; ctx.fill();
      ctx.strokeStyle = ds.color; ctx.lineWidth = 2; ctx.stroke();
    });
  });

  // Legend
  let lx = pad.left;
  datasets.forEach(ds => {
    ctx.fillStyle = ds.color;
    ctx.fillRect(lx, H - 14, 14, 10);
    ctx.fillStyle = '#64748b'; ctx.font = '11px Inter,sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(ds.label, lx + 18, H - 5);
    lx += ctx.measureText(ds.label).width + 40;
  });
}

// ── PIE / DOUGHNUT CHART ──
function drawPieChart(canvasId, labels, data, colors, isDoughnut = false) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const cx = W / 2, cy = (H - 40) / 2 + 10;
  const radius = Math.min(cx, cy) - 20;
  const total  = data.reduce((a, b) => a + b, 0) || 1;

  ctx.clearRect(0, 0, W, H);

  let startAngle = -Math.PI / 2;
  data.forEach((val, i) => {
    const slice = (val / total) * 2 * Math.PI;
    ctx.shadowColor = 'rgba(0,0,0,.08)'; ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, startAngle, startAngle + slice);
    ctx.fillStyle = colors[i];
    ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.shadowBlur = 0;

    // Percentage label
    const midA = startAngle + slice / 2;
    const lx = cx + Math.cos(midA) * (radius * .65);
    const ly = cy + Math.sin(midA) * (radius * .65);
    const pct = Math.round((val / total) * 100);
    if (pct > 5) {
      ctx.fillStyle = '#fff'; ctx.font = 'bold 11px Inter,sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(pct + '%', lx, ly + 4);
    }
    startAngle += slice;
  });

  // Doughnut hole
  if (isDoughnut) {
    ctx.beginPath(); ctx.arc(cx, cy, radius * .52, 0, Math.PI * 2);
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--card-bg').trim() || '#fff';
    ctx.fill();
  }

  // Legend
  const legY = H - 30;
  const totalW = labels.reduce((a, l, i) => a + ctx.measureText(l).width + 28, 0);
  let lx = (W - totalW) / 2;
  labels.forEach((lbl, i) => {
    ctx.fillStyle = colors[i];
    ctx.beginPath(); ctx.arc(lx + 6, legY, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#64748b'; ctx.font = '11px Inter,sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(lbl, lx + 15, legY + 4);
    lx += ctx.measureText(lbl).width + 28;
  });
}

// ── RADAR CHART ──
function drawRadarChart(canvasId, labels, data, color) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const cx = W / 2, cy = H / 2;
  const radius = Math.min(cx, cy) - 40;
  const n = labels.length;
  const max = 100;
  const angle = (2 * Math.PI) / n;

  ctx.clearRect(0, 0, W, H);

  // Grid polygons
  for (let r = 1; r <= 4; r++) {
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = angle * i - Math.PI / 2;
      const x = cx + Math.cos(a) * (radius * r / 4);
      const y = cy + Math.sin(a) * (radius * r / 4);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1; ctx.stroke();
  }

  // Axis lines + labels
  labels.forEach((lbl, i) => {
    const a = angle * i - Math.PI / 2;
    const x2 = cx + Math.cos(a) * radius;
    const y2 = cy + Math.sin(a) * radius;
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x2, y2); ctx.stroke();
    const lx = cx + Math.cos(a) * (radius + 20);
    const ly = cy + Math.sin(a) * (radius + 20);
    ctx.fillStyle = '#64748b'; ctx.font = 'bold 11px Inter,sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(lbl, lx, ly + 4);
  });

  // Data polygon
  const pts = data.map((v, i) => {
    const a = angle * i - Math.PI / 2;
    return { x: cx + Math.cos(a) * (v / max) * radius, y: cy + Math.sin(a) * (v / max) * radius };
  });
  ctx.beginPath();
  pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
  ctx.closePath();
  ctx.fillStyle = color + '28'; ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();

  // Points
  pts.forEach(p => {
    ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#fff'; ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
  });
}

// ── STACKED BAR CHART ──
function drawStackedBar(canvasId, labels, datasets) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const pad = { top:20, right:20, bottom:55, left:60 };
  const chartW = W - pad.left - pad.right;
  const chartH = H - pad.top  - pad.bottom;
  const n = labels.length;
  const totals = labels.map((_, i) => datasets.reduce((s, d) => s + d.data[i], 0));
  const max = Math.max(...totals) * 1.15 || 1;
  const bw = (chartW / n) * 0.55;
  const gap = (chartW / n) * 0.45;

  ctx.clearRect(0, 0, W, H);

  // Grid
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + chartH - (i / 4) * chartH;
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(pad.left + chartW, y); ctx.stroke();
    ctx.fillStyle = '#64748b'; ctx.font = '11px Inter,sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(Math.round(max * i / 4), pad.left - 6, y + 4);
  }

  // Bars
  labels.forEach((lbl, i) => {
    const x = pad.left + i * (chartW / n) + gap / 2;
    let curY = pad.top + chartH;
    datasets.forEach(ds => {
      const segH = (ds.data[i] / max) * chartH;
      curY -= segH;
      ctx.fillStyle = ds.color;
      ctx.fillRect(x, curY, bw, segH);
    });
    // Rounded top
    ctx.fillStyle = datasets[0].color;
    const totalH = (totals[i] / max) * chartH;
    const topY = pad.top + chartH - totalH;
    ctx.beginPath();
    ctx.moveTo(x + 5, topY); ctx.lineTo(x + bw - 5, topY);
    ctx.quadraticCurveTo(x + bw, topY, x + bw, topY + 5);
    ctx.lineTo(x + bw, topY + 10); ctx.lineTo(x, topY + 10); ctx.lineTo(x, topY + 5);
    ctx.quadraticCurveTo(x, topY, x + 5, topY);
    ctx.fill();

    ctx.fillStyle = '#64748b'; ctx.font = '11px Inter,sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(lbl, x + bw / 2, pad.top + chartH + 18);
  });

  // Legend
  let lx = pad.left;
  datasets.forEach(ds => {
    ctx.fillStyle = ds.color; ctx.fillRect(lx, H - 16, 14, 10);
    ctx.fillStyle = '#64748b'; ctx.font = '11px Inter,sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(ds.label, lx + 18, H - 7);
    lx += ctx.measureText(ds.label).width + 40;
  });
}
