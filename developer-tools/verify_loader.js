const fs = require('fs');
const index = fs.readFileSync('index.html', 'utf8');
const style = fs.readFileSync('style.css', 'utf8');
const main = fs.readFileSync('main.js', 'utf8');

console.log('--- CHECKING index.html ---');
console.log('Has #tok-loader-overlay:', index.includes('id="tok-loader-overlay"'));
console.log('Has tok-portal-ring:', index.includes('tok-portal-ring'));
console.log('Has tok-portal-cap:', index.includes('tok-portal-cap'));
console.log('Has tok-energy-ring:', index.includes('tok-energy-ring'));
console.log('Has tok-letter-t:', index.includes('tok-letter-t'));
console.log('Has tok-letter-o:', index.includes('tok-letter-o'));
console.log('Has tok-letter-k:', index.includes('tok-letter-k'));
console.log('Has tok-progress-fill:', index.includes('tok-progress-fill'));
console.log('Has immediate session check script:', index.includes('sessionStorage.getItem(\'tok_loader_viewed\')'));

console.log('\n--- CHECKING style.css ---');
console.log('Has html.tok-loader-done rule:', style.includes('html.tok-loader-done #tok-loader-overlay'));
console.log('Has body.tok-loader-active rule:', style.includes('body.tok-loader-active'));
console.log('Has tokOverlayFadeOut keyframe:', style.includes('@keyframes tokOverlayFadeOut'));
console.log('Has tokPortalSequence keyframe:', style.includes('@keyframes tokPortalSequence'));
console.log('Has tokSolidRevealTK keyframe:', style.includes('@keyframes tokSolidRevealTK'));
console.log('Has tokSolidRevealO keyframe:', style.includes('@keyframes tokSolidRevealO'));
console.log('Has tokRingSequence keyframe:', style.includes('@keyframes tokRingSequence'));
console.log('Has tokLogoGrow keyframe:', style.includes('@keyframes tokLogoGrow'));
console.log('Has tokLetterT keyframe:', style.includes('@keyframes tokLetterT'));
console.log('Has tokLetterK keyframe:', style.includes('@keyframes tokLetterK'));
console.log('Has mobile responsive query:', style.includes('@media (max-width: 480px)'));
console.log('Has prefers-reduced-motion query:', style.includes('@media (prefers-reduced-motion: reduce)'));

console.log('\n--- CHECKING main.js ---');
console.log('Has initTokLoadingScreen definition:', main.includes('function initTokLoadingScreen'));
console.log('DOMContentLoaded calls initTokLoadingScreen:', main.includes('initTokLoadingScreen();'));
console.log('Has sessionStorage viewed check:', main.includes('sessionStorage.getItem(\'tok_loader_viewed\')'));
console.log('Has 5400ms reveal timer:', main.includes('5400'));
console.log('Has 6200ms cleanup timer:', main.includes('6200'));

// Parse JS to ensure 0 syntax errors
try {
  require('./main.js');
  console.log('\nSUCCESS: main.js is valid JavaScript with 0 syntax errors!');
} catch (e) {
  // main.js uses DOM document so reference error is expected in pure node, check syntax
  if (e.name === 'ReferenceError' && e.message.includes('document')) {
    console.log('\nSUCCESS: main.js syntax parsed successfully (document reference is expected in Node)!');
  } else {
    console.error('Error parsing main.js:', e);
  }
}

