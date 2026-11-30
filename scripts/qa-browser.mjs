import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const chromePath = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const baseUrl = process.env.QA_BASE_URL || 'http://localhost:3000';
const debuggingPort = Number(process.env.QA_DEBUG_PORT || 9333);
const outputDir = await mkdtemp(path.join(os.tmpdir(), 'pymex-qa-'));
const chromeProfile = await mkdtemp(path.join(os.tmpdir(), 'pymex-chrome-'));

const chrome = spawn(chromePath, [
  '--headless=new',
  '--no-sandbox',
  '--disable-dev-shm-usage',
  '--disable-extensions',
  '--no-first-run',
  '--no-default-browser-check',
  `--remote-debugging-port=${debuggingPort}`,
  `--user-data-dir=${chromeProfile}`,
  'about:blank',
], { stdio: 'ignore', windowsHide: true });

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function pollJson(url, options) {
  let lastError;
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      const response = await fetch(url, options);
      if (response.ok) return response.json();
      lastError = new Error(`HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    await delay(100);
  }
  throw lastError;
}

class CdpClient {
  constructor(url) {
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
    this.socket = new WebSocket(url);
  }

  async connect() {
    await new Promise((resolve, reject) => {
      this.socket.addEventListener('open', resolve, { once: true });
      this.socket.addEventListener('error', reject, { once: true });
    });
    this.socket.addEventListener('message', event => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const pending = this.pending.get(message.id);
        if (!pending) return;
        this.pending.delete(message.id);
        if (message.error) pending.reject(new Error(message.error.message));
        else pending.resolve(message.result);
        return;
      }
      for (const listener of this.listeners.get(message.method) || []) listener(message.params);
    });
  }

  on(method, listener) {
    const listeners = this.listeners.get(method) || [];
    listeners.push(listener);
    this.listeners.set(method, listeners);
  }

  send(method, params = {}) {
    const id = this.nextId++;
    this.socket.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
  }

  close() {
    this.socket.close();
  }
}

const targets = await pollJson(`http://127.0.0.1:${debuggingPort}/json/list`);
const pageInfo = targets.find(target => target.type === 'page');
if (!pageInfo) throw new Error('Chrome no expuso una pestaña para la auditoría.');
const cdp = new CdpClient(pageInfo.webSocketDebuggerUrl);
await cdp.connect();
await Promise.all([
  cdp.send('Page.enable'),
  cdp.send('Runtime.enable'),
  cdp.send('Network.enable'),
  cdp.send('Log.enable'),
]);

const runtimeErrors = [];
const failedRequests = [];
const httpErrors = [];
cdp.on('Runtime.exceptionThrown', ({ exceptionDetails }) => {
  runtimeErrors.push(exceptionDetails.exception?.description || exceptionDetails.text);
});
cdp.on('Log.entryAdded', ({ entry }) => {
  if (entry.level === 'error') runtimeErrors.push(entry.text);
});
cdp.on('Network.loadingFailed', event => {
  if (!event.canceled) failedRequests.push(`${event.errorText}: ${event.blockedReason || event.type}`);
});
cdp.on('Network.responseReceived', ({ response }) => {
  if (response.status >= 400) httpErrors.push(`${response.status} ${response.url}`);
});

async function evaluate(expression) {
  const result = await cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result.value;
}

async function waitFor(expression, timeout = 12000) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeout) {
    if (await evaluate(expression)) return;
    await delay(100);
  }
  throw new Error(`Tiempo agotado esperando: ${expression}`);
}

async function navigate(url) {
  await cdp.send('Page.navigate', { url });
  await waitFor("document.readyState === 'complete'");
  await delay(800);
}

async function navigateInApp(route) {
  const pathname = `/${route}`;
  await evaluate(`(() => {
    history.pushState({}, '', ${JSON.stringify(pathname)});
    dispatchEvent(new PopStateEvent('popstate'));
  })()`);
  await waitFor(`location.pathname === ${JSON.stringify(pathname)}`);
  await delay(500);
}

async function setViewport(width, height, mobile) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile,
  });
}

async function login(email) {
  await navigate(`${baseUrl}/admin`);
  await evaluate("sessionStorage.clear(); localStorage.removeItem('pymex_sucursal_id')");
  await navigate(`${baseUrl}/admin`);
  const clicked = await evaluate(`(() => {
    const button = [...document.querySelectorAll('button')].find(item => item.textContent?.includes(${JSON.stringify(email)}));
    if (!button) return false;
    button.click();
    return true;
  })()`);
  if (!clicked) throw new Error(`No se encontró el acceso de prueba para ${email}.`);
  await waitFor("location.pathname !== '/admin' && !document.body.innerText.includes('Cargando sesión')", 15000);
  await delay(700);
}

async function auditPage(account, route, viewport) {
  await navigateInApp(route);
  const result = await evaluate(`(() => {
    const visible = element => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
    };
    const textForId = ids => ids.split(/\\s+/).map(id => document.getElementById(id)?.textContent?.trim() || '').join(' ').trim();
    const controls = [...document.querySelectorAll('button, a[href], input, select, textarea')].filter(visible);
    const anonymous = controls.filter(element => {
      const label = element.id ? document.querySelector('label[for="' + CSS.escape(element.id) + '"]')?.textContent?.trim() : '';
      const wrappingLabel = element.closest('label')?.textContent?.trim() || '';
      const name = element.getAttribute('aria-label') || textForId(element.getAttribute('aria-labelledby') || '') || label || wrappingLabel || element.getAttribute('title') || element.getAttribute('placeholder') || element.textContent?.trim();
      return !name;
    }).map(element => element.outerHTML.slice(0, 180));
    const ids = [...document.querySelectorAll('[id]')].map(element => element.id).filter(Boolean);
    const duplicateIds = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
    const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
    const overflowElements = [...document.querySelectorAll('body *')].filter(visible).filter(element => {
      const rect = element.getBoundingClientRect();
      return rect.left < -1 || rect.right > window.innerWidth + 1;
    }).slice(0, 8).map(element => ({ tag: element.tagName, className: String(element.className).slice(0, 100), rect: Math.round(element.getBoundingClientRect().right) }));
    const smallTargets = controls.filter(element => {
      const rect = element.getBoundingClientRect();
      return rect.width < 40 || rect.height < 40;
    }).slice(0, 20).map(element => ({ tag: element.tagName, text: (element.getAttribute('aria-label') || element.textContent || '').trim().slice(0, 60), width: Math.round(element.getBoundingClientRect().width), height: Math.round(element.getBoundingClientRect().height) }));
    return {
      title: document.querySelector('h1')?.textContent?.trim() || document.querySelector('h2')?.textContent?.trim() || '',
      permissionDenied: document.body.innerText.includes('No tienes permiso'),
      anonymous,
      duplicateIds,
      overflow,
      overflowElements,
      smallTargets,
    };
  })()`);
  return { account, route, viewport: viewport.name, ...result };
}

async function auditDialog(account, route, buttonText) {
  await navigateInApp(route);
  const opened = await evaluate(`(() => {
    const trigger = [...document.querySelectorAll('button')].find(button => button.textContent?.includes(${JSON.stringify(buttonText)}));
    if (!trigger) return false;
    trigger.focus();
    trigger.click();
    return true;
  })()`);
  if (!opened) return { account, route, buttonText, opened: false };
  await waitFor("Boolean(document.querySelector('[role=dialog]'))");
  await delay(200);
  const initialFocusInside = await evaluate("document.querySelector('[role=dialog]')?.contains(document.activeElement) || false");
  const focusStateBeforeTab = await evaluate(`(() => {
    const dialog = document.querySelector('[role=dialog]');
    const focusable = dialog?.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
    if (!focusable?.length) return { focused: false };
    const last = focusable[focusable.length - 1];
    last.focus();
    const describe = element => element ? { tag: element.tagName, text: (element.getAttribute('aria-label') || element.textContent || '').trim().slice(0, 60), type: element.getAttribute('type') } : null;
    return { focused: document.activeElement === last, last: describe(last), active: describe(document.activeElement) };
  })()`);
  if (focusStateBeforeTab.focused) {
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab' });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab' });
  }
  const tabWrapped = await evaluate(`(() => {
    const dialog = document.querySelector('[role=dialog]');
    const first = dialog?.querySelector('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
    return Boolean(first && document.activeElement === first);
  })()`);
  const tabState = await evaluate(`(() => {
    const dialog = document.querySelector('[role=dialog]');
    const first = dialog?.querySelector('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
    const describe = element => element ? { tag: element.tagName, text: (element.getAttribute('aria-label') || element.textContent || '').trim().slice(0, 60), type: element.getAttribute('type') } : null;
    return { first: describe(first), active: describe(document.activeElement) };
  })()`);
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape' });
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape' });
  await waitFor("!document.querySelector('[role=dialog]')");
  const focusReturned = await evaluate(`document.activeElement?.textContent?.includes(${JSON.stringify(buttonText)}) || false`);
  return { account, route, buttonText, opened, initialFocusInside, focusStateBeforeTab, tabWrapped, tabState, focusReturned };
}

async function screenshot(name) {
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const target = path.join(outputDir, `${name}.png`);
  await writeFile(target, Buffer.from(data, 'base64'));
}

const desktop = { name: 'desktop', width: 1440, height: 1000, mobile: false };
const tablet = { name: 'tablet', width: 768, height: 1024, mobile: true };
const mobile = { name: 'mobile', width: 390, height: 844, mobile: true };
const ownerRoutes = ['dashboard', 'inventario', 'catalogo', 'entradas', 'salidas', 'cotizaciones', 'facturas', 'caja', 'citas', 'sucursales', 'clientes', 'proveedores', 'reportes', 'miembros', 'empresa'];
const roleChecks = [
  { email: 'admin@test.com', routes: ['super'] },
  { email: 'dueno@test.com', routes: ownerRoutes },
  { email: 'ventas@test.com', routes: ['dashboard', 'catalogo', 'cotizaciones', 'facturas', 'clientes', 'inventario', 'reportes'] },
  { email: 'inventario@test.com', routes: ['dashboard', 'inventario', 'entradas', 'salidas', 'cotizaciones', 'facturas'] },
  { email: 'empleado@test.com', routes: ['dashboard', 'inventario', 'catalogo', 'cotizaciones', 'facturas', 'clientes', 'reportes'] },
];
const selectedRoleChecks = process.env.QA_ACCOUNT
  ? roleChecks.filter(role => role.email === process.env.QA_ACCOUNT)
  : roleChecks;

const audits = [];
const dialogChecks = [];
try {
  for (const role of selectedRoleChecks) {
    console.error(`Auditando ${role.email}…`);
    await setViewport(desktop.width, desktop.height, desktop.mobile);
    await login(role.email);
    for (const route of role.routes) {
      console.error(`  ${desktop.name}: /${route}`);
      audits.push(await auditPage(role.email, route, desktop));
    }
    if (role.email === 'dueno@test.com') {
      dialogChecks.push(await auditDialog(role.email, 'proveedores', 'Registrar proveedor'));
      for (const route of ownerRoutes) {
        await setViewport(tablet.width, tablet.height, tablet.mobile);
        console.error(`  ${tablet.name}: /${route}`);
        audits.push(await auditPage(role.email, route, tablet));
      }
      for (const route of ownerRoutes) {
        await setViewport(mobile.width, mobile.height, mobile.mobile);
        console.error(`  ${mobile.name}: /${route}`);
        audits.push(await auditPage(role.email, route, mobile));
      }
      for (const route of ['dashboard', 'inventario', 'catalogo', 'cotizaciones', 'facturas']) {
        await setViewport(mobile.width, mobile.height, mobile.mobile);
        await navigateInApp(route);
        await screenshot(`mobile-${route}`);
      }
      for (const route of ['cotizaciones', 'facturas']) {
        await setViewport(tablet.width, tablet.height, tablet.mobile);
        await navigateInApp(route);
        await screenshot(`tablet-${route}`);
      }
    }
    if (role.email === 'admin@test.com') {
      await setViewport(desktop.width, desktop.height, desktop.mobile);
      await navigateInApp('super');
      await screenshot('desktop-superadmin');
      dialogChecks.push(await auditDialog(role.email, 'super', 'Nueva empresa'));
    }
  }

  const report = {
    generatedAt: new Date().toISOString(),
    baseUrl,
    outputDir,
    totals: {
      pages: audits.length,
      overflow: audits.filter(item => item.overflow).length,
      pagesWithAnonymousControls: audits.filter(item => item.anonymous.length > 0).length,
      pagesWithDuplicateIds: audits.filter(item => item.duplicateIds.length > 0).length,
      runtimeErrors: runtimeErrors.length,
      failedRequests: failedRequests.length,
      httpErrors: httpErrors.length,
    },
    runtimeErrors: [...new Set(runtimeErrors)],
    failedRequests: [...new Set(failedRequests)],
    httpErrors: [...new Set(httpErrors)],
    dialogChecks,
    issues: audits.filter(item => item.overflow || item.anonymous.length || item.duplicateIds.length),
    permissions: audits.map(({ account, route, permissionDenied }) => ({ account, route, permissionDenied })),
  };
  await mkdir(outputDir, { recursive: true });
  await writeFile(path.join(outputDir, 'report.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({
    outputDir,
    totals: report.totals,
    runtimeErrors: report.runtimeErrors,
    failedRequests: report.failedRequests,
    httpErrors: report.httpErrors,
    dialogChecks,
  }, null, 2));
} finally {
  cdp.close();
  chrome.kill();
}
