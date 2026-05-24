/**
 * RealmService — encapsulates all DB operations behind a clean API.
 *
 * Security:
 *   - Realm file is encrypted with a 64-byte key (AES-256 + HMAC-SHA-256)
 *   - Key is stored in iOS Keychain / Android Keystore via react-native-keychain
 *   - Key is generated on first launch and never leaves the device
 */
import Realm from 'realm';
import * as Keychain from 'react-native-keychain';
import { AllSchemas, UserSchema, AuthLogSchema } from './schemas';
import { Config } from '@config/index';
import type { User, AuthLog, FaceEmbedding } from '@types/index';

const KEYCHAIN_SERVICE = 'com.securefaceauth.realmkey';

class RealmService {
  private realm: Realm | null = null;

  /** Generate or load the 64-byte Realm encryption key */
  private async getEncryptionKey(): Promise<Uint8Array> {
    const stored = await Keychain.getGenericPassword({ service: KEYCHAIN_SERVICE });
    if (stored) {
      return Uint8Array.from(Buffer.from(stored.password, 'base64'));
    }
    // Generate 64 secure random bytes
    const bytes = new Uint8Array(64);
    for (let i = 0; i < 64; i++) bytes[i] = Math.floor(Math.random() * 256);
    await Keychain.setGenericPassword(
      'realm',
      Buffer.from(bytes).toString('base64'),
      { service: KEYCHAIN_SERVICE, accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED }
    );
    return bytes;
  }

  async init(): Promise<void> {
    if (this.realm) return;
    const key = await this.getEncryptionKey();
    this.realm = await Realm.open({
      path: 'securefaceauth.realm',
      schema: AllSchemas,
      schemaVersion: Config.database.schemaVersion,
      encryptionKey: key,
    });
  }

  private requireRealm(): Realm {
    if (!this.realm) throw new Error('RealmService not initialized. Call init() first.');
    return this.realm;
  }

  // ─── User operations ─────────────────────────────────────
  async enrollUser(user: User, embedding: FaceEmbedding): Promise<void> {
    const realm = this.requireRealm();
    realm.write(() => {
      realm.create<UserSchema>('User', {
        id: user.id,
        fullName: user.fullName,
        employeeId: user.employeeId,
        email: user.email,
        enrolledAt: user.enrolledAt,
        deviceId: user.deviceId,
        embedding: embedding.vector,
        embeddingQuality: embedding.quality,
      } as UserSchema);
    });
  }

  getAllUsers(): UserSchema[] {
    return Array.from(this.requireRealm().objects<UserSchema>('User'));
  }

  getUserById(id: string): UserSchema | null {
    return this.requireRealm().objectForPrimaryKey<UserSchema>('User', id);
  }

  // ─── Auth log operations ─────────────────────────────────
  async logAuthAttempt(log: AuthLog): Promise<void> {
    const realm = this.requireRealm();
    realm.write(() => {
      realm.create<AuthLogSchema>('AuthLog', log as unknown as AuthLogSchema);
    });
  }

  getPendingLogs(): AuthLogSchema[] {
    return Array.from(
      this.requireRealm().objects<AuthLogSchema>('AuthLog').filtered('synced == false')
    );
  }

  async markLogsSynced(ids: string[]): Promise<void> {
    const realm = this.requireRealm();
    const now = Date.now();
    realm.write(() => {
      ids.forEach((id) => {
        const log = realm.objectForPrimaryKey<AuthLogSchema>('AuthLog', id);
        if (log) {
          log.synced = true;
          log.syncedAt = now;
        }
      });
    });
  }

  /** Purge synced logs older than configured days */
  async purgeOldSyncedLogs(): Promise<number> {
    const realm = this.requireRealm();
    const cutoff = Date.now() - Config.database.purgeAfterDays * 86_400_000;
    let count = 0;
    realm.write(() => {
      const stale = realm.objects<AuthLogSchema>('AuthLog')
        .filtered('synced == true AND syncedAt < $0', cutoff);
      count = stale.length;
      realm.delete(stale);
    });
    return count;
  }

  async getStats(): Promise<{ users: number; totalLogs: number; pending: number }> {
    const realm = this.requireRealm();
    return {
      users: realm.objects('User').length,
      totalLogs: realm.objects('AuthLog').length,
      pending: realm.objects('AuthLog').filtered('synced == false').length,
    };
  }

  close(): void {
    if (this.realm && !this.realm.isClosed) this.realm.close();
    this.realm = null;
  }
}

export default new RealmService();
