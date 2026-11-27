const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const DB_PATH = path.join(DATA_DIR, 'guido_db.json');

fs.mkdirSync(DATA_DIR, { recursive: true });

const INITIAL_DB = {
  pilotStats: {
    activatedFans: 1642,
    targetFansWave1: 2000,
    targetFansWave2: 8000,
    engagedJourneys: 1498,
    savedOfflineTickets: 1380,
    partnerActivations: 614,
    earlyGateArrivals: 1245,
    totalFeedbacks: 428,
    ratingSum: 2076,
    reuseIntentCount: 412
  },
  adminBroadcast: {
    activeAlert: 'Operação Especial Maracanã Ativa • Portões abrem 3h antes do jogo',
    alertLevel: 'info', // 'info' | 'rain' | 'traffic' | 'gate'
    gateQueueStatus: 'livre', // 'livre' (3 min) | 'moderado' (12 min) | 'pico' (25 min)
    sponsorMatchday: 'Brahma & Uber • Matchday Rubro-Negro',
    updatedAt: new Date().toISOString()
  },
  companionBreakdown: {
    familia: 42,
    amigos: 31,
    casal: 16,
    sozinho: 11
  },
  transportBreakdown: {
    metro: 58,
    uber: 24,
    carro: 11,
    onibus: 7
  },
  partnerBreakdown: {
    'Voucher Uber / Mobilidade': 218,
    'Reserva & Benefício Almoço': 184,
    'Fila Expressa Bar do Setor': 126,
    'Descompressão Pós-Jogo (Chopp)': 86
  },
  helpfulFactors: {
    'Acesso ao portão': 402,
    'Trajeto': 389,
    'Horário de saída': 374,
    'Clima': 295
  },
  recentJourneys: [
    {
      id: 'JRN-1001',
      fanName: 'Gabriel',
      matchId: 'flu',
      matchTitle: 'FLA x FLU',
      sector: 'Setor Norte',
      gate: 'PORTÃO E',
      companion: 'Família',
      origin: 'Tijuca',
      transport: 'metro',
      suggestedDeparture: '13:20',
      createdAt: new Date().toISOString()
    }
  ],
  recentFeedbacks: [
    {
      id: 'FDB-2001',
      fanName: 'Gabriel',
      matchTitle: 'FLA x FLU',
      rating: 5,
      tags: ['Trajeto', 'Horário de saída', 'Acesso ao portão'],
      comment: 'Fiquei muito satisfeito! O app me ajudou bastante a organizar a ida ao estádio. Saí no horário certo, escolhi o melhor trajeto e encontrei meu portão sem dificuldade. Deixou tudo mais tranquilo!',
      createdAt: new Date().toISOString()
    }
  ]
};

function loadDB() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(INITIAL_DB, null, 2), 'utf8');
      return INITIAL_DB;
    }
    const loaded = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    return {
      ...INITIAL_DB,
      ...loaded,
      pilotStats: { ...INITIAL_DB.pilotStats, ...(loaded.pilotStats || {}) },
      adminBroadcast: { ...INITIAL_DB.adminBroadcast, ...(loaded.adminBroadcast || {}) },
      partnerBreakdown: { ...INITIAL_DB.partnerBreakdown, ...(loaded.partnerBreakdown || {}) }
    };
  } catch (e) {
    return INITIAL_DB;
  }
}

function saveDB(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.pdf': 'application/pdf'
};

function sendJSON(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(payload));
}

function parseBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        resolve({});
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    return sendJSON(res, 200, { ok: true });
  }

  const safeUrl = req.url.split('?')[0];

  if (safeUrl === '/api/metrics' && req.method === 'GET') {
    const db = loadDB();
    return sendJSON(res, 200, db);
  }

  if (safeUrl === '/api/journey' && req.method === 'POST') {
    const body = await parseBody(req);
    const db = loadDB();
    db.pilotStats.activatedFans += 1;
    db.pilotStats.engagedJourneys += 1;
    db.pilotStats.earlyGateArrivals += 1;
    if (body.companionKey && db.companionBreakdown[body.companionKey] !== undefined) {
      db.companionBreakdown[body.companionKey] += 1;
    }
    if (body.transport && db.transportBreakdown[body.transport] !== undefined) {
      db.transportBreakdown[body.transport] += 1;
    }
    const newJourney = {
      id: 'JRN-' + Math.floor(1000 + Math.random() * 9000),
      fanName: body.fanName || 'Gabriel',
      matchId: body.matchId || 'flu',
      matchTitle: body.matchTitle || 'FLA x FLU',
      sector: body.sector || 'Setor Norte',
      gate: body.gate || 'PORTÃO E',
      companion: body.companion || 'Família',
      origin: body.origin || 'Tijuca',
      transport: body.transport || 'metro',
      suggestedDeparture: body.suggestedDeparture || '13:20',
      createdAt: new Date().toISOString()
    };
    db.recentJourneys.unshift(newJourney);
    db.recentJourneys = db.recentJourneys.slice(0, 20);
    saveDB(db);
    return sendJSON(res, 200, { ok: true, journey: newJourney, stats: db.pilotStats });
  }

  if (safeUrl === '/api/partner-activation' && req.method === 'POST') {
    const body = await parseBody(req);
    const db = loadDB();
    db.pilotStats.partnerActivations += 1;
    const category = body.category || 'Voucher Uber / Mobilidade';
    db.partnerBreakdown[category] = (db.partnerBreakdown[category] || 0) + 1;
    saveDB(db);
    return sendJSON(res, 200, { ok: true, stats: db.pilotStats, partnerBreakdown: db.partnerBreakdown });
  }

  if (safeUrl === '/api/admin/broadcast' && req.method === 'POST') {
    const body = await parseBody(req);
    const db = loadDB();
    db.adminBroadcast = {
      ...db.adminBroadcast,
      ...body,
      updatedAt: new Date().toISOString()
    };
    saveDB(db);
    return sendJSON(res, 200, { ok: true, adminBroadcast: db.adminBroadcast });
  }

  if (safeUrl === '/api/feedback' && req.method === 'POST') {
    const body = await parseBody(req);
    const db = loadDB();
    const rating = Number(body.rating) || 5;
    db.pilotStats.totalFeedbacks += 1;
    db.pilotStats.ratingSum += rating;
    if (rating >= 4) {
      db.pilotStats.reuseIntentCount += 1;
    }
    if (Array.isArray(body.tags)) {
      body.tags.forEach((t) => {
        db.helpfulFactors[t] = (db.helpfulFactors[t] || 0) + 1;
      });
    }
    const newFb = {
      id: 'FDB-' + Math.floor(1000 + Math.random() * 9000),
      fanName: body.fanName || 'Gabriel',
      matchTitle: body.matchTitle || 'FLA x FLU',
      rating,
      tags: body.tags || [],
      comment: body.comment || '',
      createdAt: new Date().toISOString()
    };
    db.recentFeedbacks.unshift(newFb);
    db.recentFeedbacks = db.recentFeedbacks.slice(0, 20);
    saveDB(db);
    return sendJSON(res, 200, { ok: true, feedback: newFb, stats: db.pilotStats });
  }

  let relPath = safeUrl === '/' ? 'index.html' : decodeURIComponent(safeUrl.replace(/^\/+/, ''));
  if (relPath === 'celular') relPath = 'celular.html';
  if (relPath === 'jornada') relPath = 'jornada.html';
  if (relPath === '4telas') relPath = '4telas.html';
  if (relPath === 'admin') relPath = 'admin.html';
  if (relPath === 'app') relPath = 'index.html';

  const filePath = path.join(ROOT, relPath);

  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Arquivo não encontrado');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`Servidor Guido x Flamengo (App Torcedor + Painel Admin) rodando em http://localhost:${PORT}`);
});
