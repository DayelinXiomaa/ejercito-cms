const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ARTIFACTS_DIR = 'C:\\Users\\coord\\.gemini\\antigravity\\brain\\14985ada-5244-4ca9-994d-4f1e30b09684';
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PROFILE_DIR = path.join(ARTIFACTS_DIR, 'scratch', 'edge_profile_cia_inst');
const DEBUG_PORT = 9444;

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
    await sleep(50);
    await this.send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x,
      y,
      button: 'left',
      clickCount: 1
    });
  }

  async captureScreenshot(filepath) {
    const res = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(filepath, Buffer.from(res.data, 'base64'));
    console.log(`Saved screenshot: ${path.basename(filepath)}`);
  }

  close() {
    if (this.ws) this.ws.close();
  }
}

async function main() {
  console.log('Starting Edge headless on port 9444...');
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

    // Dismiss attract mode with real mouse click at center (960, 540)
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

    // 2. Click Agrupamiento Antitanque 'Cazadores' N° 3 in III-DE organigrama
    const clickedCazadores = await client.eval(`
      (() => {
        const all = Array.from(document.querySelectorAll('*'));
        const leaf = all.find(el => el.children.length === 0 && (el.textContent.toUpperCase().includes('CAZADORES') || el.textContent.toUpperCase().includes('ANTITANQUE')));
        if (leaf) {
          const card = leaf.closest('.cursor-pointer') || leaf;
          card.click();
          return 'Clicked Cazadores leaf: ' + leaf.textContent.trim();
        }
        return 'Cazadores leaf not found';
      })()
    `);
    console.log('Step 2 (Cazadores):', clickedCazadores);
    await sleep(2500);

    // 3. Switch to Organigrama tab in Cazadores modal
    const clickedOrg = await client.eval(`
      (() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const orgBtn = btns.find(b => b.textContent.includes('Organigrama'));
        if (orgBtn) {
          orgBtn.click();
          return 'Clicked Organigrama tab: ' + orgBtn.textContent.trim();
        }
        return 'Organigrama button not found among: ' + btns.map(b => b.textContent.trim()).join(', ');
      })()
    `);
    console.log('Step 3 (Tab Organigrama):', clickedOrg);
    await sleep(2500);

    // 4. Click COMPAÑÍA DE INSTRUCCIÓN DE APOYO TÉCNICO N° 3
    const clickedCiaInst = await client.eval(`
      (() => {
        const all = Array.from(document.querySelectorAll('*'));
        const leaf = all.find(el => el.children.length === 0 && (
          el.textContent.toUpperCase().includes('INSTRUCCIÓN DE APOYO') ||
          el.textContent.toUpperCase().includes('INSTRUCCION DE APOYO') ||
          el.textContent.toUpperCase().includes('APOYO TÉCNICO N° 3') ||
          el.textContent.toUpperCase().includes('APOYO TECNICO N° 3')
        ));
        if (leaf) {
          const card = leaf.closest('.cursor-pointer') || leaf;
          card.click();
          return 'Clicked Cia Inst leaf: ' + leaf.textContent.trim();
        }
        return 'Cia Inst leaf not found';
      })()
    `);
    console.log('Step 4 (Cia Inst):', clickedCiaInst);
    await sleep(2500);

    // Verify modal state
    const modalStatus = await client.eval(`
      (() => {
        const modal = document.querySelector('.fixed.inset-0.z-50');
        if (!modal) return { open: false };
        return {
          open: true,
          h2: modal.querySelector('h2')?.innerText,
          textStart: modal.innerText.slice(0, 300)
        };
      })()
    `);
    console.log('Modal status:', JSON.stringify(modalStatus, null, 2));

    // Capture screenshots of all 7 slides!
    for (let s = 1; s <= 7; s++) {
      await client.captureScreenshot(path.join(ARTIFACTS_DIR, `cia_inst_slide_${s}.png`));
      console.log(`Captured slide ${s}`);
      // Send ArrowRight
      await client.eval(`
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', code: 'ArrowRight', bubbles: true }));
      `);
      await sleep(1200);
    }

    client.close();
  } catch (e) {
    console.error('Error during execution:', e);
  } finally {
    edge.kill();
    console.log('Edge process stopped.');
  }
}

main();
