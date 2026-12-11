const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ARTIFACTS_DIR = 'C:\\Users\\coord\\.gemini\\antigravity\\brain\\14985ada-5244-4ca9-994d-4f1e30b09684';
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PROFILE_DIR = path.join(ARTIFACTS_DIR, 'scratch', 'edge_profile_sexta_full');
const DEBUG_PORT = 9445;

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.ws = null;
    this.id = 1;
    this.pending = new Map();
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.onopen = () => resolve();
      this.ws.onerror = (e) => reject(e);
      this.ws.onmessage = (msg) => {
        const data = JSON.parse(msg.data);
        if (data.id && this.pending.has(data.id)) {
          const { res, rej } = this.pending.get(data.id);
          this.pending.delete(data.id);
          if (data.error) rej(data.error);
          else res(data.result);
        }
      };
    });
  }

  send(method, params = {}) {
    return new Promise((res, rej) => {
      const id = this.id++;
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expr) {
    const res = await this.send('Runtime.evaluate', {
      expression: expr,
      returnByValue: true,
      awaitPromise: true
    });
    return res.result ? res.result.value : null;
  }

  async clickAt(x, y) {
    await this.send('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x,
      y,
      button: 'left',
      clickCount: 1
    });
    await sleep(60);
    await this.send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x,
      y,
      button: 'left',
      clickCount: 1
    });
  }

  async captureScreenshot(filename) {
    const res = await this.send('Page.captureScreenshot', { format: 'png' });
    const buffer = Buffer.from(res.data, 'base64');
    const fullPath = path.join(ARTIFACTS_DIR, filename);
    fs.writeFileSync(fullPath, buffer);
    console.log(`Saved screenshot: ${fullPath} (${buffer.length} bytes)`);
    return fullPath;
  }

  close() {
    if (this.ws) {
      try { this.ws.close(); } catch(e) {}
    }
  }
}

async function run() {
  fs.mkdirSync(PROFILE_DIR, { recursive: true });

  const edge = spawn(EDGE_PATH, [
    `--remote-debugging-port=${DEBUG_PORT}`,
    `--user-data-dir=${PROFILE_DIR}`,
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--window-size=1920,1080',
    'http://localhost:5184'
  ]);

  await sleep(3500);

  try {
    const list = await fetchJson(`http://127.0.0.1:${DEBUG_PORT}/json/list`);
    const page = list.find(t => t.type === 'page' && t.url.includes('5184'));
    if (!page) throw new Error('No 5184 page found');

    const client = new CDPClient(page.webSocketDebuggerUrl);
    await client.connect();

    await client.send('Page.enable');
    await client.send('Runtime.enable');
    await client.send('DOM.enable');

    // Wait until React renders
    for (let i = 0; i < 20; i++) {
      const childCount = await client.eval(`document.getElementById('root')?.childElementCount || 0`);
      if (childCount > 0) break;
      await sleep(500);
    }
    await sleep(2500);

    // Dismiss attract mode with click at center (960, 540)
    console.log('Clicking center to dismiss attract screen...');
    await client.clickAt(960, 540);
    await sleep(2000);

    // 1. Click III DE
    const clickedIII = await client.eval(`
      (() => {
        const spans = Array.from(document.querySelectorAll('span'));
        const span = spans.find(s => s.textContent.trim() === 'III DE');
        if (span) {
          const card = span.closest('[role="button"]') || span.parentElement;
          if (card) {
            card.click();
            return 'Clicked III DE';
          }
        }
        return 'III DE not found';
      })()
    `);
    console.log('Step 1 (III DE):', clickedIII);
    await sleep(2500);

    // 2. Click 6ª BRIGADA Blindada in organigrama
    const clicked6Brigada = await client.eval(`
      (() => {
        const all = Array.from(document.querySelectorAll('*'));
        const leaf = all.find(el => el.children.length === 0 && (el.textContent.includes('6ª BRIGADA') || el.textContent.includes('6ª Brigada')));
        if (leaf) {
          const card = leaf.closest('.cursor-pointer') || leaf;
          card.click();
          return 'Clicked 6a Brigada leaf: ' + leaf.textContent.trim();
        }
        return '6a Brigada leaf not found';
      })()
    `);
    console.log('Step 2 (6a Brigada):', clicked6Brigada);
    await sleep(2500);

    // 3. Click "Ver Diapositivas" button or check if slide viewer opened
    const openedSlides = await client.eval(`
      (() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const slideBtn = btns.find(b => b.textContent.includes('Diapositiva') || b.textContent.includes('Ver'));
        if (slideBtn) {
          slideBtn.click();
          return 'Clicked slide button: ' + slideBtn.textContent.trim();
        }
        return 'Slide button not found or already in slides';
      })()
    `);
    console.log('Step 3 (Open slides):', openedSlides);
    await sleep(2500);

    // Now capture Slide 1 (Reseña Parte I)
    await client.captureScreenshot('sexta_brigada_full_slide_1.png');

    // Click Next Arrow for Slide 2 (Reseña Parte II)
    const clickNext = async () => {
      return await client.eval(`
        (() => {
          const btns = Array.from(document.querySelectorAll('button'));
          const nextBtn = btns.find(b => b.title && b.title.toLowerCase().includes('siguiente'));
          if (nextBtn) {
            nextBtn.click();
            return 'Clicked next';
          }
          // Try clicking right arrow icon parent
          const svg = document.querySelector('svg.lucide-chevron-right');
          if (svg) {
            const b = svg.closest('button');
            if (b) { b.click(); return 'Clicked chevron-right button'; }
          }
          return 'Next button not found';
        })()
      `);
    };

    console.log('Navigating to Slide 2...');
    await clickNext();
    await sleep(1500);
    await client.captureScreenshot('sexta_brigada_full_slide_2.png');

    console.log('Navigating to Slide 3...');
    await clickNext();
    await sleep(1500);
    await client.captureScreenshot('sexta_brigada_full_slide_3.png');

    console.log('Navigating to Slide 4 (Comandantes)...');
    await clickNext();
    await sleep(1500);
    await client.captureScreenshot('sexta_brigada_full_slide_4.png');

    // Check slide counter text
    const counterText = await client.eval(`
      (() => {
        const counter = document.querySelector('.bg-\\\\[\\\\#03140A\\\\\\/90\\\\]');
        return counter ? counter.textContent : 'Counter not found';
      })()
    `);
    console.log('Counter text:', counterText);

    client.close();
  } catch (err) {
    console.error('Error during verification:', err);
  } finally {
    edge.kill();
    console.log('Finished execution.');
  }
}

run();

