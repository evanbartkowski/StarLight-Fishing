import { accountManager } from './AccountManager.js';

const safeNumber = (value, max = 1e15) => Number.isFinite(value) ? Math.min(max, Math.max(0, Math.floor(value))) : 0;

async function withTimeout(task) {
  let timer;
  try {
    return await Promise.race([task, new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('Leaderboard connection timed out')), 10000);
    })]);
  } finally { clearTimeout(timer); }
}

// Deliberately publish only public ranking fields, never saves or passwords.
export function publicScore(account, data) {
  const score = {
    username: account.username,
    level: safeNumber(data.level, 1000000),
    xp: safeNumber(data.xp),
    coins: safeNumber(data.coins),
    totalGoldEarned: safeNumber(data.stats?.totalGoldEarned),
    totalFishCaught: safeNumber(data.stats?.totalFishCaught),
    maxDepthReached: safeNumber(data.stats?.maxDepthReached),
    createdAt: safeNumber(account.createdAt),
  };
  if (data.weeklyDerby && Number.isFinite(data.weeklyDerby.weekId) && Number.isFinite(data.weeklyDerby.score)) {
    score.weeklyDerby = {
      weekId: Math.floor(data.weeklyDerby.weekId),
      challengeId: String(data.weeklyDerby.challengeId || '').slice(0, 32),
      score: safeNumber(data.weeklyDerby.score),
      bestCatchName: data.weeklyDerby.bestCatchName ? String(data.weeklyDerby.bestCatchName).slice(0, 60) : null,
    };
  }
  return score;
}

export class LeaderboardManager {
  constructor(accounts = accountManager, loadBackend = () => import('./LeaderboardFirebase.js')) {
    this.accounts = accounts;
    this.loadBackend = loadBackend;
    this.published = new Map();
    this.inFlight = new Map();
  }

  currentAccount() {
    const username = this.accounts.getCurrentUser();
    return username && this.accounts.getRegisteredAccounts().find(account =>
      account.username.toLowerCase() === username.toLowerCase());
  }

  async sync(saveSystem) {
    const account = this.currentAccount();
    if (!account) return null; // Guests can read the board, but never publish.
    const key = account.username.toLowerCase();
    const score = publicScore(account, saveSystem.data);
    const signature = JSON.stringify({ score, cloudUid: account.cloudUid || null });
    const previous = this.published.get(key);
    if (previous?.signature === signature) return previous.id;
    if (this.inFlight.has(key)) {
      await this.inFlight.get(key);
      if (this.accounts.getCurrentUser()?.toLowerCase() !== key) return null;
      return this.sync(saveSystem);
    }
    const task = (async () => {
      const backend = await this.loadBackend();
      const id = await withTimeout(backend.publishScore(key, score, account.cloudUid));
      this.published.set(key, { signature, id });
      this.readCache?.clear();
      return id;
    })();
    this.inFlight.set(key, task);
    try { return await task; }
    finally { this.inFlight.delete(key); }
  }

  async getBoard(saveSystem, mode = 'level', { fresh = false } = {}) {
    let syncFailed = false;
    let currentId = null;
    try { currentId = await this.sync(saveSystem); }
    catch {
      syncFailed = true;
      const account = this.currentAccount();
      currentId = account && this.published.get(account.username.toLowerCase())?.id;
    }
    const sortField = mode === 'money' ? 'money' : 'level';
    const now = Date.now();
    let entries;
    if (!fresh && this.readCache && this.readCache.has(sortField) && (now - this.readCache.get(sortField).timestamp < 15000)) {
      entries = this.readCache.get(sortField).entries;
    } else {
      const backend = await this.loadBackend();
      entries = await withTimeout(backend.readScores(sortField));
      if (!this.readCache) this.readCache = new Map();
      this.readCache.set(sortField, { entries, timestamp: now });
    }
    const account = this.currentAccount();
    return {
      entries: entries.map(entry => ({ ...entry, isCurrent: entry.id === currentId })),
      ownScore: account ? publicScore(account, saveSystem.data) : null,
      syncFailed,
      online: true,
    };
  }

  watchBoard(saveSystem, mode, onBoard, options = {}) {
    const schedule=options.schedule || setTimeout,cancel=options.cancel || clearTimeout;
    const isActive=options.isActive || (()=>true);
    const isVisible=options.isVisible || (()=>typeof document==='undefined'||!document.hidden);
    const events=options.events === undefined ? (typeof window==='undefined'?null:window) : options.events;
    const visibility=typeof document==='undefined'?null:document;
    let disposed=false,busy=false,timer=null;
    const queue=()=>{if(!disposed)timer=schedule(refresh,options.intervalMs || 15000);};
    const stop=()=>{if(disposed)return;disposed=true;cancel(timer);events?.removeEventListener('focus',refresh);events?.removeEventListener('online',refresh);visibility?.removeEventListener?.('visibilitychange',refresh);};
    const refresh=async()=>{
      if(disposed||busy)return;
      if(!isActive()){stop();return;}
      cancel(timer);
      if(!isVisible()){queue();return;}
      busy=true;
      try{const board=await this.getBoard(saveSystem,mode,{fresh:true});if(!disposed&&isActive())await onBoard(board);}
      catch(error){if(!disposed)options.onError?.(error);}
      finally{busy=false;if(!isActive())stop();else queue();}
    };
    events?.addEventListener('focus',refresh);events?.addEventListener('online',refresh);
    visibility?.addEventListener?.('visibilitychange',refresh);queue();
    return stop;
  }
}

export const leaderboardManager = new LeaderboardManager();
