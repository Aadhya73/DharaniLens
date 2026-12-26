#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/5cbe26710ca7afc954601e341de0cb50085e04e0659cb2f728fbdc76d8f64090/contract';
import endContract from '../../snapshots/5cbe26710ca7afc954601e341de0cb50085e04e0659cb2f728fbdc76d8f64090/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  foreignKey,
  lit,
  sql,
  unique,
} from '@prisma/orm-sqlite/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        table: 'Applicant',
        columns: [
          col('address', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('caseId', 'INTEGER', { notNull: true, codecRef: { codecId: 'sqlite/integer@1' } }),
          col('createdAt', 'TEXT', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'sqlite/datetime@1' },
          }),
          col('email', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('fullName', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('id', 'INTEGER PRIMARY KEY AUTOINCREMENT'),
          col('phone', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
        ],
        constraints: [unique(['caseId']), foreignKey(['caseId'], 'Case', ['id'])],
      }),
      this.createTable({
        table: 'AuditLog',
        columns: [
          col('action', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('actor', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('caseId', 'INTEGER', { notNull: true, codecRef: { codecId: 'sqlite/integer@1' } }),
          col('createdAt', 'TEXT', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'sqlite/datetime@1' },
          }),
          col('details', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('id', 'INTEGER PRIMARY KEY AUTOINCREMENT'),
        ],
        constraints: [foreignKey(['caseId'], 'Case', ['id'])],
      }),
      this.createTable({
        table: 'Case',
        columns: [
          col('caseNumber', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('createdAt', 'TEXT', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'sqlite/datetime@1' },
          }),
          col('description', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('district', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('id', 'INTEGER PRIMARY KEY AUTOINCREMENT'),
          col('status', 'TEXT', {
            notNull: true,
            default: lit('PENDING'),
            codecRef: { codecId: 'sqlite/text@1' },
          }),
          col('tehsil', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('title', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('updatedAt', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/datetime@1' } }),
          col('village', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
        ],
        constraints: [unique(['caseNumber'])],
      }),
      this.createTable({
        table: 'Document',
        columns: [
          col('caseId', 'INTEGER', { notNull: true, codecRef: { codecId: 'sqlite/integer@1' } }),
          col('createdAt', 'TEXT', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'sqlite/datetime@1' },
          }),
          col('documentType', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('fileHash', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('fileName', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('filePath', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('id', 'INTEGER PRIMARY KEY AUTOINCREMENT'),
          col('language', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('ocrStatus', 'TEXT', {
            notNull: true,
            default: lit('PENDING'),
            codecRef: { codecId: 'sqlite/text@1' },
          }),
        ],
        constraints: [foreignKey(['caseId'], 'Case', ['id'])],
      }),
      this.createTable({
        table: 'LandParcel',
        columns: [
          col('area', 'REAL', { codecRef: { codecId: 'sqlite/real@1' } }),
          col('areaUnit', 'TEXT', {
            notNull: true,
            default: lit('HECTARE'),
            codecRef: { codecId: 'sqlite/text@1' },
          }),
          col('caseId', 'INTEGER', { notNull: true, codecRef: { codecId: 'sqlite/integer@1' } }),
          col('createdAt', 'TEXT', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'sqlite/datetime@1' },
          }),
          col('gataNumber', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('id', 'INTEGER PRIMARY KEY AUTOINCREMENT'),
          col('khasraNumber', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('khataNumber', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
        ],
        constraints: [foreignKey(['caseId'], 'Case', ['id'])],
      }),
      this.createIndex({
        table: 'AuditLog',
        index: 'AuditLog_caseId_idx_f7093793',
        columns: ['caseId'],
      }),
      this.createIndex({
        table: 'Document',
        index: 'Document_caseId_idx_f7093793',
        columns: ['caseId'],
      }),
      this.createIndex({
        table: 'LandParcel',
        index: 'LandParcel_caseId_idx_f7093793',
        columns: ['caseId'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
