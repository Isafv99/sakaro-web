const NAVIDAD_ACTIVA = true;

(() => {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('is-scrolled', window.scrollY > 80);
  }, { passive: true });

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('is-active');
    navLinks.classList.toggle('is-open');
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('is-active');
      navLinks.classList.remove('is-open');
    });
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
})();

// Shopify cart integration — outside IIFE so state is global
window._sakaroCart = null;

window._sakaroSetupCart = function(ui) {
  if (window._sakaroCart) return;
  var carts = ui.components.cart;
  if (!carts || !carts[0]) return;
  window._sakaroCart = carts[0];

  function updateBadge() {
    var cart = window._sakaroCart;
    if (!cart || !cart.model || !cart.model.lineItems) return;
    var count = 0;
    cart.model.lineItems.forEach(function(item) { count += item.quantity; });
    var el = document.getElementById('cartCount');
    if (el) el.textContent = count;
  }

  updateBadge();
  setInterval(updateBadge, 800);
};

// Snowfall — controlled by NAVIDAD_ACTIVA
(() => {
  if (!NAVIDAD_ACTIVA) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  Object.assign(canvas.style, {
    position: 'fixed', top: '0', left: '0', width: '100%', height: '100%',
    pointerEvents: 'none', zIndex: '9999'
  });
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const count = window.innerWidth < 768 ? 10 : 25;
  const flakes = Array.from({ length: count }, () => makeFlake(true));

  function makeFlake(randomY) {
    return {
      x: Math.random() * canvas.width,
      y: randomY ? Math.random() * canvas.height : -20,
      r: 5 + Math.random() * 8,
      speed: 0.3 + Math.random() * 0.5,
      opacity: 0.3 + Math.random() * 0.4,
      sway: 20 + Math.random() * 20,
      phase: Math.random() * Math.PI * 2,
      freq: 0.003 + Math.random() * 0.004,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.01
    };
  }

  function drawSnowflake(x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.lineWidth = r * 0.12;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r);
      ctx.moveTo(0, -r * 0.5);
      ctx.lineTo(-r * 0.25, -r * 0.7);
      ctx.moveTo(0, -r * 0.5);
      ctx.lineTo(r * 0.25, -r * 0.7);
      ctx.stroke();
      ctx.rotate(Math.PI / 3);
    }
    ctx.restore();
  }

  let t = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    t++;
    for (const f of flakes) {
      f.y += f.speed;
      f.rot += f.rotSpeed;
      const dx = Math.sin(t * f.freq + f.phase) * f.sway;
      if (f.y > canvas.height + 20) Object.assign(f, makeFlake(false));
      ctx.globalAlpha = f.opacity;
      ctx.strokeStyle = f.opacity > 0.5 ? '#fff' : '#FDFAF6';
      drawSnowflake(f.x + dx, f.y, f.r, f.rot);
    }
    requestAnimationFrame(draw);
  }
  draw();
})();
