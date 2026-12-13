import { createServer } from "node:http";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import path from "node:path";
import os from "node:os";
import ts from "typescript";
import {mkdtemp,readFile,readdir,rm} from "node:fs/promises";
import postcss from "postcss";
import { loadPlan, npm, runPaths, sourceHash, writeJson } from "./ds-run.mjs";

const nextError = /id=["']__next_error__|data-nextjs-dialog|<template\b[^>]*\bdata-dgst=/i;

function contrastChecks(values) {
  const pairs = [["foreground", "surface"], ["secondaryText", "surface"],
    ["buttonText", "primary"], ["buttonText", "accent"],
    ["strongSuccess", "success"], ["warningText", "warning"], ["strongDanger", "danger"]];
  function luminance(value) {
    const hex = value?.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1];
    if (!hex) return null;
    const channels = hex.length === 3 ? [...hex].map(char => char + char) : hex.match(/../g);
    return channels.reduce((sum, channel, index) => {
      const color = parseInt(channel, 16) / 255;
      return sum + [0.2126, 0.7152, 0.0722][index] * (color <= 0.04045 ? color / 12.92 : ((color + 0.055) / 1.055) ** 2.4);
    }, 0);
  }
  return pairs.map(([foreground, background]) => {
    const text = values[foreground];
    const surface = values[background];
    const a = luminance(text?.value);
    const b = luminance(surface?.value);
    const ratio = a === null || b === null ? null : (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    return { foreground: text ?? null, background: surface ?? null, ratio, passed: ratio !== null && ratio >= 4.5 };
  });
}

async function verifyNasrDemo(request) {
  async function page(route, expected, headers = {}) {
    const response = await request(route, { headers });
    const markup = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
    if (!response.ok || nextError.test(markup) || !markup.includes(expected)) {
      throw new Error(`Nasr demo check failed at ${route} (HTTP ${response.status}): expected ${expected}`);
    }
    return markup;
  }
  await page("/starter", "ورود با حساب آموزشی");
  const guarded = await request("/dashboard");
  if (guarded.status !== 307 || guarded.headers.get("location") !== "/starter" ||
      (await request("/api/session-check")).status !== 401) throw new Error("Nasr dashboard must require a demo session");

  const entry = await request("/login/start", { method: "POST" });
  const cookie = entry.headers.getSetCookie().find((value) => value.startsWith("nasr-demo-session="))?.split(";")[0];
  if (entry.status !== 303 || entry.headers.get("location") !== "/dashboard" || !cookie) {
    throw new Error("Nasr demo login did not create a session");
  }
  const headers = { cookie };
  if ((await request("/api/session-check", { headers })).status !== 204) throw new Error("Nasr demo session was not recognized");
  await page("/dashboard", "داشبورد مدیریت", headers);
  const users = await page("/dashboard/users", "آزاده نمونه", headers);
  const detail = users.match(/href="(\/dashboard\/users\/[a-f0-9-]{36})"/)?.[1];
  if (!detail) throw new Error("Nasr demo users list has no detail link");
  await page(detail, "جزئیات کاربر", headers);
  await page("/dashboard/users/new", "ثبت کاربر", headers);
  await page("/dashboard/roles", "مدیر نمونه", headers);
  const logoutPage = await page("/signout", "تأیید خروج", headers);
  const csrf = logoutPage.match(/<input\b(?=[^>]*\bname="csrf")(?=[^>]*\bvalue="([^"]+)")[^>]*>/)?.[1];
  if (!csrf) throw new Error("Nasr demo logout form has no CSRF value");
  if ((await request("/logout", { method: "POST", headers, body: new URLSearchParams({ csrf: "invalid" }) })).status !== 403) {
    throw new Error("Nasr demo logout accepted an invalid CSRF value");
  }
  const exit = await request("/logout", { method: "POST", headers, body: new URLSearchParams({ csrf }) });
  if (exit.status !== 303 || exit.headers.get("location") !== "/" ||
      (await request("/api/session-check", { headers })).status !== 401) throw new Error("Nasr demo logout did not end the session");
  return ["/", "/starter", "/gallery", "/dashboard", "/dashboard/users", "/dashboard/users/[id]", "/dashboard/users/new", "/dashboard/roles", "/signout"];
}

async function withSocket(gallery, check) {
  const server = spawn(process.execPath, [
    path.join(gallery, "node_modules", "next", "dist", "bin", "next"),
    "start", "--hostname", "127.0.0.1", "--port", "0",
  ], { cwd: gallery, stdio: ["ignore", "pipe", "pipe"] });
  let output = "";
  let spawnError;
  server.on("error", (error) => { spawnError = error; });
  for (const stream of [server.stdout, server.stderr]) stream.on("data", (chunk) => { output += chunk; });
  let connectionError;
  const deadline = Date.now() + 30_000;
  try {
    while (Date.now() < deadline) {
      if (spawnError) throw spawnError;
      if (server.exitCode !== null) throw new Error(`Next.js exited: ${output.trim()}`);
      const port = output.match(/Local:\s+http:\/\/[^:\s]+:(\d+)/)?.[1];
      if (port && port !== "0") {
        const origin = `http://127.0.0.1:${port}`;
        const request = (route, options = {}) => fetch(new URL(route, origin), {
          signal: AbortSignal.timeout(5000), redirect: "manual", ...options,
        });
        const response = await request("/gallery").catch((error) => {
          connectionError = error.cause ?? error;
        });
        if (response) {
          await response.body?.cancel();
          return await check(request, origin);
        }
      }
      await delay(100);
    }
    throw new Error(`Next.js did not respond on loopback${connectionError ? ` (${connectionError.message})` : ""}: ${output.trim()}`);
  } finally {
    if (server.pid && server.exitCode === null && server.signalCode === null) {
      const exit = once(server, "exit");
      server.kill();
      await exit;
    }
  }
}

async function withoutSocket(gallery, check) {
  const require = createRequire(path.join(gallery, "package.json"));
  const next = require("next");
  // Use the pinned Next.js build and its request/response transport without opening a listening port.
  const { createRequestResponseMocks } = require("next/dist/server/lib/mock-request");
  const host = "localhost:3000";
  const app = next({ dir: gallery, dev: false, hostname: "localhost", port: 3000, httpServer: createServer() });
  await app.prepare();
  try {
    const handle = app.getRequestHandler();
    return await check(async (url, { method = "GET", headers = {}, body } = {}) => {
      const { req, res } = createRequestResponseMocks({
        url, method, headers: {
          host, ...headers,
          ...(body && { "content-type": "application/x-www-form-urlencoded" }),
        },
      });
      if (body) req.push(body.toString());
      req.push(null);
      await handle(req, res);
      await res.hasStreamed;
      const responseHeaders = new Headers();
      for (const [name, values] of Object.entries(res.getHeaders())) {
        for (const value of [].concat(values)) responseHeaders.append(name, String(value));
      }
      return {
        headers: responseHeaders, status: res.statusCode,
        ok: res.statusCode >= 200 && res.statusCode < 300,
        text: async () => Buffer.concat(res.buffers).toString("utf8"),
      };
    });
  } finally {
    await app.close();
  }
}

async function checkControls(directory) {
  const violations = [];
  for (const entry of await readdir(directory, {withFileTypes:true})) {
    const file = path.join(directory,entry.name);
    if (entry.isDirectory()) violations.push(...await checkControls(file));
    else if (file.endsWith(".css")) {
      postcss.parse(await readFile(file,"utf8"), {from:file}).walkDecls(declaration => {
        if (hasLiteralColor(declaration.prop, declaration.value)) {
          violations.push(file+":"+declaration.source.start.line+" literal color in "+declaration.prop);
        }
        if (hasPhysicalDirection(declaration.prop, declaration.value)) {
          violations.push(file+":"+declaration.source.start.line+" physical direction in "+declaration.prop);
        }
      });
    } else if (file.endsWith(".tsx") || file.endsWith(".ts")) {
      const source = ts.createSourceFile(file,await readFile(file,"utf8"),ts.ScriptTarget.Latest,true);
      function visit(node) {
        if (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) {
          const tag = node.tagName.getText(source);
          if (["select","input","button","textarea","a"].includes(tag)) {
            const {line} = source.getLineAndCharacterOfPosition(node.getStart(source));
            violations.push(file+":"+(line+1)+" raw <"+tag+">");
          }
        }
        if (ts.isPropertyAssignment(node) && ts.isStringLiteralLike(node.initializer) &&
          hasLiteralColor(node.name.getText(source).replace(/^['"]|['"]$/g,""), node.initializer.text)) {
          violations.push(file+":"+(source.getLineAndCharacterOfPosition(node.getStart(source)).line+1)+" literal JSX style color");
        }
        if (ts.isPropertyAssignment(node) && ts.isStringLiteralLike(node.initializer) &&
          hasPhysicalDirection(node.name.getText(source).replace(/^['"]|['"]$/g,""), node.initializer.text)) {
          violations.push(file+":"+(source.getLineAndCharacterOfPosition(node.getStart(source)).line+1)+" physical direction in JSX style");
        }
        if (ts.isPropertyAssignment(node) && hasPhysicalDirection(node.name.getText(source).replace(/^['"]|['"]$/g,""),
          ts.isStringLiteralLike(node.initializer) ? node.initializer.text : "")) {
          violations.push(file+":"+(source.getLineAndCharacterOfPosition(node.getStart(source)).line+1)+" physical direction property");
        }
        if (ts.isJsxAttribute(node) && node.initializer) {
          const value = ts.isJsxExpression(node.initializer) ? node.initializer.expression : node.initializer;
          if (value && ts.isStringLiteralLike(value) && hasLiteralColor(node.name.getText(source), value.text)) {
            violations.push(file+":"+(source.getLineAndCharacterOfPosition(node.getStart(source)).line+1)+" literal JSX attribute color");
          }
        }
        ts.forEachChild(node,visit);
      }
      visit(source);
    }
  }
  return violations;
}

function hasPhysicalDirection(property, value) {
  const normalized = property.replace(/[A-Z]/g, letter => "-" + letter.toLowerCase()).toLowerCase();
  return /^(left|right|(?:margin|padding|border|inset|scroll-margin|scroll-padding)-(?:left|right)(?:-.+)?|border-(?:top|bottom)-(?:left|right)-radius)$/.test(normalized) ||
    (normalized === "text-align" && /^(left|right)$/i.test(value.trim()));
}

function hasLiteralColor(property, value) {
  if (!/(^--|colou?r|background|border|outline|shadow|fill|stroke|decoration)/i.test(property)) return false;
  const withoutVariables = value.replace(/var\(\s*--[\w-]+\s*\)/g, "");
  if (/#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\s*\(/i.test(withoutVariables)) return true;
  const words = withoutVariables.toLowerCase().match(/(?<![\w-])[a-z]+(?![\w-])/g) ?? [];
  return words.some(word => cssNamedColors.has(word));
}

const cssNamedColors = new Set((
  "aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan " +
  "darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue " +
  "firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon " +
  "lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon " +
  "mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid " +
  "palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen"
).split(" "));

async function checkBrowserGeometry(executable, origin, controlRows, plan) {
  const profile = await mkdtemp(path.join(os.tmpdir(), "ds-browser-"));
  const browser = spawn(executable, ["--headless", "--no-first-run", "--disable-background-networking", "--no-proxy-server", "--proxy-bypass-list=<-loopback>", "--remote-debugging-port=0", "--user-data-dir="+profile, "about:blank"],
    {stdio:["ignore","ignore","pipe"],windowsHide:true});
  let output = "";
  let spawnError;
  browser.stderr.on("data", chunk => { output += chunk; });
  browser.on("error", error => { spawnError = error; });
  let socket;
  try {
    const deadline = Date.now()+15000;
    let port;
    while (!(port = output.match(/DevTools listening on ws:\/\/[^:]+:(\d+)/)?.[1]) && Date.now()<deadline) {
      if (spawnError) throw spawnError;
      if (browser.exitCode !== null) throw new Error("System browser exited: "+output);
      await delay(100);
    }
    if (!port) throw new Error("System browser debugging port did not start");
    const tabs = await (await fetch("http://127.0.0.1:"+port+"/json/list", {signal:AbortSignal.timeout(5000)})).json();
    socket = new WebSocket(tabs.find(tab => tab.type==="page").webSocketDebuggerUrl);
    await new Promise((resolve,reject) => {
      socket.addEventListener("open",resolve,{once:true});
      socket.addEventListener("error",reject,{once:true});
      setTimeout(() => reject(new Error("System browser WebSocket timed out")),5000).unref();
    });
    let id = 0;
    function send(method,params) {
      const current = ++id;
      return new Promise((resolve,reject) => {
        const timer = setTimeout(() => {
          socket.removeEventListener("message",receive);
          reject(new Error(method+" timed out: "+String(params?.expression ?? "").slice(0,120).replace(/\s+/g," ")));
        },90000);
        function receive(event) {
          const message = JSON.parse(event.data);
          if (message.id !== current) return;
          clearTimeout(timer);
          socket.removeEventListener("message",receive);
          if (message.error) reject(new Error(message.error.message));
          else resolve(message.result);
        }
        socket.addEventListener("message",receive);
        socket.send(JSON.stringify({id:current,method,params}));
      });
    }
    await send("Page.enable", {});
    async function navigate(url) {
      const current = ++id;
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => finish(new Error("Page load timed out")), 30000);
        function finish(error) {
          clearTimeout(timer);
          socket.removeEventListener("message", receive);
          error ? reject(error) : resolve();
        }
        function receive(event) {
          const message = JSON.parse(event.data);
          if (message.method === "Page.loadEventFired") finish();
          else if (message.id === current && message.error) finish(new Error(message.error.message));
          else if (message.id === current && message.result?.errorText) finish(new Error(`Page navigation failed: ${message.result.errorText}`));
        }
        socket.addEventListener("message", receive);
        socket.send(JSON.stringify({id: current, method: "Page.navigate", params: {url}}));
      });
    }
    const failures = [];
    const accessibility = [];
    const pagination = [];
    const overflow = [];
    for (const theme of (plan.discoverySummary?.themeMode === "dual" ? ["light", "dark"] : [plan.discoverySummary?.themeMode ?? "light"])) {
    for (const width of [1440,1024,390]) {
      await send("Emulation.setDeviceMetricsOverride",{width,height:900,deviceScaleFactor:1,mobile:false});
      await navigate(origin+"/gallery");
      await delay(500);
      await send("Runtime.evaluate", {awaitPromise: true, expression: `(async () => {
        const target = ${JSON.stringify(theme)};
        const label = target === 'dark' ? 'حالت تیره' : 'حالت روشن';
        const btn = [...document.querySelectorAll('[role="group"][aria-label="حالت نمایش"] button')].find(el => el.innerText.trim() === label);
        if (btn) {
          btn.click();
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        } else {
          const shell = document.querySelector('[data-theme]');
          if (shell) shell.setAttribute('data-theme', target);
        }
      })()`});
      let measurement;
      for (let attempt=0;attempt<35;attempt++) {
        const result = await send("Runtime.evaluate",{returnByValue:true,expression:`(() => {
          if (document.readyState !== 'complete' || !document.querySelector('#primitives') || document.fonts.status !== 'loaded') return null;
          const controls = [...document.querySelectorAll('[data-ds-control-row]')].map(row =>
            ({ catalogButton: row.dataset.dsControlRow === 'catalog-button',
               controls: [...row.children].map(element => {
              const {top,height,width} = element.getBoundingClientRect();
              return {top,height,width};
            })}));
          const button = document.querySelector('[data-ds-control-row="catalog-button"] button');
          const reference = document.querySelector('[data-ds-showcase="control-hierarchy"] button');
          const buttonMetrics = element => {
            const css = getComputedStyle(element);
            return [css.paddingInlineStart, css.paddingInlineEnd, element.getBoundingClientRect().height].join(':');
          };
          function arrow(role) {
            const button = document.querySelector('[data-pagination-arrow="' + role + '"]');
            const svg = button?.querySelector('svg');
            const path = svg?.querySelector('path');
            if (!path || !svg) return null;
            const start = path.getPointAtLength(0);
            const tip = path.getPointAtLength(path.getTotalLength() / 2);
            const matrix = path.getScreenCTM();
            const svgBox = svg.getBoundingClientRect();
            const walker = document.createTreeWalker(button, NodeFilter.SHOW_TEXT);
            let textLeft = Infinity, textRight = -Infinity;
            while (walker.nextNode()) {
              if (!walker.currentNode.textContent?.trim()) continue;
              const range = document.createRange();
              range.selectNodeContents(walker.currentNode);
              const rect = range.getBoundingClientRect();
              if (rect.width > 0) { textLeft = Math.min(textLeft, rect.left); textRight = Math.max(textRight, rect.right); }
            }
            const edge = textLeft <= textRight
              ? (svgBox.left >= textRight - 2 ? 'right' : svgBox.right <= textLeft + 2 ? 'left' : 'inside')
              : 'unknown';
            return {label:button.innerText.trim(), direction:Math.sign(tip.matrixTransform(matrix).x - start.matrixTransform(matrix).x), edge, dir:getComputedStyle(button).direction};
          }
          const foundation = [...document.querySelectorAll('[data-foundation-group]')].map(node => {
            const bounds = node.getBoundingClientRect();
            const clipped = [...node.querySelectorAll('figcaption')].some(label => { const r=label.getBoundingClientRect(); return r.left < bounds.left-1 || r.right > bounds.right+1; });
            const figures = [...node.querySelectorAll('figure')];
            const specimens = [...node.querySelectorAll('[data-scale]')].map(el => ({scrollWidth:el.scrollWidth, clientWidth:el.clientWidth}));
            return {group:node.dataset.foundationGroup, scrollWidth:node.scrollWidth, clientWidth:node.clientWidth, specimens, clipped, count:figures.length, oneRow:figures.every(f => Math.abs(f.getBoundingClientRect().top - figures[0].getBoundingClientRect().top)<2)};
          });
          const showcaseOverflow = [];
          for (const showcase of document.querySelectorAll('[data-ds-showcase]')) {
            if (showcase.hidden) continue;
            const container = showcase.getBoundingClientRect();
            if (container.width <= 0 || container.height <= 0) continue;
            for (const el of showcase.querySelectorAll('button, input, select, textarea, a, [role="button"], [role="combobox"], [role="tab"]')) {
              if (el.closest('[hidden]')) continue;
              const css = getComputedStyle(el);
              if (css.display === 'none' || css.visibility === 'hidden') continue;
              const box = el.getBoundingClientRect();
              if (box.width <= 0 || box.height <= 0) continue;
              if (box.left < container.left - 1.5 || box.right > container.right + 1.5 || box.left < -1.5 || box.right > ${width} + 1.5) {
                showcaseOverflow.push({
                  showcase: showcase.dataset.dsShowcase,
                  state: showcase.dataset.dsState,
                  tag: el.tagName.toLowerCase(),
                  text: (el.innerText || el.getAttribute('aria-label') || el.getAttribute('placeholder') || '').trim().slice(0, 40),
                  left: Math.round(box.left), right: Math.round(box.right),
                  containerLeft: Math.round(container.left), containerRight: Math.round(container.right),
                });
              }
            }
          }
          const darkOutlines = {};
          if (${JSON.stringify(theme)} === 'dark') {
            const darkRoot = document.querySelector('[data-theme="dark"]') || document.documentElement;
            const probe = document.createElement('span');
            darkRoot.appendChild(probe);
            for (const token of ['--ds-color-outline-0', '--ds-color-outline-1']) {
              probe.style.color = 'var(' + token + ')';
              darkOutlines[token] = getComputedStyle(probe).color;
            }
            probe.remove();
          }
          const tabStates = [...document.querySelectorAll('#primitives [role="tablist"] button, #primitives [role="tablist"] a')].map(tab => {
            const inner = tab.firstElementChild || tab;
            return {
              selected: tab.getAttribute('data-selected') === 'true' || tab.getAttribute('aria-selected') === 'true' || tab.getAttribute('aria-pressed') === 'true',
              borderBottomColor: getComputedStyle(inner).borderBottomColor,
              text: (tab.innerText || '').trim(),
            };
          });
          const mobileIds = ${JSON.stringify(plan.items.filter(item => item.viewport === "mobile").map(item => item.id))};
          const mobileCardChecks = mobileIds.flatMap(id => {
            const frame = document.querySelector('[data-ds-showcase="' + id + '"][data-ds-state="default"] [data-ds-state-content]');
            if (!frame) return [];
            const fc = getComputedStyle(frame);
            const innerWidth = frame.getBoundingClientRect().width - parseFloat(fc.paddingLeft) - parseFloat(fc.paddingRight) - parseFloat(fc.borderLeftWidth) - parseFloat(fc.borderRightWidth);
            return [...frame.children].filter(child => !child.innerText?.includes('نمای موبایل · ۳۹۰px')).map(child => {
              const cc = getComputedStyle(child);
              if (cc.display === 'none' || cc.visibility === 'hidden') return null;
              return { id, width: Math.round(child.getBoundingClientRect().width), innerWidth: Math.round(innerWidth), tag: child.tagName.toLowerCase() };
            }).filter(Boolean);
          });
          const activeNav = document.querySelector('aside a[aria-current]');
          const activeNavStyle = activeNav ? {
            borderRadius: getComputedStyle(activeNav).borderRadius,
            textDecorationLine: getComputedStyle(activeNav).textDecorationLine,
          } : null;
          return {controls, previous:arrow('previous'), next:arrow('next'), foundation,
            docScrollWidth: document.documentElement.scrollWidth, showcaseOverflow,
            darkOutlines, tabStates, mobileCardChecks, activeNavStyle,
            catalogPadding: !button || (reference && buttonMetrics(button) === buttonMetrics(reference))};
        })()`});
        measurement = result.result?.value;
        if (measurement) break;
        await delay(120);
      }
      pagination.push({theme, width, previous:measurement?.previous, next:measurement?.next});
      for (const [role, label, direction, edge] of [["previous","صفحه قبل",1,"right"],["next","صفحه بعد",-1,"left"]]) {
        const button = measurement?.[role];
        if (!button || button.label !== label || button.direction !== direction || button.edge !== edge || button.dir !== "rtl") failures.push(`RTL pagination ${role} label, arrow direction, or outer-edge placement is incorrect at ${width}px`);
      }
      const groups = measurement?.foundation ?? [];
      overflow.push({theme, width, docScrollWidth: measurement?.docScrollWidth, showcaseOverflow: measurement?.showcaseOverflow ?? [], groups});
      if (width === 390 && measurement?.docScrollWidth > width + 1) {
        failures.push(`Horizontal page overflow at 390px (${theme}): scrollWidth=${measurement.docScrollWidth} > ${width}`);
      }
      if (width === 390 && measurement?.showcaseOverflow?.length) {
        for (const item of measurement.showcaseOverflow) {
          failures.push(`Interactive control overflow at 390px (${theme}) in ${item.showcase}/${item.state}: <${item.tag}> "${item.text}" [${item.left}..${item.right}] outside [${item.containerLeft}..${item.containerRight}]`);
        }
      }
      if (theme === "dark" && measurement?.darkOutlines) {
        const parseRgbLuminance = (color) => {
          const m = color?.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
          if (!m) return null;
          const [r, g, b] = m.slice(1, 4).map(v => {
            const c = Number(v) / 255;
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        for (const [token, value] of Object.entries(measurement.darkOutlines)) {
          const lum = parseRgbLuminance(value);
          if (lum !== null && lum >= 0.55) {
            failures.push(`Dark theme ${token} is too bright (${value}, luminance=${lum.toFixed(2)} >= 0.55) at ${width}px`);
          }
        }
      }
      if (measurement?.tabStates?.length) {
        const isTransparent = (color) => !color || color === "transparent" || /rgba\(\s*\d+,\s*\d+,\s*\d+,\s*0\s*\)/.test(color);
        const selectedTabs = measurement.tabStates.filter(t => t.selected);
        const inactiveTabs = measurement.tabStates.filter(t => !t.selected);
        if (selectedTabs.some(t => isTransparent(t.borderBottomColor))) {
          failures.push(`Active tab indicator is transparent at ${width}px (${theme})`);
        }
        if (inactiveTabs.some(t => !isTransparent(t.borderBottomColor))) {
          failures.push(`Inactive tab shows a non-transparent bottom border at ${width}px (${theme})`);
        }
      }
      if (measurement?.mobileCardChecks?.length) {
        for (const item of measurement.mobileCardChecks) {
          if (item.width < item.innerWidth - 24) {
            failures.push(`Mobile preview child is narrower than container in ${item.id} at ${width}px (${theme}): <${item.tag}> width=${item.width} < ${item.innerWidth - 24}`);
          }
        }
      }
      if (measurement?.activeNavStyle && (measurement.activeNavStyle.borderRadius !== "0px" || measurement.activeNavStyle.textDecorationLine !== "none")) {
        failures.push(`Sidebar active link must have borderRadius 0px and no text-decoration at ${width}px (${theme}): got radius=${measurement.activeNavStyle.borderRadius}, decoration=${measurement.activeNavStyle.textDecorationLine}`);
      }
      if (groups.length < 4 || groups.some(group => group.scrollWidth > group.clientWidth || group.clipped || group.specimens.some(el => el.scrollWidth > el.clientWidth))) failures.push(`Foundation overflow or clipped label at ${width}px`);
      const spacing = groups.find(group => group.group === "spacing");
      if (!spacing || spacing.count !== 7 || !spacing.oneRow) failures.push(`Spacing scale must have seven items in one row at ${width}px`);
      const geometry = measurement?.controls;
      if (geometry?.length !== controlRows) throw new Error("Could not measure all control rows at "+width+"px");
      if (!measurement.catalogPadding) failures.push(`Pattern action differs from catalog Button spacing or height at ${width}px`);
      for (const [index, {controls, catalogButton}] of geometry.entries()) {
        if (controls.length < 2 || controls.some(control => !control.width || !control.height)) {
          failures.push(`Control row ${index+1} has missing controls at ${width}px`);
        } else if (catalogButton) {
          const center = controls[0].top + controls[0].height / 2;
          if (controls.some(control => Math.abs(control.top + control.height / 2 - center) > 2)) {
            failures.push(`Catalog action is vertically misaligned in row ${index+1} at ${width}px`);
          }
        } else if (controls.some((control, at) => controls.slice(at+1).some(other =>
          Math.abs(control.top-other.top) <= 2 && Math.abs(control.height-other.height) > 2
        ))) failures.push(`Control heights differ in row ${index+1} at ${width}px`);
        else if (width===1440 && controls.some(control => Math.abs(control.top-controls[0].top)>2)) {
          failures.push(`Control row ${index+1} is vertically misaligned at ${width}px`);
        }
      }

      const axeSource = await readFile(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
      const injected = await send("Runtime.evaluate", {expression: axeSource});
      if (injected.exceptionDetails) throw new Error("Could not load axe-core in browser");
      async function auditAccessibility(view) {
        const audit = await send("Runtime.evaluate", {awaitPromise:true, returnByValue:true, expression:`(async () => {
          const result = await axe.run(document, {runOnly: {type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa']}});
          return result.violations.map(item => ({id:item.id, impact:item.impact, targets:item.nodes.map(node=>node.target)}));
        })()`});
        if (audit.exceptionDetails || !audit.result?.value) throw new Error("axe-core audit failed to execute");
        accessibility.push({theme, width, view, violations:audit.result.value});
        for (const violation of audit.result.value) failures.push('Accessibility ' + width + 'px ' + view + ': ' + violation.id + ' (' + violation.impact + ')');
      }
      await auditAccessibility("default");
      const shellPlan = plan.discoverySummary?.appShell;
      const expectedShell = shellPlan && typeof shellPlan === "object" ? JSON.stringify(shellPlan) : "null";
      const dynamic = await send("Runtime.evaluate", {awaitPromise:true, returnByValue:true, expression:`(async () => {
        const failures = [];
        const expected = ${expectedShell};
        if (expected) {
          const shells = [...document.querySelectorAll('[data-ds-showcase="' + expected.showcaseId + '"]')];
          if (shells.length !== 1 || !document.querySelector('#primitives [data-ds-showcase="' + expected.showcaseId + '"]')) failures.push('AppShell showcase must render exactly once under Primitives');
          const previews = shells.flatMap(shell => [...shell.querySelectorAll('[data-ds-shell-preview]')]);
          if (previews.length !== expected.previews.length) failures.push('AppShell preview count differs from the approved plan');
          for (const preview of expected.previews) {
            const found = previews.filter(node => node.dataset.dsShellPreview === preview.layout &&
              node.dataset.dsShellFooter === String(preview.footer) &&
              node.dataset.dsShellCollapsible === String(preview.collapsible) &&
              node.querySelector('h4')?.innerText.trim() === preview.label);
            if (found.length !== 1) failures.push('AppShell preview does not match approved layout: ' + preview.label);
          }
        } else if (document.querySelectorAll('[data-ds-showcase="app-shell"]').length > 1) failures.push('AppShell is duplicated');
        for (const toggle of document.querySelectorAll('button[data-ds-matrix-toggle]')) {
          const article = toggle.closest('article');
          if (!article) { failures.push('Matrix toggle is outside a showcase'); continue; }
          if (toggle.getAttribute('aria-pressed') !== 'true') toggle.click();
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          const matrix = article.querySelector('[data-ds-matrix="true"]');
          const states = [...article.querySelectorAll('[data-ds-showcase][data-ds-state]')];
          if (!matrix) { failures.push('Matrix view did not open for ' + article.querySelector('h3')?.innerText); continue; }
          const columns = getComputedStyle(matrix).gridTemplateColumns.split(' ').filter(Boolean).length;
          if (columns !== (${width} <= 767 ? 1 : 2) && states.length >= 4) failures.push('Matrix must use ' + (${width} <= 767 ? 'one' : 'two') + ' columns for ' + article.querySelector('h3')?.innerText);
        }
        const required = ${JSON.stringify(plan.items.map(({id,states})=>({id,states})))};
        const mobileItems = ${JSON.stringify(plan.items.filter(item => item.viewport === "mobile").map(item => item.id))};
        for (const id of mobileItems) {
          const frame = document.querySelector('[data-ds-showcase="' + id + '"] [data-ds-state-content]');
          if (!frame || !frame.innerText.includes('نمای موبایل · ۳۹۰px') || frame.getBoundingClientRect().width > 391) failures.push('Missing mobile preview frame: ' + id);
        }
        for (const item of required) for (const name of item.states) {
          const matches = [...document.querySelectorAll('[data-ds-showcase][data-ds-state]')].filter(node => node.dataset.dsShowcase === item.id && node.dataset.dsState === name);
          if (matches.length !== 1) { failures.push('Missing or duplicated state: ' + item.id + '/' + name); continue; }
          const state = matches[0];
          const content = state.querySelector('[data-ds-state-content]');
          const text = content?.innerText.trim() ?? '';
          const semantic = content && [...content.querySelectorAll('h1,h2,h3,h4,h5,p,button,input,select,textarea,table,ol,ul,[role],a,[data-appearance]')]
            .some(node => { const box = node.getBoundingClientRect(); const css = getComputedStyle(node); return box.width > 0 && box.height > 0 && css.visibility !== 'hidden' && css.display !== 'none'; });
          if (state.hidden || text.length < 15 || !semantic) failures.push('State has no meaningful visible content: ' + item.id + '/' + name);
        }
        const mismatchedThemes = [...document.querySelectorAll('[data-ds-state-content][data-theme]')]
          .filter(node => node.getAttribute('data-theme') !== ${JSON.stringify(theme)})
          .map(node => node.closest('[data-ds-showcase]')?.dataset.dsShowcase ?? 'unknown');
        if (mismatchedThemes.length) failures.push('Mismatched per-card theme override active by default (' + ${JSON.stringify(theme)} + '): ' + [...new Set(mismatchedThemes)].join(', '));
        return failures;
      })()`});
      failures.push(...(dynamic.result?.value ?? [`Could not inspect rendered gallery content at ${width}px`]));
      await auditAccessibility("all-states");
    }
    }
    return { failures, accessibility, pagination, overflow };
  } finally {
    socket?.close();
    if (browser.pid && browser.exitCode===null) {
      const exited = once(browser,"exit");
      browser.kill();
      await exited;
    }
    await rm(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200}).catch(error => console.warn(error.message));
  }
}

async function smoke(request, { project, items, approval, designPrinciples = [], themeOverrides = [] }) {
  const response = await request("/gallery");
  if (response.status !== 200) throw new Error(`/gallery returned HTTP ${response.status}`);
  const body = await response.text();
  const markup = body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  if (nextError.test(markup)) {
    throw new Error("/gallery contains a Next.js error marker");
  }
  const tags = [...markup.matchAll(/<section\b[^>]*>/gi)];
  const failures = [];
  function checkLanding(html, route) {
    const text = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,"");
    const escapeHtml = value => value.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#x27;");
    for (const label of [project.displayName ?? project, project.subtitle].filter(Boolean)) {
      if (!text.includes(escapeHtml(label))) failures.push(route+": missing project identity "+label);
    }
    if (/محیط آموزشی (?:قالب )?نصر/.test(text)) failures.push(route+": template identity leakage");
    let previous = -1;
    for (const id of ["principles","foundation","primitives","patterns","guidelines"]) {
      const position = text.indexOf('id="'+id+'"');
      if (position <= previous) failures.push(route+": missing or misplaced section "+id);
      previous = position;
    }
    for (const {decision} of designPrinciples) {
      if (!text.includes(escapeHtml(decision))) failures.push(route+": missing design principle "+decision);
    }
    if (!text.toLowerCase().includes('datetime="'+approval.approvedAt.toLowerCase()+'"') || !text.includes('data-approval-status="approved"')) {
      failures.push(route+": missing approval metadata");
    }
  }
  checkLanding(markup,"/gallery");
  const landing = await request("/");
  const landingHtml = await landing.text();
  if (!landing.ok || nextError.test(landingHtml)) failures.push("Gallery landing page failed");
  checkLanding(landingHtml,"/");
  const numbers = [...markup.matchAll(/<span\b[^>]*\bdata-ds-step-number[^>]*>\s*<bdi[^>]*>([^<]*)<\/bdi>\s*<\/span>/g)];
  const markedNumbers = [...markup.matchAll(/<span\b[^>]*\bdata-ds-step-number(?:=|\s|>)/g)].length;
  if (numbers.length !== markedNumbers || numbers.some(([,number]) => !/^[۰-۹]+$/.test(number))) {
    failures.push("Timeline markers must use Persian numerals");
  }
  for (const {id,states} of items) {
    for (const state of states) {
      const matches = tags.filter(([tag]) => tag.includes('data-ds-showcase="'+id+'"') && tag.includes('data-ds-state="'+state+'"'));
      if (matches.length !== 1) {
        failures.push(`${matches.length ? "Duplicate" : "Missing"} showcase ${id} / ${state}`);
        continue;
      }
      const match = matches[0];
      if (/\shidden(?:=|\s|>)/.test(match[0]) !== (state !== "default")) failures.push("Wrong initial state visibility: "+id+"/"+state);
      const start = match.index + match[0].length;
      const end = markup.indexOf("</section>", start);
      if (end === -1 || !markup.slice(start, end).replace(/<!--[\s\S]*?-->/g, "").trim()) {
        failures.push(`Empty showcase ${id} / ${state}`);
      }
    }
  }
  if (themeOverrides.length) {
    const declarations = new Map();
    const links = markup.match(/<link\b[^>]*>/gi) ?? [];
    for (const link of links.filter((tag) => /\srel="stylesheet"/.test(tag))) {
      const href = link.match(/\shref="([^"]+)"/)?.[1];
      if (!href?.startsWith("/_next/")) continue;
      const asset = await request(href);
      if (!asset.ok) throw new Error(`Stylesheet ${href} returned HTTP ${asset.status}`);
      postcss.parse(await asset.text()).walkRules((rule) => {
        if (!rule.selector.split(",").some(selector => selector.trim() === ":root") || rule.parent.type !== "root") return;
        rule.walkDecls(/^--/, ({ prop, value }) => declarations.set(prop, value.trim()));
      });
    }
    for (const { token, value } of themeOverrides) {
      if (declarations.get(token) !== value.trim()) failures.push(`Approved theme override not served: ${token}`);
    }
  }
  return {
    failures,
    prototypePages: await verifyNasrDemo(request),
    checkedShowcaseStates: items.reduce((total, { states }) => total + states.length, 0),
    checkedStepNumbers: numbers.length,
    controlRows: [...markup.matchAll(/\bdata-ds-control-row(?:=|\s|>)/g)].length,
  };
}

const [runId, mode] = process.argv.slice(2);
try {
  const plan = await loadPlan(runPaths(runId, "").planFile);
  const { run, gallery, verification } = runPaths(runId, plan.project);
  const report = { runId, project: plan.project.slug ?? plan.project, planHash: plan.approval.planHash, status: "INCOMPLETE", failures: [] };
  report.gates = Object.fromEntries(["visibleContent", "shellPagination", "contrast", "lint", "accessibility", "sourceIntegrity"].map(name => [name, { status: "NOT_RUN", errors: [], measurements: null }]));
  await writeJson(verification, report);
  let step = "source inventory";
  try {
    step = "catalog control hygiene";
    const violations = await checkControls(path.join(run,"authored"));
    if (violations.length) throw new Error(violations.join("\n"));
    const hash = await sourceHash(gallery);
    step = "contrast";
    const identity = JSON.parse(await readFile(path.join(gallery, "src/app/identity.json"), "utf8"));
    const themesToCheck = plan.discoverySummary?.themeMode === "dual" ? ["light", "dark"] : [plan.discoverySummary?.themeMode ?? "light"];
    report.contrast = Object.fromEntries(themesToCheck.map(theme => [theme, contrastChecks(identity.themeValues?.[theme] ?? identity.values)]));
    const contrastFailures = Object.entries(report.contrast).flatMap(([theme, checks]) => checks.filter(result => !result.passed).map(result => ({theme, ...result})));
    if (contrastFailures.length) throw new Error(`Contrast failed or unresolved: ${JSON.stringify(contrastFailures)}`);
    report.gates.contrast = { status: "PASS", errors: [], measurements: report.contrast };
    for (const command of ["lint", "typecheck", "build"]) {
      step = command;
      npm(gallery, ["run", command], true);
      if (command === "lint") report.gates.lint = { status: "PASS", errors: [], measurements: { catalogControlViolations: 0 } };
    }
    step = "HTTP smoke test";
    const runSmoke = mode === "--in-process" ? withoutSocket : withSocket;
    report.transport = mode === "--in-process" ? "in-process" : "loopback";
    const { failures, prototypePages, checkedShowcaseStates, checkedStepNumbers, controlRows } = await runSmoke(gallery, async (request, origin) => {
      const result = await smoke(request, plan);
      if (result.controlRows || mode !== "--in-process") {
        const browser = process.env.DS_GALLERY_BROWSER;
        if (!browser || !origin) result.failures.push("Visual regression checks require loopback and DS_GALLERY_BROWSER pointing to a Chromium browser executable");
        else {
          const browserChecks = await checkBrowserGeometry(browser,origin,result.controlRows,plan);
          result.failures.push(...browserChecks.failures);
          report.accessibility = browserChecks.accessibility;
          report.rtlPagination = browserChecks.pagination;
          report.foundationOverflow = browserChecks.overflow;
          const browserStatus = browserChecks.failures.length ? "FAIL" : "PASS";
          for (const name of ["visibleContent", "shellPagination", "accessibility"]) report.gates[name] = { status: browserStatus, errors: browserChecks.failures, measurements: name === "accessibility" ? browserChecks.accessibility : null };
        }
      }
      return result;
    });
    report.failures.push(...failures);
    report.prototypePages = prototypePages;
    report.checkedShowcaseStates = checkedShowcaseStates;
    report.checkedStepNumbers = checkedStepNumbers;
    report.checkedControlRows = controlRows;
    step = "source integrity";
    if (hash !== await sourceHash(gallery)) throw new Error("Gallery source changed during verification");
    report.sourceHash = hash;
    report.gates.sourceIntegrity = { status: "PASS", errors: [], measurements: { sourceHash: hash } };
    if (!report.failures.length && Object.values(report.gates).every(gate => gate.status === "PASS")) report.status = "READY";
  } catch (error) {
    report.failures.push(`${step}: ${error.message}`);
    if (step === "HTTP smoke test") {
      for (const name of ["visibleContent", "shellPagination", "accessibility"]) {
        if (report.gates[name].status === "NOT_RUN") report.gates[name].errors.push(`${step}: ${error.message}`);
      }
    }
    const gate = step === "contrast" ? "contrast" : step === "lint" || step === "catalog control hygiene" ? "lint" : step === "source integrity" ? "sourceIntegrity" : null;
    if (gate) report.gates[gate] = { status: "FAIL", errors: [error.message], measurements: gate === "contrast" ? report.contrast ?? null : null };
  }
  await writeJson(verification, report);
  console.log(JSON.stringify(report, null, 2));
  if (report.status !== "READY") process.exitCode = 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
