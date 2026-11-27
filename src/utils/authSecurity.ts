/**
 * Cryptographic security utilities for admin authentication
 * Uses browser-native Web Crypto API (SHA-256) with pure-JS SHA-256 fallback
 * for older mobile WebViews or non-HTTPS contexts, plus salting and brute-force throttling.
 */

import { defaultAuthConfig, StoredAuthConfig } from '../data/authConfig';
import { safeStorageGet, safeStorageSet, safeStorageRemove } from './browserSafe';

export type { StoredAuthConfig };

const AUTH_CONFIG_KEY = 'douzandeh_admin_auth_config_v1';
const ATTEMPTS_KEY = 'douzandeh_admin_login_attempts';
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes lockout

// Default cryptographic salt from config
const DEFAULT_SALT = defaultAuthConfig.salt;

/**
 * Pure-JS SHA-256 implementation (FIPS 180-4) used as a fallback
 * when Web Crypto API (crypto.subtle) is unavailable (e.g. non-HTTPS or older mobile WebViews).
 */
function sha256Fallback(message: string): string {
  const bytes = new TextEncoder().encode(message);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const w = new Uint32Array(64);
  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, w[i - 15]) ^ rotr(18, w[i - 15]) ^ (w[i - 15] >>> 3);
      const s1 = rotr(17, w[i - 2]) ^ rotr(19, w[i - 2]) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((val) => val.toString(16).padStart(8, '0'))
    .join('');
}

// SHA-256 hash function using browser native Web Crypto with pure-JS fallback
export async function sha256Hash(text: string, salt: string = DEFAULT_SALT): Promise<string> {
  const input = text + ':' + salt;
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle && typeof crypto.subtle.digest === 'function') {
      const encoder = new TextEncoder();
      const data = encoder.encode(input);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // Fallback to pure-JS SHA-256
  }
  return sha256Fallback(input);
}

export function getStoredAuthConfig(): StoredAuthConfig {
  try {
    const saved = safeStorageGet('local', AUTH_CONFIG_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object' && parsed.usernameHash && parsed.passwordHash && parsed.salt) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Could not read auth config', e);
  }
  return defaultAuthConfig;
}

export async function setAdminCredentials(username: string, password: string): Promise<void> {
  const salt = 'salt_' + Math.random().toString(36).substring(2) + '_' + Date.now();
  const usernameHash = await sha256Hash(username.trim().toLowerCase(), salt);
  const passwordHash = await sha256Hash(password.trim(), salt);

  const config: StoredAuthConfig = {
    usernameHash,
    passwordHash,
    salt,
    isCustomized: true,
    updatedAt: new Date().toISOString(),
  };

  safeStorageSet('local', AUTH_CONFIG_KEY, JSON.stringify(config));
  clearFailedAttempts();
}

export function resetCredentialsToDefault(): void {
  safeStorageRemove('local', AUTH_CONFIG_KEY);
  clearFailedAttempts();
}

export interface LockoutStatus {
  isLocked: boolean;
  remainingSeconds: number;
  failedCount: number;
}

export function checkLockoutStatus(): LockoutStatus {
  try {
    const data = safeStorageGet('local', ATTEMPTS_KEY);
    if (!data) return { isLocked: false, remainingSeconds: 0, failedCount: 0 };

    const parsed = JSON.parse(data);
    const count = typeof parsed?.count === 'number' ? parsed.count : 0;
    const lockUntil = typeof parsed?.lockUntil === 'number' ? parsed.lockUntil : null;
    const now = Date.now();

    if (lockUntil && now < lockUntil) {
      const remainingSeconds = Math.ceil((lockUntil - now) / 1000);
      return { isLocked: true, remainingSeconds, failedCount: count || MAX_FAILED_ATTEMPTS };
    }

    if (lockUntil && now >= lockUntil) {
      clearFailedAttempts();
      return { isLocked: false, remainingSeconds: 0, failedCount: 0 };
    }

    return { isLocked: false, remainingSeconds: 0, failedCount: count };
  } catch {
    return { isLocked: false, remainingSeconds: 0, failedCount: 0 };
  }
}

export function recordFailedAttempt(): LockoutStatus {
  try {
    const current = checkLockoutStatus();
    const newCount = current.failedCount + 1;
    const now = Date.now();

    let lockUntil: number | null = null;
    if (newCount >= MAX_FAILED_ATTEMPTS) {
      lockUntil = now + LOCKOUT_DURATION_MS;
    }

    safeStorageSet(
      'local',
      ATTEMPTS_KEY,
      JSON.stringify({
        count: newCount,
        lockUntil,
        lastAttempt: now,
      })
    );

    return {
      isLocked: newCount >= MAX_FAILED_ATTEMPTS,
      remainingSeconds: lockUntil ? Math.ceil(LOCKOUT_DURATION_MS / 1000) : 0,
      failedCount: newCount,
    };
  } catch {
    return { isLocked: false, remainingSeconds: 0, failedCount: 1 };
  }
}

export function clearFailedAttempts(): void {
  safeStorageRemove('local', ATTEMPTS_KEY);
}

/**
 * Validates credentials using cryptographic SHA-256 hash comparison
 */
export async function verifyCredentials(username: string, password: string): Promise<boolean> {
  const lockout = checkLockoutStatus();
  if (lockout.isLocked) {
    return false;
  }

  // Artificial timing protection to mitigate side-channel timing analysis
  await new Promise((resolve) => setTimeout(resolve, 400));

  const authConfig = getStoredAuthConfig();
  const inputUserClean = username.trim().toLowerCase();
  const inputPassClean = password.trim();

  if (authConfig.isCustomized) {
    const inputUserHash = await sha256Hash(inputUserClean, authConfig.salt);
    const inputPassHash = await sha256Hash(inputPassClean, authConfig.salt);

    if (inputUserHash === authConfig.usernameHash && inputPassHash === authConfig.passwordHash) {
      clearFailedAttempts();
      return true;
    }
  } else {
    const inputUserHash = await sha256Hash(inputUserClean, defaultAuthConfig.salt);
    const inputPassHash = await sha256Hash(inputPassClean, defaultAuthConfig.salt);

    if (inputUserHash === defaultAuthConfig.usernameHash && inputPassHash === defaultAuthConfig.passwordHash) {
      clearFailedAttempts();
      return true;
    }
  }

  recordFailedAttempt();
  return false;
}
