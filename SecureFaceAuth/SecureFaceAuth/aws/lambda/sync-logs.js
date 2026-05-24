/**
 * AWS Lambda — sync-logs
 * ──────────────────────
 * Receives batches of authentication log records from offline devices and
 * writes them to DynamoDB. Designed to be hooked behind API Gateway:
 *   POST /sync/logs   { "records": [ AuthLog, ... ] }
 *
 * Companion services (provision separately):
 *   • DynamoDB table:  secure-face-auth-logs  (PK: id  String)
 *   • S3 bucket:       secure-face-auth-logs  (optional cold archive)
 *
 * Runtime: nodejs20.x   Memory: 256 MB   Timeout: 10s
 */
'use strict';
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, BatchWriteCommand } = require('@aws-sdk/lib-dynamodb');

const TABLE = process.env.LOG_TABLE || 'secure-face-auth-logs';
const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));

exports.handler = async (event) => {
  try {
    const body = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
    const records = Array.isArray(body?.records) ? body.records : [];
    if (records.length === 0) return resp(400, { error: 'No records' });
    if (records.length > 50)  return resp(400, { error: 'Batch too large (max 50)' });

    // Chunk into BatchWrite-compliant groups of 25
    for (let i = 0; i < records.length; i += 25) {
      const chunk = records.slice(i, i + 25).map((r) => ({
        PutRequest: {
          Item: {
            id: String(r.id),
            userId: r.userId ?? null,
            success: !!r.success,
            matchScore: Number(r.matchScore ?? 0),
            livenessScore: Number(r.livenessScore ?? 0),
            timestamp: Number(r.timestamp ?? Date.now()),
            deviceId: String(r.deviceId ?? 'unknown'),
            metadata: r.metadata ?? null,
            ingestedAt: Date.now(),
          },
        },
      }));
      await ddb.send(new BatchWriteCommand({ RequestItems: { [TABLE]: chunk } }));
    }
    return resp(200, { accepted: records.length });
  } catch (e) {
    console.error(e);
    return resp(500, { error: e.message });
  }
};

const resp = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});
