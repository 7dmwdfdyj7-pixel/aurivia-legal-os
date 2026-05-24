/* ============================================
   AURIVIA — AI Legal OS | App Logic
   ============================================ */

// ─── Canvas Particle Universe ───────────────
const canvas = document.getElementById('universe-canvas');
const ctx = canvas.getContext('2d');
let W, H, particles = [], mouse = { x: 0, y: 0 };

function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
}

class Particle {
  constructor() { this.reset(true); }
  reset(init) {
    this.x = Math.random() * W;
    this.y = init ? Math.random() * H : H + 10;
    this.size = Math.random() * 1.8 + 0.3;
    this.speedY = -(Math.random() * 0.4 + 0.1);
    this.speedX = (Math.random() - 0.5) * 0.15;
    this.opacity = Math.random() * 0.6 + 0.1;
    this.hue = Math.random() < 0.5 ? 260 : 190;
    this.life = 0;
    this.maxLife = Math.random() * 400 + 200;
  }
  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    this.life++;
    if (this.y < -10 || this.life > this.maxLife) this.reset(false);
    const dx = this.x - mouse.x, dy = this.y - mouse.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 120) {
      this.x += dx / dist * 0.5;
      this.y += dy / dist * 0.5;
    }
  }
  draw() {
    const fade = Math.min(this.life / 40, 1, (this.maxLife - this.life) / 40);
    ctx.save();
    ctx.globalAlpha = this.opacity * fade;
    ctx.fillStyle = `hsl(${this.hue}, 80%, 70%)`;
    ctx.shadowColor = `hsl(${this.hue}, 80%, 70%)`;
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Connection lines between nearby particles
function drawConnections() {
  const MAX_DIST = 120;
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < MAX_DIST) {
        ctx.save();
        ctx.globalAlpha = (1 - dist / MAX_DIST) * 0.08;
        ctx.strokeStyle = '#8b5cf6';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.stroke();
        ctx.restore();
      }
    }
  }
}

// Nebula background
function drawNebula(t) {
  const cx = W * 0.5, cy = H * 0.38;
  const r = Math.max(W, H) * 0.55;
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  grad.addColorStop(0, `rgba(100,50,180,${0.04 + Math.sin(t * 0.001) * 0.01})`);
  grad.addColorStop(0.4, `rgba(30,20,80,${0.03})`);
  grad.addColorStop(1, 'transparent');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Cyan accent nebula
  const cx2 = W * 0.75, cy2 = H * 0.6;
  const r2 = Math.max(W, H) * 0.3;
  const grad2 = ctx.createRadialGradient(cx2, cy2, 0, cx2, cy2, r2);
  grad2.addColorStop(0, `rgba(34,150,200,${0.025 + Math.sin(t * 0.0015 + 1) * 0.01})`);
  grad2.addColorStop(1, 'transparent');
  ctx.fillStyle = grad2;
  ctx.fillRect(0, 0, W, H);
}

let animT = 0;
function animate() {
  ctx.clearRect(0, 0, W, H);
  animT++;
  drawNebula(animT);
  drawConnections();
  particles.forEach(p => { p.update(); p.draw(); });
  requestAnimationFrame(animate);
}

function initParticles() {
  particles = [];
  const count = Math.min(Math.floor((W * H) / 8000), 160);
  for (let i = 0; i < count; i++) particles.push(new Particle());
}

window.addEventListener('resize', () => { resize(); initParticles(); });
window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
resize();
initParticles();
animate();

// ─── Navigation Scroll ───────────────────────
const nav = document.getElementById('nav');
let lastScroll = 0;
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  nav.classList.toggle('scrolled', y > 40);
  lastScroll = y;
});

// ─── Mobile Menu ─────────────────────────────
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobile-menu');
hamburger?.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});
document.querySelectorAll('.mobile-menu a').forEach(a => {
  a.addEventListener('click', () => mobileMenu.classList.remove('open'));
});

// ─── Counter Animation ────────────────────────
function animateCounter(el) {
  const target = parseInt(el.dataset.target);
  const duration = 2000;
  const start = performance.now();
  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(ease * target);
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ─── Intersection Observer for Animations ─────
const observerOpts = { threshold: 0.15 };
const fadeObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      fadeObserver.unobserve(entry.target);
    }
  });
}, observerOpts);

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.stat-num[data-target]').forEach(animateCounter);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

// Apply fade animations
document.querySelectorAll('.section-badge, .section-title, .section-sub, .mod-card, .ent-card, .testi-card, .feat-item, .info-card').forEach((el, i) => {
  el.classList.add('fade-up');
  el.style.transitionDelay = `${(i % 4) * 0.08}s`;
  fadeObserver.observe(el);
});

// Counter
document.querySelectorAll('.hero-stats').forEach(el => counterObserver.observe(el));

// ─── Smooth scroll for nav links ─────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// ─── Hero CTA pulse ──────────────────────────
document.getElementById('hero-cta')?.addEventListener('mouseenter', function () {
  this.style.transform = 'translateY(-3px) scale(1.02)';
});
document.getElementById('hero-cta')?.addEventListener('mouseleave', function () {
  this.style.transform = '';
});

// ─── Module cards tilt effect ─────────────────
document.querySelectorAll('.mod-card, .ent-card, .testi-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `translateY(-4px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

// ─── Integration node glow rotation ──────────
(function () {
  const nodes = document.querySelectorAll('.int-node');
  let active = 1;
  setInterval(() => {
    nodes.forEach(n => n.classList.remove('active'));
    nodes[active % nodes.length].classList.add('active');
    active++;
  }, 1800);
})();

// ─── Contact form submission ──────────────────
document.getElementById('contact-form')?.addEventListener('submit', e => {
  e.preventDefault();
  const btn = e.target.querySelector('button[type=submit]');
  const original = btn.querySelector('span:not(.btn-glow)').textContent;
  btn.querySelector('span:not(.btn-glow)').textContent = 'Gönderildi ✓';
  btn.style.background = 'linear-gradient(135deg, #16a34a, #15803d)';
  setTimeout(() => {
    btn.querySelector('span:not(.btn-glow)').textContent = original;
    btn.style.background = '';
  }, 3000);
});

// ─── Ticker duplicate for seamless loop ───────
(function () {
  const track = document.querySelector('.ticker-track');
  if (!track) return;
  const clone = track.cloneNode(true);
  track.parentElement.appendChild(clone);
})();

// ─── Orb node floating animation ─────────────
(function () {
  const labels = document.querySelectorAll('.orb-label');
  let t = 0;
  function floatLabels() {
    t += 0.02;
    labels.forEach((l, i) => {
      const offset = Math.sin(t + i * 1.5) * 6;
      l.style.transform = `translateY(${offset}px)`;
    });
    requestAnimationFrame(floatLabels);
  }
  floatLabels();
})();

// ─── Holographic scan line on sphere ─────────
(function () {
  const sphere = document.querySelector('.central-sphere');
  if (!sphere) return;
  const line = document.createElement('div');
  line.style.cssText = `
    position:absolute; left:0; right:0; height:2px;
    background: linear-gradient(90deg, transparent, rgba(139,92,246,0.4), transparent);
    pointer-events:none; z-index:10;
    animation: scanLine 3s ease-in-out infinite;
  `;
  sphere.appendChild(line);
  const style = document.createElement('style');
  style.textContent = `@keyframes scanLine { 0%{top:10%} 50%{top:85%} 100%{top:10%} }`;
  document.head.appendChild(style);
})();

// ─── Feature bar animations on scroll ─────────
const barObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.bar-fill').forEach(bar => {
        bar.style.animation = 'none';
        void bar.offsetHeight;
        bar.style.animation = '';
      });
    }
  });
}, { threshold: 0.3 });
document.querySelectorAll('.feat-item').forEach(el => barObserver.observe(el));

// ─── Live dashboard numbers ───────────────────
(function () {
  const stats = [
    { sel: '.mini-stat:nth-child(1) span', base: 23, suffix: ' Aktif Sözleşme' },
    { sel: '.mini-stat:nth-child(3) span', base: 96, suffix: ' Uyumluluk: %' }
  ];
  setInterval(() => {
    const el1 = document.querySelector('.mini-stat:nth-child(1) span');
    if (el1) {
      const v = 20 + Math.floor(Math.random() * 8);
      el1.textContent = `${v} Aktif Sözleşme`;
    }
  }, 4000);
})();

// ─── Cursor glow effect ───────────────────────
(function () {
  const glow = document.createElement('div');
  glow.style.cssText = `
    position:fixed; pointer-events:none; z-index:9999;
    width:400px; height:400px; border-radius:50%;
    background: radial-gradient(circle, rgba(139,92,246,0.06), transparent 70%);
    transform: translate(-50%,-50%);
    transition: left 0.1s, top 0.1s;
    mix-blend-mode: screen;
  `;
  document.body.appendChild(glow);
  window.addEventListener('mousemove', e => {
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
  });
})();

console.log('%cAURIVIA AI Legal OS — v2026', 'color:#8b5cf6;font-size:1.2rem;font-weight:bold;');
console.log('%cYapay Zekâ Hukuk İşletim Sistemi aktif.', 'color:#22d3ee;font-size:0.9rem;');
