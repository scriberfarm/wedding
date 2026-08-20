// IMPORTANT: Replace this with the groom's WhatsApp number in international format,
// digits only, e.g. 447123456789. Do not include +, spaces or dashes.
const GROOM_WHATSAPP_NUMBER = "";

const wedding = {
  couple: "Adeiye & David",
  date: "Saturday, 19 September 2026",
  time: "2:00 PM",
  venue: "Cofton Village Hall",
  address: "1 Village Hall Way, Cofton Hackett, Worcestershire B45 8PD, Birmingham"
};

// Soft decorative background
const particleContainer = document.getElementById('bgAnimation');
for (let i = 0; i < 18; i++) {
  const el = document.createElement('div');
  el.className = i % 4 === 0 ? 'heart-particle' : 'particle';
  if (i % 4 === 0) el.textContent = '♥';
  el.style.left = `${Math.random() * 100}%`;
  el.style.animationDelay = `${Math.random() * 14}s`;
  el.style.animationDuration = `${14 + Math.random() * 12}s`;
  if (el.className === 'particle') {
    const s = 4 + Math.random() * 9;
    el.style.width = `${s}px`;
    el.style.height = `${s}px`;
  }
  particleContainer.appendChild(el);
}

// Mobile menu
const menuToggle = document.getElementById('menuToggle');
const siteNav = document.getElementById('siteNav');
menuToggle.addEventListener('click', () => {
  const open = siteNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.textContent = open ? '×' : '☰';
});
siteNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  siteNav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.textContent = '☰';
}));

// Scroll reveal
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: .12 });
document.querySelectorAll('.reveal:not(.visible)').forEach(el => revealObserver.observe(el));

// Gallery lightbox
const galleryButtons = [...document.querySelectorAll('.gallery-item')];
const modal = document.getElementById('imageModal');
const modalImg = document.getElementById('modalImg');
let currentImageIndex = 0;

function showImage(index) {
  currentImageIndex = (index + galleryButtons.length) % galleryButtons.length;
  modalImg.src = galleryButtons[currentImageIndex].dataset.src;
}
function openModal(index) {
  showImage(index);
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}
galleryButtons.forEach((btn, i) => btn.addEventListener('click', () => openModal(i)));
document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('modalPrev').addEventListener('click', e => { e.stopPropagation(); showImage(currentImageIndex - 1); });
document.getElementById('modalNext').addEventListener('click', e => { e.stopPropagation(); showImage(currentImageIndex + 1); });
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => {
  if (!modal.classList.contains('open')) return;
  if (e.key === 'Escape') closeModal();
  if (e.key === 'ArrowLeft') showImage(currentImageIndex - 1);
  if (e.key === 'ArrowRight') showImage(currentImageIndex + 1);
});

// RSVP attendance-dependent fields
const attendanceRadios = document.querySelectorAll('input[name="attendance"]');
const attendanceOnly = document.querySelector('.attendance-only');
const guestsSelect = document.getElementById('guests');
const guestName = document.getElementById('guestName');
function syncAttendanceFields() {
  const attending = document.querySelector('input[name="attendance"]:checked').value === 'accept';
  attendanceOnly.classList.toggle('is-hidden', !attending);
  if (!attending) { guestsSelect.value = '1'; guestName.value = ''; }
}
attendanceRadios.forEach(r => r.addEventListener('change', syncAttendanceFields));
guestsSelect.addEventListener('change', () => {
  guestName.parentElement.classList.toggle('is-hidden', guestsSelect.value !== '2');
});
guestName.parentElement.classList.add('is-hidden');

const form = document.getElementById('rsvpForm');
const errorBox = document.getElementById('formError');
const resultSection = document.getElementById('invitationResult');
const canvas = document.getElementById('invitationCanvas');
const ctx = canvas.getContext('2d');
let currentRsvp = null;
let backgroundImage = new Image();
backgroundImage.src = 'images/bride1.jpg';

function getRsvpData() {
  return {
    name: document.getElementById('fullName').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    email: document.getElementById('email').value.trim(),
    attendance: document.querySelector('input[name="attendance"]:checked').value,
    guests: guestsSelect.value,
    guestName: guestName.value.trim(),
    message: document.getElementById('message').value.trim()
  };
}

function validateForm() {
  if (!form.checkValidity()) {
    form.reportValidity();
    errorBox.textContent = 'Please complete the required fields before continuing.';
    return false;
  }
  errorBox.textContent = '';
  return true;
}

function coverImage(img, x, y, w, h) {
  const ratio = Math.max(w / img.width, h / img.height);
  const nw = img.width * ratio;
  const nh = img.height * ratio;
  ctx.drawImage(img, x + (w - nw) / 2, y + (h - nh) / 2, nw, nh);
}

function drawCenteredText(text, y, font, color, maxWidth = 980) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.fillText(text, canvas.width / 2, y, maxWidth);
  ctx.restore();
}

function drawInvitation(data) {
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  ctx.fillStyle = '#f8f0e5';
  ctx.fillRect(0, 0, W, H);
  if (backgroundImage.complete && backgroundImage.naturalWidth) {
    ctx.save();
    ctx.globalAlpha = .16;
    coverImage(backgroundImage, 0, 0, W, H);
    ctx.restore();
  }
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, 'rgba(255,252,245,.80)');
  grad.addColorStop(.52, 'rgba(255,250,241,.93)');
  grad.addColorStop(1, 'rgba(241,225,208,.96)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Elegant double border
  ctx.strokeStyle = '#b99255'; ctx.lineWidth = 4; ctx.strokeRect(54,54,W-108,H-108);
  ctx.strokeStyle = 'rgba(95,46,47,.42)'; ctx.lineWidth = 1.5; ctx.strokeRect(76,76,W-152,H-152);

  ctx.fillStyle = '#5f2e2f';
  ctx.beginPath(); ctx.arc(W/2, 152, 5, 0, Math.PI*2); ctx.fill();
  ctx.strokeStyle = '#b99255'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(300,152); ctx.lineTo(560,152); ctx.moveTo(640,152); ctx.lineTo(900,152); ctx.stroke();

  drawCenteredText('A  W E D D I N G  C E L E B R A T I O N', 235, '600 25px Montserrat, Arial', '#8c5f59');
  drawCenteredText('Adeiye', 425, '400 132px "Cormorant Garamond", Georgia', '#5f2e2f');
  drawCenteredText('&', 535, '400 110px "Alex Brush", cursive', '#b99255');
  drawCenteredText('David', 650, '400 132px "Cormorant Garamond", Georgia', '#5f2e2f');
  drawCenteredText('JOYFULLY INVITE', 738, '600 23px Montserrat, Arial', '#8c5f59');
  drawCenteredText(data.name.toUpperCase(), 828, '600 45px "Cormorant Garamond", Georgia', '#3f1f20');
  if (data.attendance === 'accept' && data.guests === '2' && data.guestName) {
    drawCenteredText(`& ${data.guestName.toUpperCase()}`, 878, '500 32px "Cormorant Garamond", Georgia', '#5f2e2f');
  }
  drawCenteredText('to celebrate their wedding day', 945, 'italic 35px "Cormorant Garamond", Georgia', '#6f625a');

  ctx.strokeStyle = '#d2b783'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(350,1000); ctx.lineTo(850,1000); ctx.stroke();

  drawCenteredText('SATURDAY', 1070, '600 22px Montserrat, Arial', '#8c5f59');
  drawCenteredText('19 · SEPTEMBER · 2026', 1134, '500 42px "Cormorant Garamond", Georgia', '#5f2e2f');
  drawCenteredText('CEREMONY · 2:00 PM', 1193, '600 22px Montserrat, Arial', '#8c5f59');
  drawCenteredText('Cofton Village Hall', 1288, '600 37px "Cormorant Garamond", Georgia', '#3f1f20');
  drawCenteredText('1 Village Hall Way · Cofton Hackett · Worcestershire B45 8PD', 1338, '400 21px Montserrat, Arial', '#6f625a');
  drawCenteredText('Birmingham, United Kingdom', 1378, '400 21px Montserrat, Arial', '#6f625a');

  drawCenteredText(data.attendance === 'accept' ? 'We cannot wait to celebrate with you ♡' : 'With love, and hoping to celebrate together another time ♡', 1490, 'italic 29px "Cormorant Garamond", Georgia', '#8c5f59');
}

form.addEventListener('submit', e => {
  e.preventDefault();
  if (!validateForm()) return;
  currentRsvp = getRsvpData();
  if (backgroundImage.complete) drawInvitation(currentRsvp);
  else backgroundImage.onload = () => drawInvitation(currentRsvp);
  resultSection.hidden = false;
  resultSection.classList.add('visible');
  setTimeout(() => resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
});

document.getElementById('downloadCard').addEventListener('click', () => {
  if (!currentRsvp) return;
  const safeName = currentRsvp.name.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'guest';
  const link = document.createElement('a');
  link.download = `${safeName}-Adeiye-David-Wedding-Invitation.png`;
  link.href = canvas.toDataURL('image/png', 1);
  link.click();
});

function buildWhatsAppMessage(data) {
  const attendance = data.attendance === 'accept' ? 'Joyfully ACCEPTS' : 'Regretfully DECLINES';
  const lines = [
    `💍 *Wedding RSVP — ${wedding.couple}*`,
    '',
    `Guest: ${data.name}`,
    `Attendance: ${attendance}`,
    `Phone: ${data.phone}`
  ];
  if (data.email) lines.push(`Email: ${data.email}`);
  if (data.attendance === 'accept') {
    lines.push(`Number attending: ${data.guests}`);
    if (data.guestName) lines.push(`Second guest: ${data.guestName}`);
  }
  if (data.message) lines.push(`Message / notes: ${data.message}`);
  lines.push('', `Wedding: ${wedding.date} at ${wedding.time}`, `${wedding.venue}, ${wedding.address}`);
  return lines.join('\n');
}

document.getElementById('sendWhatsApp').addEventListener('click', () => {
  if (!currentRsvp) return;
  if (!GROOM_WHATSAPP_NUMBER) {
    alert('The groom’s WhatsApp number has not been added yet. Open script.js and set GROOM_WHATSAPP_NUMBER using international format, digits only.');
    return;
  }
  const message = encodeURIComponent(buildWhatsAppMessage(currentRsvp));
  window.open(`https://wa.me/${GROOM_WHATSAPP_NUMBER}?text=${message}`, '_blank', 'noopener');
});

document.getElementById('editRsvp').addEventListener('click', () => {
  document.getElementById('rsvp').scrollIntoView({ behavior: 'smooth' });
  document.getElementById('fullName').focus({ preventScroll: true });
});
