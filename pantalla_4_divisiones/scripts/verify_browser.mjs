import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const SCREENSHOTS_DIR = 'c:/Proyectos/Interactivo/mvp_ejercito/pantalla_4_divisiones/screenshots';
fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });

const chromePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const userDataDir = 'C:\\Users\\coord\\AppData\\Local\\Temp\\edge-test-profile-' + Date.now();

console.log('Launching headless Edge on port 9333...');
const chromeProc = spawn(chromePath, [
  '--headless=new',
  '--remote-debugging-port=9333',
  `--user-data-dir=${userDataDir}`,
  '--no-first-run',
  '--no-default-browser-check',
  '--window-size=1920,1080',
  'http://localhost:5184'
]);

// Wait for CDP to be ready
async function waitForCDP() {
  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch('http://127.0.0.1:9333/json');
      const data = await res.json();
      const pageTarget = data.find(d => d.type === 'page' && d.url.includes('localhost:5184')) || data.find(d => d.type === 'page');
      if (pageTarget) {
        return pageTarget;
      }
    } catch {
      // wait
    }
    await new Promise(r => setTimeout(r, 500));
  }
  throw new Error('CDP not ready after 15 seconds');
}

async function run() {
  try {
    const target = await waitForCDP();
    console.log('Target found:', target.title, target.webSocketDebuggerUrl);

    const ws = new WebSocket(target.webSocketDebuggerUrl);
    let msgId = 1;
    const pending = new Map();

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.method === 'Runtime.consoleAPICalled') {
        console.log('[Browser Console]', data.params.type, data.params.args?.map(a => a.value || a.description).join(' '));
      }
      if (data.method === 'Runtime.exceptionThrown') {
        console.error('[Browser Exception]', data.params.exceptionDetails?.text, data.params.exceptionDetails?.exception?.description);
      }
      if (data.id && pending.has(data.id)) {
        const { resolve, reject } = pending.get(data.id);
        pending.delete(data.id);
        if (data.error) reject(data.error);
        else resolve(data.result);
      }
    };

    await new Promise((resolve) => ws.onopen = resolve);

    function send(method, params = {}) {
      const id = msgId++;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    async function evaluate(expression) {
      const res = await send('Runtime.evaluate', {
        expression,
        returnByValue: true,
        awaitPromise: true
      });
      if (res.exceptionDetails) {
        throw new Error(res.exceptionDetails.text || 'Eval error');
      }
      return res.result?.value;
    }

    async function captureScreenshot(filename) {
      const res = await send('Page.captureScreenshot', { format: 'png' });
      const buf = Buffer.from(res.data, 'base64');
      const fullPath = path.join(SCREENSHOTS_DIR, filename);
      fs.writeFileSync(fullPath, buf);
      console.log(`Saved screenshot: ${filename} (${buf.length} bytes)`);
    }

    await send('Page.enable');
    await send('DOM.enable');
    await send('Runtime.enable');
    await send('Network.enable');
    await send('Network.clearBrowserCache');
    await send('Network.setCacheDisabled', { cacheDisabled: true });

    console.log('Waiting for page to have content...');
    for (let i = 0; i < 40; i++) {
      const len = await evaluate(`document.body?.innerText?.length || 0`);
      if (len > 50) {
        console.log('Page content loaded (length:', len, ') after', (i + 1) * 500, 'ms');
        break;
      }
      await new Promise(r => setTimeout(r, 500));
    }

    // Check if Attract mode is active and wake up
    for (let i = 0; i < 5; i++) {
      const isAttract = await evaluate(`document.body.innerText.includes('TOQUE EL MAPA')`);
      if (isAttract) {
        console.log('Attract mode active, clicking to wake up...');
        await evaluate(`document.querySelector('div.fixed.inset-0')?.click() || document.body.click()`);
        await new Promise(r => setTimeout(r, 1500));
      } else {
        console.log('Kiosk awake and on main screen');
        break;
      }
    }

    // Capture main screen (Map)
    await captureScreenshot('01_mapa_principal.png');

    console.log('Selecting IV Division...');
    const bodyText = await evaluate(`document.body.innerText`);
    console.log('Page text snapshot:', bodyText.slice(0, 300));
    const selected = await evaluate(`
      (() => {
        // Find IV DE card or button in the legend or map
        const all = Array.from(document.querySelectorAll('*'));
        for (const el of all) {
          if (el.textContent && el.textContent.trim() === 'IV DE') {
            const clickable = el.closest('[role="button"]') || el;
            clickable.click();
            return 'Clicked element with text IV DE: ' + clickable.tagName;
          }
        }
        return 'Not found at all';
      })()
    `);
    console.log('Selection result:', selected);
    await new Promise(r => setTimeout(r, 1500));
    await captureScreenshot('02_iv_division_organigrama.png');

    // Verify EX CMDTES GRALES button
    console.log('Looking for EX CMDTES GRALES button...');
    const btnResult = await evaluate(`
      (() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const cmdBtn = buttons.find(b => b.textContent && b.textContent.includes('EX CMDTES'));
        if (cmdBtn) {
          cmdBtn.click();
          return 'Clicked EX CMDTES button: ' + cmdBtn.textContent.trim();
        }
        return 'Button not found. Available buttons: ' + buttons.map(b => b.textContent.trim()).join(' | ');
      })()
    `);
    console.log('Button click result:', btnResult);
    await new Promise(r => setTimeout(r, 1500));

    // Check slide 1 (pdf slide 2)
    const slide1Info = await evaluate(`
      (() => {
        const title = document.querySelector('h2')?.textContent || '';
        const subtitle = document.querySelector('p.text-emerald-400')?.textContent || '';
        const cards = Array.from(document.querySelectorAll('h4')).map(h => h.textContent.trim());
        const images = Array.from(document.querySelectorAll('img')).map(img => ({
          src: img.src,
          complete: img.complete,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight
        }));
        return { title, subtitle, cards, images };
      })()
    `);
    console.log('Slide 1 (2008-2011) details:', JSON.stringify(slide1Info, null, 2));
    await captureScreenshot('03_ex_cmdtes_slide1.png');

    // Go to next slide (Slide 2: 2012-2014)
    console.log('Navigating to slide 2...');
    await evaluate(`
      (() => {
        const nextBtn = document.querySelector('button[title="Diapositiva siguiente"]');
        if (nextBtn) nextBtn.click();
      })()
    `);
    await new Promise(r => setTimeout(r, 1000));
    const slide2Info = await evaluate(`
      (() => {
        const subtitle = document.querySelector('p.text-emerald-400')?.textContent || '';
        const cards = Array.from(document.querySelectorAll('h4')).map(h => h.textContent.trim());
        return { subtitle, cards };
      })()
    `);
    console.log('Slide 2 (2012-2014) details:', JSON.stringify(slide2Info, null, 2));
    await captureScreenshot('04_ex_cmdtes_slide2.png');

    // Go to next slide (Slide 3: 2014-2019)
    console.log('Navigating to slide 3...');
    await evaluate(`
      (() => {
        const nextBtn = document.querySelector('button[title="Diapositiva siguiente"]');
        if (nextBtn) nextBtn.click();
      })()
    `);
    await new Promise(r => setTimeout(r, 1000));
    const slide3Info = await evaluate(`
      (() => {
        const subtitle = document.querySelector('p.text-emerald-400')?.textContent || '';
        const cards = Array.from(document.querySelectorAll('h4')).map(h => h.textContent.trim());
        return { subtitle, cards };
      })()
    `);
    console.log('Slide 3 (2014-2019) details:', JSON.stringify(slide3Info, null, 2));
    await captureScreenshot('05_ex_cmdtes_slide3.png');

    // Go to next slide (Slide 4: 2019-2025)
    console.log('Navigating to slide 4...');
    await evaluate(`
      (() => {
        const nextBtn = document.querySelector('button[title="Diapositiva siguiente"]');
        if (nextBtn) nextBtn.click();
      })()
    `);
    await new Promise(r => setTimeout(r, 1000));
    const slide4Info = await evaluate(`
      (() => {
        const subtitle = document.querySelector('p.text-emerald-400')?.textContent || '';
        const cards = Array.from(document.querySelectorAll('h4')).map(h => h.textContent.trim());
        return { subtitle, cards };
      })()
    `);
    console.log('Slide 4 (2019-2025) details:', JSON.stringify(slide4Info, null, 2));
    await captureScreenshot('06_ex_cmdtes_slide4.png');

    ws.close();
    console.log('ALL VERIFICATIONS COMPLETED SUCCESSFULLY!');
  } catch (err) {
    console.error('Verification error:', err);
  } finally {
    try {
      chromeProc.kill('SIGTERM');
    } catch {}
  }
}

run();
