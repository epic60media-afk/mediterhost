/* ============================================================
   MediterHost — script.js
   ============================================================ */

/* ---------- Navbar scroll effect + mobile menu ---------- */
const navbar    = document.getElementById('navbar');
const navToggle = document.getElementById('navToggle');
const navLinks  = document.getElementById('navLinks');
const navOverlay = document.getElementById('navOverlay');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

function openMenu() {
  navLinks.classList.add('open');
  navToggle.classList.add('open');
  navOverlay.classList.add('active');
  navToggle.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeMenu() {
  navLinks.classList.remove('open');
  navToggle.classList.remove('open');
  navOverlay.classList.remove('active');
  navToggle.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

navToggle.addEventListener('click', () => {
  navLinks.classList.contains('open') ? closeMenu() : openMenu();
});

navLinks.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', closeMenu);
});

navOverlay.addEventListener('click', closeMenu);

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeMenu();
});

/* ---------- Smooth scroll for all anchor links ---------- */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ---------- Intersection Observer — reveal & counters ---------- */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal, .fade-in').forEach(el => revealObserver.observe(el));

/* ---------- Animated counters ---------- */
function animateCounter(el, target, duration = 1800) {
  let start = null;
  const startVal = 0;
  const easeOut = t => 1 - Math.pow(1 - t, 3);

  function step(ts) {
    if (!start) start = ts;
    const elapsed = ts - start;
    const progress = Math.min(elapsed / duration, 1);
    const val = Math.round(startVal + (target - startVal) * easeOut(progress));
    el.textContent = val;
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.stat-number[data-target]').forEach(el => {
        animateCounter(el, parseInt(el.dataset.target));
      });
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const heroStats = document.getElementById('heroStats');
if (heroStats) statsObserver.observe(heroStats);

/* ---------- Calculator ---------- */
const BASE_RATES = {
  vera:        { night: 120, occupancy: { todo: 0.87, alta: 0.92, media: 0.80 } },
  mojacar:     { night: 135, occupancy: { todo: 0.84, alta: 0.90, media: 0.78 } },
  garrucha:    { night: 105, occupancy: { todo: 0.82, alta: 0.88, media: 0.76 } },
  carboneras:  { night: 115, occupancy: { todo: 0.80, alta: 0.87, media: 0.74 } },
  aguadulce:   { night: 110, occupancy: { todo: 0.83, alta: 0.89, media: 0.77 } },
};
const ROOM_MULTIPLIER = { 1: 0.75, 2: 1.0, 3: 1.35, 4: 1.65, 5: 1.9, 6: 2.2 };
const SIN_FACTOR = 0.63;   // ratio: without professional management
const SIN_PRICE_FACTOR = 0.73;

function calcularIngresos() {
  const rooms   = Math.min(6, Math.max(1, parseInt(document.getElementById('numHabitaciones').value) || 2));
  const zonaKey = document.getElementById('zona').value;
  const temp    = document.getElementById('temporada').value;
  const zona    = BASE_RATES[zonaKey];
  const mul     = ROOM_MULTIPLIER[rooms] || 1.0;
  const nightBase = zona.night * mul;
  const occ     = zona.occupancy[temp];
  const daysYear = Math.round(365 * occ);
  const conAnual = Math.round(nightBase * daysYear);
  const conMensual = Math.round(conAnual / 12);
  const sinAnual  = Math.round(nightBase * SIN_PRICE_FACTOR * Math.round(365 * occ * SIN_FACTOR));
  const sinMensual = Math.round(sinAnual / 12);
  const pct = Math.round(((conAnual - sinAnual) / sinAnual) * 100);

  const fmt = n => n.toLocaleString('es-ES') + ' €';

  document.getElementById('sinMensual').textContent = fmt(sinMensual);
  document.getElementById('sinAnual').textContent   = fmt(sinAnual);
  document.getElementById('conMensual').textContent = fmt(conMensual);
  document.getElementById('conAnual').textContent   = fmt(conAnual);
  document.getElementById('resultBadge').textContent = `+${pct}% más ingresos`;
}

document.getElementById('numHabitaciones').addEventListener('change', calcularIngresos);
document.getElementById('zona').addEventListener('change', calcularIngresos);
document.getElementById('temporada').addEventListener('change', calcularIngresos);

document.getElementById('plusBtn').addEventListener('click', () => {
  const inp = document.getElementById('numHabitaciones');
  if (parseInt(inp.value) < 6) { inp.value = parseInt(inp.value) + 1; calcularIngresos(); }
});
document.getElementById('minusBtn').addEventListener('click', () => {
  const inp = document.getElementById('numHabitaciones');
  if (parseInt(inp.value) > 1) { inp.value = parseInt(inp.value) - 1; calcularIngresos(); }
});

calcularIngresos();

/* ---------- Form validation & submit ---------- */
const form = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

function validateField(input) {
  const errorEl = document.getElementById('error-' + input.id);
  let msg = '';

  if (input.required && !input.value.trim()) {
    msg = 'Este campo es obligatorio';
  } else if (input.type === 'email' && input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
    msg = 'Introduce un email válido';
  } else if (input.type === 'tel' && input.value && !/^[\d\s\+\-\(\)]{9,}$/.test(input.value.trim())) {
    msg = 'Introduce un teléfono válido';
  }

  if (errorEl) errorEl.textContent = msg;
  input.classList.toggle('error', !!msg);
  return !msg;
}

['nombre', 'telefono', 'email', 'ubicacion', 'habitaciones'].forEach(id => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener('blur', () => validateField(el));
    el.addEventListener('input', () => {
      if (el.classList.contains('error')) validateField(el);
    });
  }
});

form.addEventListener('submit', e => {
  e.preventDefault();
  const fields = ['nombre', 'telefono', 'email', 'ubicacion', 'habitaciones'].map(id => document.getElementById(id));
  const valid = fields.every(f => f && validateField(f));
  if (!valid) return;

  const btn = document.getElementById('submitBtn');
  btn.querySelector('.btn-text').style.display = 'none';
  btn.querySelector('.btn-loading').style.display = 'inline-flex';
  btn.disabled = true;

  setTimeout(() => {
    form.style.display = 'none';
    formSuccess.style.display = 'flex';
  }, 1400);
});

/* ---------- Active nav link on scroll ---------- */
const sections = document.querySelectorAll('section[id]');
const navLinkEls = document.querySelectorAll('.nav-link[href^="#"]');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navLinkEls.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + id);
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => sectionObserver.observe(s));

/* ---------- Add active nav style dynamically ---------- */
const styleActive = document.createElement('style');
styleActive.textContent = '.nav-link.active { color: #fff !important; background: rgba(0,180,216,.2) !important; }';
document.head.appendChild(styleActive);
