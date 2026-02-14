import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { nanoid } from 'nanoid';

function id() {
  return text('id').primaryKey().$defaultFn(() => nanoid());
}

function timestamp(name: string) {
  return integer(name, { mode: 'timestamp' });
}

// Auth.js tables
export const users = sqliteTable('users', {
  id: id(),
  name: text('name'),
  email: text('email').notNull().unique(),
  emailVerified: timestamp('emailVerified'),
  image: text('image'),
  createdAt: timestamp('createdAt').$defaultFn(() => new Date()),
});

export const accounts = sqliteTable('accounts', {
  id: id(),
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  provider: text('provider').notNull(),
  providerAccountId: text('providerAccountId').notNull(),
  refresh_token: text('refresh_token'),
  access_token: text('access_token'),
  expires_at: integer('expires_at'),
  token_type: text('token_type'),
  scope: text('scope'),
  id_token: text('id_token'),
  session_state: text('session_state'),
});

export const sessions = sqliteTable('sessions', {
  id: id(),
  sessionToken: text('sessionToken').notNull().unique(),
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expires: timestamp('expires').notNull(),
});

export const verificationTokens = sqliteTable('verificationTokens', {
  identifier: text('identifier').notNull(),
  token: text('token').notNull().unique(),
  expires: timestamp('expires').notNull(),
});

// App tables
export const profiles = sqliteTable('profiles', {
  id: id(),
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  slug: text('slug').notNull(),
  industry: text('industry').notNull(),
  brandVoice: text('brandVoice', { mode: 'json' }).notNull(),
  audience: text('audience', { mode: 'json' }).notNull(),
  guidelines: text('guidelines', { mode: 'json' }).notNull(),
  platforms: text('platforms', { mode: 'json' }),
  contentDefaults: text('contentDefaults', { mode: 'json' }).notNull(),
  brand: text('brand', { mode: 'json' }),
  logoPath: text('logoPath'),
  createdAt: timestamp('createdAt').$defaultFn(() => new Date()),
  updatedAt: timestamp('updatedAt').$defaultFn(() => new Date()),
});

export const generations = sqliteTable('generations', {
  id: id(),
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  profileId: text('profileId').references(() => profiles.id, { onDelete: 'set null' }),
  topic: text('topic').notNull(),
  brief: text('brief', { mode: 'json' }).notNull(),
  formats: text('formats', { mode: 'json' }),
  provider: text('provider').notNull(),
  model: text('model'),
  options: text('options', { mode: 'json' }),
  status: text('status', { enum: ['pending', 'running', 'completed', 'failed'] }).notNull().default('pending'),
  result: text('result', { mode: 'json' }),
  error: text('error'),
  startedAt: timestamp('startedAt'),
  completedAt: timestamp('completedAt'),
  createdAt: timestamp('createdAt').$defaultFn(() => new Date()),
});

export const mediaAssets = sqliteTable('mediaAssets', {
  id: id(),
  generationId: text('generationId').notNull().references(() => generations.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  format: text('format').notNull(),
  filename: text('filename').notNull(),
  width: integer('width'),
  height: integer('height'),
  storagePath: text('storagePath').notNull(),
  prompt: text('prompt'),
  mimeType: text('mimeType'),
  sizeBytes: integer('sizeBytes'),
  createdAt: timestamp('createdAt').$defaultFn(() => new Date()),
});

export const apiKeys = sqliteTable('apiKeys', {
  id: id(),
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  provider: text('provider').notNull(),
  encryptedKey: text('encryptedKey').notNull(),
  label: text('label'),
  lastUsed: timestamp('lastUsed'),
  createdAt: timestamp('createdAt').$defaultFn(() => new Date()),
});
