const switches = document.querySelectorAll('.switcher,.comparison');
function positionPills() {
  switches.forEach(group => {
    const active = group.querySelector('button[aria-pressed="true"]');
    if (!active) return;
    group.style.setProperty('--pill-x', `${active.offsetLeft}px`);
    group.style.setProperty('--pill-width', `${active.offsetWidth}px`);
  });
}
switches.forEach(group => {
  const observer = new MutationObserver(positionPills);
  group.querySelectorAll('button').forEach(button => observer.observe(button, { attributes: true, attributeFilter: ['aria-pressed'] }));
});
window.addEventListener('resize', positionPills);
document.fonts.ready.then(positionPills);
positionPills();
const previewImage = document.querySelector('.scene');
let transitionTimer;
new MutationObserver(() => {
  previewImage.classList.add('is-changing');
  clearTimeout(transitionTimer);
  transitionTimer = setTimeout(() => previewImage.classList.remove('is-changing'), 180);
}).observe(previewImage, { attributes: true, attributeFilter: ['src'] });
