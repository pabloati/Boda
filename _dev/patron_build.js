// Renders assets/patron-historia.svg (a 400 x 200 tile) to a PNG three times as fine, the
// picture the page uses as the background of «Nuestra historia» (css/styles.css, .historia).
// Run it when the SVG changes, with the page served on port 8000 and Playwright at hand
// (see CLAUDE.md, in a scratch folder):
//   NODE_PATH=<scratch>/node_modules node _dev/patron_build.js <scratch>/patron.png
//   python3 -c "from PIL import Image; Image.open('<scratch>/patron.png').convert('RGB').save('assets/patron-historia.webp', 'WEBP', quality=85, method=6)"
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 400, height: 200 }, deviceScaleFactor: 3 });
  await p.setContent('<style>html,body{margin:0;background:transparent}img{display:block;width:400px;height:200px}</style><img src="http://localhost:8000/assets/patron-historia.svg">');
  await p.waitForFunction(() => document.images[0].complete && document.images[0].naturalWidth > 0);
  await p.screenshot({ path: process.argv[2], omitBackground: true, clip: { x: 0, y: 0, width: 400, height: 200 } });
  await b.close();
})();
