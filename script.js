const phoneScreen = document.querySelector('.phone-screen');
const phonePhoto = document.querySelector('.phone-photo');
const phoneCaught = document.querySelector('.phone-caught');
const phoneBack = document.querySelector('.phone-caught-back');

function setCaught(isCaught) {
  phoneScreen.classList.toggle('is-caught', isCaught);
  phoneCaught.inert = !isCaught;
  (isCaught ? phoneBack : phonePhoto).focus({ preventScroll: true });
}

phonePhoto.addEventListener('click', () => setCaught(true));
phoneBack.addEventListener('click', () => setCaught(false));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && phoneScreen.classList.contains('is-caught')) {
    setCaught(false);
  }
});

// The Jinn laptop opens as the page scrolls down and closes on the way back up
const lapSection = document.querySelector('.lap');
const lapLid = document.querySelector('.lap-lid');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function setLid() {
  if (reducedMotion.matches) {
    lapLid.style.removeProperty('--lid');
    return;
  }
  const rect = lapSection.getBoundingClientRect();
  const travelled = window.innerHeight * 0.5 - rect.top;
  const progress = Math.min(Math.max(travelled / (rect.height - window.innerHeight * 0.75), 0), 1);
  // -90deg is shut, 12deg is leaning back, fully open
  lapLid.style.setProperty('--lid', `${-90 + progress * 102}deg`);
}

window.addEventListener('scroll', setLid, { passive: true });
window.addEventListener('resize', setLid);
reducedMotion.addEventListener('change', setLid);
setLid();

// Umrah VR behind-the-scenes gallery
(function () {
  var dialog = document.getElementById('umrah-bts');
  var open = document.querySelector('.bts-open');
  if (!dialog || !open || typeof dialog.showModal !== 'function') return;
  open.addEventListener('click', function () { dialog.showModal(); });
  dialog.querySelector('.bts-close').addEventListener('click', function () { dialog.close(); });
  // Click on the backdrop closes it
  dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
  // Stop any playing video when it closes
  dialog.addEventListener('close', function () {
    dialog.querySelectorAll('video').forEach(function (v) { v.pause(); });
  });
})();

// Quote form: opens the visitor's email app with the message filled in
(function () {
  const CONTACT_EMAIL = 'SalwaTheEngineer@gmail.com';
  const form = document.querySelector('.contact-form');
  if (!form) return;
  const details = form.elements.details;
  const error = form.querySelector('.contact-error');
  const note = form.querySelector('.contact-note');

  details.addEventListener('input', () => { error.hidden = true; });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!details.value.trim()) {
      error.hidden = false;
      details.focus();
      return;
    }
    const data = new FormData(form);
    const services = data.getAll('service').join(', ');
    const name = data.get('name').trim();
    const subject = 'Quote request' + (services ? ': ' + services : '');
    const body = 'Hi Salwa,\r\n\r\n'
      + (services ? 'I need: ' + services + '\r\n\r\n' : '')
      + details.value.trim().replace(/\r?\n/g, '\r\n')
      + (name ? '\r\n\r\n' + name : '');
    window.location.href = 'mailto:' + CONTACT_EMAIL
      + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    note.textContent = 'Press send in your email app to finish. If nothing opened, email me at ' + CONTACT_EMAIL + '.';
  });

  const copy = document.querySelector('.contact-copy');
  if (navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', () => {
      navigator.clipboard.writeText(CONTACT_EMAIL).then(() => {
        copy.textContent = 'Copied';
        setTimeout(() => { copy.textContent = 'Copy email address'; }, 2000);
      }, () => { copy.textContent = 'Couldn\u2019t copy'; });
    });
  }
})();
