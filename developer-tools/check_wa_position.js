const fs = require('fs');

const files = [
  'index.html',
  'process.html',
  'contact/index.html',
  'services/index.html',
  'services/graphic-designing/index.html',
  'services/social-media-marketing/index.html',
  'services/performance-ads/index.html',
  'services/content-marketing/index.html',
  'services/web-development/index.html',
  'services/video-editing/index.html',
  'about/our-story/index.html',
  'about/our-approach/index.html',
  'about/why-choose-us/index.html',
  'about/our-creative-philosophy/index.html'
];

files.forEach(f => {
  const c = fs.readFileSync(f, 'utf8');
  const footerIdx = c.indexOf('</footer>');
  const waIdx = c.indexOf('floating_whatsapp_wrapper');
  if (waIdx !== -1) {
    console.log(`${f}: floating_whatsapp is ${waIdx < footerIdx ? 'BEFORE' : 'AFTER'} </footer>`);
  } else {
    console.log(`${f}: NO floating_whatsapp`);
  }
});
