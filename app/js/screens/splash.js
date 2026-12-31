import { go } from '../nav.js';

/* activity_main_splash.xml
   iv_activity (match/match) + svga_activity (match/match) + tv_skip:
   mt 56dp · me 12dp · padding 11/7 · أبيض · radius 16dp · black_transparent_30 · gone حتى يظهر الفيديو */
export default {
  html: () => `
    <div class="splash">
      <div class="splash-media"></div>
      <div class="splash-wordmark">KIYO</div>
      <button class="skip" data-skip>تخطي</button>
    </div>`,
  mount(root) {
    let done = false;
    const next = () => { if (!done) { done = true; go('login', {}, { replace: true }); } };
    const skip = root.querySelector('[data-skip]');
    skip.addEventListener('click', next);
    setTimeout(() => skip.classList.add('on'), 900);
    setTimeout(next, 2200);
  }
};
