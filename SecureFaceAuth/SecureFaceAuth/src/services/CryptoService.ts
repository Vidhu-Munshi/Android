/**
 * CryptoService — AES-256-GCM for opportunistic encryption of payloads
 * (e.g. metadata blobs synced to AWS).
 *
 * Realm itself encrypts the on-disk file via AES-256+HMAC-SHA-256 (see RealmService).
 */
import 'react-native-quick-crypto';
import crypto from 'crypto';

const ALGO = 'aes-256-gcm';

export class CryptoService {
  static encrypt(plaintext: string, keyBase64: string): {
    ciphertext: string; iv: string; tag: string;
  } {
    const key = Buffer.from(keyBase64, 'base64');
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv(ALGO, key, iv);
    const enc = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    return {
      ciphertext: enc.toString('base64'),
      iv: iv.toString('base64'),
      tag: cipher.getAuthTag().toString('base64'),
    };
  }

  static decrypt(ciphertextB64: string, ivB64: string, tagB64: string, keyBase64: string): string {
    const key = Buffer.from(keyBase64, 'base64');
    const iv = Buffer.from(ivB64, 'base64');
    const decipher = crypto.createDecipheriv(ALGO, key, iv);
    decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
    const dec = Buffer.concat([
      decipher.update(Buffer.from(ciphertextB64, 'base64')),
      decipher.final(),
    ]);
    return dec.toString('utf8');
  }

  static generateKey(): string {
    return crypto.randomBytes(32).toString('base64');
  }
}
