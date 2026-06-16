'use strict';

// ===== NAVBAR SCROLL =====
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

// ===== MOBILE MENU =====
const hamburger = document.querySelector('.hamburger');
const mobileMenu = document.querySelector('.mobile-menu');
const mobileLinks = mobileMenu.querySelectorAll('a');

hamburger.addEventListener('click', () => {
  const isOpen = hamburger.classList.toggle('open');
  mobileMenu.classList.toggle('open', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

mobileLinks.forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// ===== SMOOTH SCROLL WITH OFFSET =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 80;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

// ===== INTERSECTION OBSERVER — ANIMATE ON SCROLL =====
const animateEls = document.querySelectorAll('[data-animate]');
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

animateEls.forEach(el => observer.observe(el));

// ===== IMAGE FALLBACK =====
function handleImgError(img, fallbackEl) {
  if (!img) return;
  img.addEventListener('error', () => {
    img.style.display = 'none';
    if (fallbackEl) fallbackEl.style.display = 'flex';
  });
  // Also trigger if already errored (cached failed load)
  if (img.complete && img.naturalWidth === 0) {
    img.style.display = 'none';
    if (fallbackEl) fallbackEl.style.display = 'flex';
  }
}

const heroImg = document.getElementById('heroPhoto');
const heroFallback = document.getElementById('heroFallback');
const sobreImg = document.getElementById('sobrePhoto');
const sobreFallback = document.getElementById('sobreFallback');
handleImgError(heroImg, heroFallback);
handleImgError(sobreImg, sobreFallback);

// ===== CONTACT FORM =====
const form = document.getElementById('contactForm');
if (form) {
  const feedback = document.getElementById('formFeedback');

  function showError(input, msg) {
    const group = input.closest('.form-group');
    if (!group) return;
    group.classList.add('has-error');
    const errEl = group.querySelector('.error-msg');
    if (errEl) errEl.textContent = msg;
    input.classList.add('error');
  }

  function clearErrors() {
    form.querySelectorAll('.form-group').forEach(g => g.classList.remove('has-error'));
    form.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
    feedback.className = 'form-feedback';
    feedback.textContent = '';
  }

  function validate() {
    let valid = true;
    const nombre = form.querySelector('#nombre');
    const telefono = form.querySelector('#telefono');
    const mensaje = form.querySelector('#mensaje');
    const privacidad = form.querySelector('#privacidad');

    if (!nombre.value.trim()) {
      showError(nombre, 'El nombre es obligatorio.');
      valid = false;
    }
    if (!telefono.value.trim()) {
      showError(telefono, 'El teléfono es obligatorio.');
      valid = false;
    } else if (!/^[+\d\s\-()]{7,}$/.test(telefono.value.trim())) {
      showError(telefono, 'Introduce un teléfono válido.');
      valid = false;
    }
    if (!mensaje.value.trim()) {
      showError(mensaje, 'Cuéntanos tu situación para poder ayudarte.');
      valid = false;
    }
    if (!privacidad.checked) {
      showError(privacidad, 'Debes aceptar la política de privacidad.');
      valid = false;
    }
    return valid;
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    clearErrors();
    if (!validate()) return;

    const submitBtn = form.querySelector('.btn-submit');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando...';

    try {
      const data = new FormData(form);
      const res = await fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { 'Accept': 'application/json' }
      });

      if (res.ok) {
        feedback.className = 'form-feedback success';
        feedback.textContent = '¡Gracias! He recibido tu consulta. Te responderé en menos de 24 horas.';
        form.reset();
      } else {
        throw new Error('Server error');
      }
    } catch {
      // Fallback: open mailto
      const nombre = form.querySelector('#nombre').value;
      const telefono = form.querySelector('#telefono').value;
      const asunto = form.querySelector('#asunto').value;
      const mensaje = form.querySelector('#mensaje').value;
      const body = encodeURIComponent(`Nombre: ${nombre}\nTeléfono: ${telefono}\nAsunto: ${asunto}\n\n${mensaje}`);
      window.location.href = `mailto:miguelgomez@eix30abogados.com?subject=Consulta web&body=${body}`;

      feedback.className = 'form-feedback success';
      feedback.textContent = 'Se está abriendo tu cliente de correo. También puedes llamarme al 930 502 300.';
    }

    submitBtn.disabled = false;
    submitBtn.textContent = 'Enviar consulta gratuita';
    feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
}
