/**
 * Realm DB schemas — type-safe with native AES-256 encryption at rest.
 * Encryption key (64 bytes) is generated on first launch and stored in Keychain.
 */
import Realm from 'realm';

export class UserSchema extends Realm.Object<UserSchema> {
  id!: string;
  fullName!: string;
  employeeId!: string;
  email?: string;
  enrolledAt!: number;
  deviceId!: string;
  embedding!: Realm.List<number>;
  embeddingQuality!: number;

  static schema: Realm.ObjectSchema = {
    name: 'User',
    primaryKey: 'id',
    properties: {
      id: 'string',
      fullName: 'string',
      employeeId: { type: 'string', indexed: true },
      email: 'string?',
      enrolledAt: 'int',
      deviceId: 'string',
      embedding: 'float[]',
      embeddingQuality: 'float',
    },
  };
}

export class AuthLogSchema extends Realm.Object<AuthLogSchema> {
  id!: string;
  userId?: string;
  success!: boolean;
  matchScore!: number;
  livenessScore!: number;
  timestamp!: number;
  deviceId!: string;
  synced!: boolean;
  syncedAt?: number;
  metadata?: string;

  static schema: Realm.ObjectSchema = {
    name: 'AuthLog',
    primaryKey: 'id',
    properties: {
      id: 'string',
      userId: 'string?',
      success: { type: 'bool', indexed: true },
      matchScore: 'float',
      livenessScore: 'float',
      timestamp: { type: 'int', indexed: true },
      deviceId: 'string',
      synced: { type: 'bool', indexed: true },
      syncedAt: 'int?',
      metadata: 'string?',
    },
  };
}

export class SettingsSchema extends Realm.Object<SettingsSchema> {
  key!: string;
  value!: string;

  static schema: Realm.ObjectSchema = {
    name: 'Settings',
    primaryKey: 'key',
    properties: {
      key: 'string',
      value: 'string',
    },
  };
}

export const AllSchemas = [UserSchema, AuthLogSchema, SettingsSchema];
