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
