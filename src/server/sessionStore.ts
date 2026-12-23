import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';
import { SimWallet } from '../shared/simWallet';
import { NwcWallet } from './nwcWallet';

export interface WalletSession {
  id: string;
  simWallet: SimWallet;
  nwcWallet: NwcWallet;
  lastAccessMs: number;
}

const SESSION_COOKIE_NAME = 'me_sid';
const SESSION_ID_REGEX = /^[a-f0-9]{32}$/;

function parseCookieHeader(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (key) cookies[key] = val;
  }
  return cookies;
}

/**
 * Bounded in-memory session store giving every browser visitor isolated
 * SimWallet and NwcWallet instances instead of sharing global process state.
 */
export class WalletSessionStore {
  private sessions = new Map<string, WalletSession>();
  private readonly maxSessions: number;
  private readonly ttlMs: number;

  constructor(options?: { maxSessions?: number; ttlMs?: number }) {
    this.maxSessions = options?.maxSessions ?? 500;
    this.ttlMs = options?.ttlMs ?? 2 * 60 * 60 * 1000; // 2 hours idle TTL
  }

  private pruneExpired(now: number): void {
    for (const [id, session] of this.sessions.entries()) {
      if (now - session.lastAccessMs > this.ttlMs) {
        session.nwcWallet.disconnect();
        this.sessions.delete(id);
      }
    }
  }

  public getOrCreate(rawSessionId?: string): { session: WalletSession; isNew: boolean } {
    const now = Date.now();
    this.pruneExpired(now);

    if (rawSessionId && SESSION_ID_REGEX.test(rawSessionId)) {
      const existing = this.sessions.get(rawSessionId);
      if (existing) {
        existing.lastAccessMs = now;
        return { session: existing, isNew: false };
      }
    }

    // Evict oldest session if at capacity
    if (this.sessions.size >= this.maxSessions) {
      let oldestId: string | null = null;
      let oldestTime = Infinity;
      for (const [id, session] of this.sessions.entries()) {
        if (session.lastAccessMs < oldestTime) {
          oldestTime = session.lastAccessMs;
          oldestId = id;
        }
      }
      if (oldestId) {
        this.sessions.get(oldestId)?.nwcWallet.disconnect();
        this.sessions.delete(oldestId);
      }
    }

    const id = crypto.randomBytes(16).toString('hex');
    const session: WalletSession = {
      id,
      simWallet: new SimWallet(),
      nwcWallet: new NwcWallet(),
      lastAccessMs: now,
    };
    this.sessions.set(id, session);
    return { session, isNew: true };
  }

  public size(): number {
    return this.sessions.size;
  }
}

export function getSessionFromRequest(
  store: WalletSessionStore,
  req: Request,
  res: Response
): WalletSession {
  const cookies = parseCookieHeader(req.headers.cookie);
  const { session, isNew } = store.getOrCreate(cookies[SESSION_COOKIE_NAME]);
  if (isNew) {
    res.setHeader(
      'Set-Cookie',
      `${SESSION_COOKIE_NAME}=${session.id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=7200`
    );
  }
  return session;
}

export function createSessionMiddleware(store: WalletSessionStore) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const session = getSessionFromRequest(store, req, res);
    res.locals.walletSession = session;
    next();
  };
}
