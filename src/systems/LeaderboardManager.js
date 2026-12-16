import { SCOREBOARD_LIMIT } from '../data/LeaderboardConfig.js';
import { accountManager } from './AccountManager.js';
import {DERBY_CHALLENGES,getCurrentDerby} from './WeeklyDerby.js';

const safeNumber = (value, max = 1e15) => Number.isFinite(value) ? Math.min(max, Math.max(0, Math.floor(value))) : 0;

async function withTimeout(task, timeoutMs = 10000) {
  let timer;
  try {
    return await Promise.race([task, new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('Leaderboard connection timed out')), timeoutMs);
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
  if (data.weeklyDerby && Number.isFinite(data.weeklyDerby.weekId) && data.weeklyDerby.weekId>=0 &&
      Number.isFinite(data.weeklyDerby.score) && DERBY_CHALLENGES.some(d=>d.id===data.weeklyDerby.challengeId)) {
    score.weeklyDerby = {
      weekId: safeNumber(data.weeklyDerby.weekId,1000000),
      challengeId: String(data.weeklyDerby.challengeId || '').slice(0, 32),
      score: Math.round(Math.min(1e15,Math.max(0,data.weeklyDerby.score))*10)/10,
      bestCatchName: data.weeklyDerby.bestCatchName ? String(data.weeklyDerby.bestCatchName).slice(0, 60) : null,
    };
  }
  return score;
}

export class LeaderboardManager {
  constructor(accounts = accountManager, loadBackend = () => import('./LeaderboardFirebase.js'), {timeoutMs=10000}={}) {
    this.accounts = accounts;
    this.loadBackend = loadBackend;
    this.published = new Map();
    this.inFlight = new Map();
    this.pending = new Map();
    this.readVersions = new Map();
    this.timeoutMs=timeoutMs;
  }

  currentAccount() {
    const username = this.accounts.getCurrentUser();
    return username && this.accounts.getRegisteredAccounts().find(account =>
      account.username.toLowerCase() === username.toLowerCase());
  }

  ownsSave(account,saveSystem){
    const expected=this.accounts.getSaveKeyForUser?.(account.username);
    return !saveSystem.storageKey||!expected||saveSystem.storageKey===expected;
  }

  async sync(saveSystem) {
    const account = this.currentAccount();
    if (!account || !this.ownsSave(account,saveSystem)) return null;
    const key = account.username.toLowerCase();
    const score = publicScore(account, saveSystem.data);
    const signature = JSON.stringify({ score, cloudUid: account.cloudUid || null });
    const previous = this.published.get(key);
    if (!this.inFlight.has(key)&&previous?.signature === signature) return previous.id;
    // Keep only the newest immutable public snapshot. A UI timeout never
    // releases the underlying write lock or allows out-of-order network writes.
    this.pending.set(key,{account:{...account},score,signature});
    if(!this.inFlight.has(key)){
      const task=this.publishPending(key);
      this.inFlight.set(key,task);
      const clear=()=>{if(this.inFlight.get(key)===task)this.inFlight.delete(key);};
      task.then(clear,clear);
    }
    return withTimeout(this.inFlight.get(key),this.timeoutMs);
  }

  async publishPending(key){
    let id=this.published.get(key)?.id||null;
    while(this.pending.has(key)){
      const next=this.pending.get(key);this.pending.delete(key);
      if(this.accounts.getCurrentUser()?.toLowerCase()!==key)break;
      if(this.published.get(key)?.signature===next.signature)continue;
      try{
        const backend=await this.loadBackend();
        if(this.accounts.getCurrentUser()?.toLowerCase()!==key)break;
        id=await backend.publishScore(key,next.score,next.account.cloudUid);
        if(next.account.cloudUid && next.score.weeklyDerby?.score>0){
          backend.syncDerbyArchiveEntry?.(next.score)?.catch?.(()=>{});
        }
        this.published.set(key,{signature:next.signature,id});this.readCache?.clear();
        for(const [cacheKey,version]of this.readVersions)this.readVersions.set(cacheKey,version+1);
      }catch(error){if(!this.pending.has(key))throw error;}
    }
    this.pending.delete(key);return id;
  }

  // Visiting an aquarium only needs public names. Never publish or sync a save
  // while someone is choosing a captain from this list.
  async getPublicCaptains() {
    const cached = this.readCache?.get('captains');
    if (cached && Date.now() - cached.timestamp < 15000) return this.captainNames(cached.entries);
    if (!this.captainRead) {
      this.captainRead = withTimeout((async () => {
        const backend = await this.loadBackend();
        const entries = await (backend.readCaptains ? backend.readCaptains() : backend.readScores('level'));
        if (!this.readCache) this.readCache = new Map();
        this.readCache.set('captains', {entries, timestamp: Date.now()});
        return this.captainNames(entries);
      })(), this.timeoutMs).finally(() => { this.captainRead = null; });
    }
    return this.captainRead;
  }

  captainNames(entries) {
    const seen = new Set();
    return entries.filter(entry => {
      if (typeof entry.username !== 'string' || !entry.username.trim()) return false;
      const name = entry.username.trim().toLowerCase();
      if (seen.has(name)) return false;
      seen.add(name); return true;
    }).slice(0, 100).map(entry => ({username: entry.username.trim(), level: safeNumber(entry.level)}));
  }

  async getBoard(saveSystem, mode = 'level', { fresh = false, derby = null } = {}) {
    let syncFailed = false;
    let currentId = null;
    try { currentId = await this.sync(saveSystem); }
    catch {
      syncFailed = true;
      const account = this.currentAccount();
      currentId = account && this.published.get(account.username.toLowerCase())?.id;
    }
    const sortField = mode === 'derby'?'derby':mode === 'money' ? 'money' : 'level';
    const challenge=sortField==='derby'?(derby||getCurrentDerby()):undefined;
    const cacheKey=challenge?`derby:${challenge.weekId}:${challenge.id}`:sortField;
    const now = Date.now();
    let entries;
    if (!fresh && this.readCache?.has(cacheKey) && (now - this.readCache.get(cacheKey).timestamp < 15000)) {
      entries = this.readCache.get(cacheKey).entries;
    } else {
      const version=(this.readVersions.get(cacheKey)||0)+1;this.readVersions.set(cacheKey,version);
      entries = await withTimeout((async()=>{const backend=await this.loadBackend();return backend.readScores(sortField,challenge);})(),this.timeoutMs);
      if (!this.readCache) this.readCache = new Map();
      if(this.readVersions.get(cacheKey)===version)this.readCache.set(cacheKey, { entries, timestamp: Date.now() });
    }
    const account = this.currentAccount();
    currentId=account?(this.published.get(account.username.toLowerCase())?.id||account.cloudUid||null):null;
    return {
      entries: entries.slice(0, SCOREBOARD_LIMIT).map(entry => ({ ...entry, isCurrent: entry.id === currentId })),
      ownScore: account&&this.ownsSave(account,saveSystem) ? publicScore(account, saveSystem.data) : null,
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
    let disposed=false,busy=false,timer=null,lastEventRefresh=0;
    const queue=()=>{if(!disposed)timer=schedule(()=>refresh(false),options.intervalMs || 15000);};
    const stop=()=>{if(disposed)return;disposed=true;cancel(timer);events?.removeEventListener('focus',onEvent);events?.removeEventListener('online',onEvent);visibility?.removeEventListener?.('visibilitychange',onEvent);};
    const refresh=async(fromEvent=false)=>{
      if(disposed||busy)return;
      if(!isActive()){stop();return;}
      const now=Date.now();
      if(fromEvent && now-lastEventRefresh<8000)return;
      cancel(timer);
      if(!isVisible()){queue();return;}
      busy=true;
      lastEventRefresh=now;
      try{const board=await this.getBoard(saveSystem,mode,{...options.queryOptions?.(),fresh:true});if(!disposed&&isActive())await onBoard(board);}
      catch(error){if(!disposed)options.onError?.(error);}
      finally{busy=false;if(!isActive())stop();else queue();}
    };
    const onEvent=()=>refresh(true);
    events?.addEventListener('focus',onEvent);events?.addEventListener('online',onEvent);
    visibility?.addEventListener?.('visibilitychange',onEvent);queue();
    return stop;
  }
}

export const leaderboardManager = new LeaderboardManager();
