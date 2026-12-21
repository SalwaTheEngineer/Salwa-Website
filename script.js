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
