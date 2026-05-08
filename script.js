/* ============================================
   CyberSecurity Hub - Main JavaScript
   Handles: Password Checker, Quiz, UI Effects
   ============================================ */

"use strict";

// ── NAVBAR SCROLL EFFECT ──
document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.cyber-nav');
  if (nav) {
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 40);
    });
  }

  // Highlight active nav link
  const links = document.querySelectorAll('.nav-link');
  const current = window.location.pathname.split('/').pop() || 'index.html';
  links.forEach(link => {
    const href = link.getAttribute('href');
    if (href === current || (current === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  // Init page-specific modules
  if (document.getElementById('password-input'))  initPasswordChecker();
  if (document.getElementById('quiz-form'))       initQuiz();
  if (document.getElementById('matrix-canvas'))   initMatrix();
  if (document.querySelector('.counter-num'))     initCounters();
});

/* ============================================
   MATRIX RAIN CANVAS
   ============================================ */
function initMatrix() {
  const canvas = document.getElementById('matrix-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let cols, drops;
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*<>?![]{}';

  function resize() {
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    cols  = Math.floor(canvas.width / 16);
    drops = Array(cols).fill(1);
  }

  resize();
  window.addEventListener('resize', resize);

  function draw() {
    ctx.fillStyle = 'rgba(3,8,8,0.05)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#00ff88';
    ctx.font = '13px Share Tech Mono, monospace';
    drops.forEach((y, i) => {
      const ch = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillText(ch, i * 16, y * 16);
      if (y * 16 > canvas.height && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    });
  }

  setInterval(draw, 55);
}

/* ============================================
   ANIMATED COUNTERS
   ============================================ */
function initCounters() {
  const counters = document.querySelectorAll('.counter-num[data-target]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.getAttribute('data-target'));
      const suffix = el.getAttribute('data-suffix') || '';
      let start = 0;
      const step = target / 60;
      const timer = setInterval(() => {
        start += step;
        if (start >= target) { el.textContent = target.toLocaleString() + suffix; clearInterval(timer); }
        else { el.textContent = Math.floor(start).toLocaleString() + suffix; }
      }, 20);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}

/* ============================================
   PASSWORD STRENGTH CHECKER
   ============================================ */
function initPasswordChecker() {
  const input      = document.getElementById('password-input');
  const toggleBtn  = document.getElementById('toggle-pw');
  const strengthBar = document.getElementById('strength-bar');
  const strengthLabel = document.getElementById('strength-label');
  const alertBox   = document.getElementById('pw-alert');
  const checkItems = {
    length:    document.getElementById('chk-length'),
    upper:     document.getElementById('chk-upper'),
    number:    document.getElementById('chk-number'),
    special:   document.getElementById('chk-special'),
  };

  /* Toggle password visibility */
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const isText = input.type === 'text';
      input.type = isText ? 'password' : 'text';
      toggleBtn.textContent = isText ? '👁' : '🙈';
    });
  }

  /* Real-time check on every keystroke */
  input.addEventListener('input', () => evaluatePassword(input.value));

  function evaluatePassword(pw) {
    const checks = {
      length:  pw.length >= 8,
      upper:   /[A-Z]/.test(pw),
      number:  /[0-9]/.test(pw),
      special: /[^a-zA-Z0-9]/.test(pw),
    };

    // Update checklist UI
    Object.keys(checks).forEach(key => {
      const el = checkItems[key];
      if (!el) return;
      el.classList.toggle('passed', checks[key]);
      el.querySelector('.check-icon').textContent = checks[key] ? '✓' : '✗';
    });

    const score = Object.values(checks).filter(Boolean).length;

    // Determine level
    let level, color, percent;
    if      (pw.length === 0)  { level = '';            color = 'transparent'; percent = 0; }
    else if (score <= 1)       { level = 'Weak';        color = '#ff2244';     percent = 25; }
    else if (score === 2)      { level = 'Medium';      color = '#ffe600';     percent = 50; }
    else if (score === 3)      { level = 'Strong';      color = '#ff8c00';     percent = 75; }
    else                       { level = 'Very Strong'; color = '#00ff88';     percent = 100; }

    // Update bar
    strengthBar.style.width           = percent + '%';
    strengthBar.style.backgroundColor = color;
    strengthBar.style.color           = color;
    strengthLabel.textContent         = level;
    strengthLabel.style.color         = color;

    // Alert message
    if (pw.length === 0) {
      alertBox.style.display = 'none';
    } else if (score <= 2) {
      alertBox.className = 'cyber-alert alert-danger';
      alertBox.innerHTML = '⚠ This password is vulnerable! Add uppercase, numbers & special characters.';
      alertBox.style.display = 'block';
    } else {
      alertBox.className = 'cyber-alert alert-success';
      alertBox.innerHTML = '✔ This password is secure! Keep it safe and never share it.';
      alertBox.style.display = 'block';
    }
  }

  /* Trigger on button click too */
  const checkBtn = document.getElementById('check-btn');
  if (checkBtn) {
    checkBtn.addEventListener('click', () => evaluatePassword(input.value));
  }
}

/* ============================================
   PHISHING QUIZ
   ============================================ */
const QUIZ_ANSWERS = {
  q1: 'b',   // support@paypa1-secure.net
  q2: 'c',   // Do not click, report it
  q3: 'a',   // http://amaz0n-deals.net
  q4: 'b',   // No – the URL looks spoofed
  q5: 'c',   // Sender uses official domain
  q6: 'b',   // No, never open unknown attachments
};

function initQuiz() {
  const form      = document.getElementById('quiz-form');
  const submitBtn = document.getElementById('submit-quiz');
  const scoreBox  = document.getElementById('score-display');

  // Option click → select visually
  document.querySelectorAll('.option-label').forEach(label => {
    label.addEventListener('click', () => {
      const name = label.querySelector('input').getAttribute('name');
      document.querySelectorAll(`input[name="${name}"]`).forEach(inp => {
        inp.closest('.option-label').classList.remove('selected');
      });
      label.classList.add('selected');
      label.querySelector('input').checked = true;
    });
  });

  submitBtn.addEventListener('click', () => {
    let score = 0;
    let unanswered = false;

    Object.keys(QUIZ_ANSWERS).forEach(qName => {
      const selected = form.querySelector(`input[name="${qName}"]:checked`);
      if (!selected) { unanswered = true; return; }
      if (selected.value === QUIZ_ANSWERS[qName]) score++;
    });

    if (unanswered) {
      showCyberAlert('Please answer all questions before submitting!', 'warn');
      return;
    }

    // Show score bar
    scoreBox.style.display = 'block';
    document.getElementById('score-value').textContent = score;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Quiz Submitted';

    // Scroll to score
    scoreBox.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Show modal
    const modal     = new bootstrap.Modal(document.getElementById('resultModal'));
    const emoji     = document.getElementById('result-emoji');
    const msg       = document.getElementById('result-msg');
    const sub       = document.getElementById('result-sub');

    if (score >= 5) {
      emoji.textContent = '🛡️';
      msg.textContent   = 'Excellent! You\'re Cyber-Safe!';
      sub.textContent   = `Score: ${score}/6 — Outstanding security awareness!`;
      msg.style.color   = '#00ff88';
    } else if (score >= 3) {
      emoji.textContent = '🔒';
      msg.textContent   = 'Good Job! Keep Learning!';
      sub.textContent   = `Score: ${score}/6 — Solid foundation, keep improving.`;
      msg.style.color   = '#ffe600';
    } else {
      emoji.textContent = '⚠️';
      msg.textContent   = 'Need Improvement! Study Awareness Tips!';
      sub.textContent   = `Score: ${score}/6 — Visit our Awareness page to learn more.`;
      msg.style.color   = '#ff2244';
    }

    setTimeout(() => modal.show(), 400);
  });

  // Reset quiz
  const resetBtn = document.getElementById('reset-quiz');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      document.querySelectorAll('.option-label').forEach(l => l.classList.remove('selected'));
      scoreBox.style.display = 'none';
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Quiz';
    });
  }
}

/* ============================================
   UTILITY: Simple toast alert (non-Bootstrap)
   ============================================ */
function showCyberAlert(message, type = 'info') {
  const existing = document.getElementById('cyber-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'cyber-toast';
  const bg = type === 'warn' ? 'rgba(255,230,0,0.1)' : 'rgba(0,255,136,0.1)';
  const bc = type === 'warn' ? '#ffe600' : '#00ff88';
  toast.style.cssText = `
    position:fixed; bottom:2rem; right:2rem; z-index:9999;
    background:${bg}; border:1px solid ${bc}; color:${bc};
    font-family:'Share Tech Mono',monospace; font-size:0.82rem;
    padding:0.85rem 1.25rem; letter-spacing:0.05em;
    animation:slideIn 0.3s ease;
  `;
  toast.textContent = '⚠ ' + message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

/* ── Smooth reveal on scroll ── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity  = '1';
      entry.target.style.transform = 'translateY(0)';
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.cyber-card, .question-card, .tip-card').forEach(el => {
  el.style.opacity   = '0';
  el.style.transform = 'translateY(24px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  revealObserver.observe(el);
});
