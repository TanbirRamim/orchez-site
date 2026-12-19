// Puts the visitor's own system first: the get-it blocks and the "Your system" row.
// The static HTML is written for macOS, so nothing changes for Mac visitors or phones.
import { detectOs, heroActions } from '/assets/platforms.mjs';

const el = document.getElementById('platforms-data');
const os = detectOs(navigator);
if (el && os) {
  const data = JSON.parse(el.textContent);
  document.documentElement.setAttribute('data-os', os);
  document.querySelectorAll('.get[data-os]').forEach((block) => {
    if (block.getAttribute('data-os') === os) return;
    const id = block.querySelector('.command-text')?.id?.replace(/-cmd$/, '') || 'get';
    const tmp = document.createElement('div');
    tmp.innerHTML = heroActions(data, os, id);
    block.replaceWith(tmp.firstElementChild);
  });
  document.querySelectorAll(`.mx tr[data-os="${os}"]`).forEach((row) => {
    row.classList.add('is-you');
    const you = row.querySelector('.mx-you');
    if (you) you.hidden = false;
  });
  document.dispatchEvent(new CustomEvent('orchez:os', { detail: os }));
}
