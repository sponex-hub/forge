'use strict';
const { app, dialog } = require('electron');
const { createWriteStream } = require('node:fs');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pipeline } = require('node:stream/promises');

const SITE = 'https://www.gta5-mods.com';
const FILES = 'https://files.gta5-mods.com';
const PACK = /\.(7z|zip|rar|rpf)$/i;

async function get(url, { referer, timeout = 15000, redirect = 'error' } = {}) {
  const response = await fetch(url, {
    redirect,
    headers: referer ? { Referer: referer } : undefined,
    signal: AbortSignal.timeout(timeout),
  });
  if (redirect === 'manual' && response.status >= 300 && response.status < 400) return response;
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`GTA5-Mods returned HTTP ${response.status}`);
  }
  return response;
}

function decodeTitle(title) {
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  return title.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (match, entity) => {
    if (!entity.startsWith('#')) return entities[entity.toLowerCase()];
    const code = /^#x/i.test(entity) ? parseInt(entity.slice(2), 16) : Number(entity.slice(1));
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
  });
}

async function searchMods(query, page) {
  query = typeof query === 'string' ? query.trim() : '';
  if (!query || query.length > 100 || !Number.isSafeInteger(page) || page < 1) {
    throw new Error('Invalid vehicle search');
  }
  // The site expects a search term in a path segment. Keep dot-only input in that segment.
  const term = encodeURIComponent(Buffer.from(query).toString()).replace(/%20/g, '+');
  const searchPath = term === '.' || term === '..' ? '+' + term : term;
  const suffix = page === 1 ? '' : '/' + page;
  let response = await get(`${SITE}/search/vehicles/${searchPath}${suffix}`, { redirect: 'manual' });
  if (response.status >= 300 && response.status < 400) {
    const location = response.headers.get('location');
    await response.body?.cancel();
    const target = location && new URL(location, SITE);
    const tag = target?.pathname.match(/^\/all\/tags\/([a-z0-9-]+)\/most-downloaded\/?$/i)?.[1];
    if (target?.origin !== SITE || !tag) throw new Error('Unrecognized GTA5-Mods search redirect');
    // The global tag redirect drops the category and page number.
    response = await get(`${SITE}/vehicles/tags/${tag}/most-downloaded${suffix}`);
  }
  const html = await response.text();
  const results = new Map();
  // shortcut: GTA5-Mods has public HTML result cards, update these selectors if the card markup changes.
  for (const [, slug, title, preview] of html.matchAll(/<a\b[^>]*\bhref="\/vehicles\/([a-z0-9-]+)"[^>]*\btitle="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    if (!title) continue;
    const image = preview.match(/<img\b[^>]*\bsrc="(https:\/\/img\.gta5-mods\.com\/[^"]+)"/i)?.[1];
    if (image || !results.has(slug)) {
      results.set(slug, { slug, title: decodeTitle(title), image: image && decodeTitle(image) });
    }
  }
  if (!results.size && !html.includes('There were no results for your search')) {
    throw new Error('Unrecognized GTA5-Mods search page');
  }
  const pages = Number(html.match(/<ul class="pagination"[^>]*data-total="(\d+)"/)?.[1]) || page;
  return { entries: [...results.values()], pages };
}

async function downloadMod(owner, slug) {
  if (typeof slug !== 'string' || !/^[a-z0-9-]{1,200}$/i.test(slug)) throw new Error('Invalid vehicle');
  const listing = `${SITE}/vehicles/${slug}`;
  const listingHtml = await (await get(listing)).text();
  const downloadPath = listingHtml.match(/<a\b[^>]*href="([^"]+)"[^>]*class="[^"]*\bbtn-download\b[^"]*"/i)?.[1];
  if (!downloadPath || path.posix.dirname(downloadPath) !== `/vehicles/${slug}/download`
      || !/^\d+$/.test(path.posix.basename(downloadPath))) {
    return { unavailable: true };
  }

  const confirmation = SITE + downloadPath;
  const html = await (await get(confirmation, { referer: listing })).text();
  const link = html.match(/<a\b[^>]*href="(https:\/\/files\.gta5-mods\.com\/uploads\/[^"]+)"/i)?.[1];
  if (!link) return { unavailable: true };
  const url = new URL(link.replace(/&amp;/g, '&'));
  if (url.origin !== FILES || !url.pathname.startsWith('/uploads/')) return { unavailable: true };

  const filename = decodeURIComponent(url.pathname.split('/').pop()).replace(/[<>:"/\\|?*\p{Cc}]/gu, '_');
  const { canceled, filePath } = await dialog.showSaveDialog(owner, {
    defaultPath: path.join(app.getPath('downloads'), filename),
  });
  if (canceled || !filePath) return {};

  const staging = await fs.mkdtemp(path.join(path.dirname(filePath), '.forge-download-'));
  const temporary = path.join(staging, 'download');
  try {
    const response = await get(url, { referer: confirmation, timeout: 15 * 60 * 1000 });
    if (!response.body || response.headers.get('content-type')?.includes('text/html')) {
      await response.body?.cancel();
      throw new Error('GTA5-Mods did not return a file');
    }
    await pipeline(response.body, createWriteStream(temporary, { flags: 'wx' }));
    await fs.rename(temporary, filePath);
  } finally {
    await fs.rm(staging, { recursive: true, force: true });
  }
  return { file: filePath, isPack: PACK.test(filePath) };
}

module.exports = { searchMods, downloadMod };
