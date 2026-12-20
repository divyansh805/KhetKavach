
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  PutCommand,
  GetCommand,
  QueryCommand,
} from '@aws-sdk/lib-dynamodb';

import { generateDeterministicWinterPlan } from '../src/engine/winterRulesEngine';
import type { FarmProfile, SavedPlanRecord } from '../src/types/khetkavach';

/**
 * KhetKavach AWS Lambda Function URL Handler
 * Runtime: Node.js 22.x
 * Database: Amazon DynamoDB
 *
 * Required environment variable:
 * DYNAMODB_TABLE=KhetKavach-VillageData
 */

interface LambdaFunctionUrlEvent {
  requestContext?: {
    http?: {
      method?: string;
    };
  };
  body?: string | null;
}

interface LambdaResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

const CORS_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': process.env.ALLOWED_ORIGIN || '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function respond(statusCode: number, data: unknown): LambdaResponse {
  return {
    statusCode,
    headers: CORS_HEADERS,
    body: JSON.stringify(data),
  };
}

// Reuse the DynamoDB client across Lambda invocations.
const TABLE_NAME = process.env.DYNAMODB_TABLE;

const dynamoClient = TABLE_NAME
  ? DynamoDBDocumentClient.from(
      new DynamoDBClient({})
    )
  : null;

function requireDynamoDB(): {
  client: DynamoDBDocumentClient;
  tableName: string;
} {
  if (!dynamoClient || !TABLE_NAME) {
    throw new Error('DynamoDB is not configured. Check DYNAMODB_TABLE.');
  }

  return {
    client: dynamoClient,
    tableName: TABLE_NAME,
  };
}

function isValidFarmProfile(input: unknown): input is FarmProfile {
  if (!input || typeof input !== 'object') return false;

  const p = input as FarmProfile;

  if (!p.location || typeof p.location.state !== 'string' || !p.location.state.trim()) {
    return false;
  }

  if (typeof p.location.district !== 'string' || !p.location.district.trim()) {
    return false;
  }

  if (!Array.isArray(p.crops) || !Array.isArray(p.livestock)) {
    return false;
  }

  if (p.crops.length === 0 && p.livestock.length === 0) {
    return false;
  }

  if (!p.resources || typeof p.resources !== 'object') {
    return false;
  }

  return true;
}

export async function handler(
  event: LambdaFunctionUrlEvent
): Promise<LambdaResponse> {
  const method = event.requestContext?.http?.method || 'POST';

  if (method === 'OPTIONS') {
    return respond(200, { ok: true });
  }

  if (method !== 'POST') {
    return respond(405, { error: 'Method not allowed.' });
  }

  let parsedBody: {
    action?: string;
    payload?: unknown;
  };

  try {
    parsedBody = event.body
      ? JSON.parse(event.body)
      : {};
  } catch {
    return respond(400, { error: 'Invalid JSON request body.' });
  }

  const { action, payload } = parsedBody;

  try {
    switch (action) {
      case 'generateWinterPlan': {
        if (!isValidFarmProfile(payload)) {
          return respond(400, {
            error: 'Invalid farm profile payload.',
          });
        }

        const plan = generateDeterministicWinterPlan(payload, {
          engineMode: 'aws-lambda',
        });

        return respond(200, { plan });
      }

      case 'createFarmProfile': {
        if (!isValidFarmProfile(payload)) {
          return respond(400, {
            error: 'Invalid farm profile payload.',
          });
        }

        const profile: FarmProfile = {
          ...payload,
          id: payload.id || 'farmer-profile-local',
          updatedAt: new Date().toISOString(),
        };

        const { client, tableName } = requireDynamoDB();

        await client.send(
          new PutCommand({
            TableName: tableName,
            Item: {
              pk: `PROFILE#${profile.id}`,
              sk: 'METADATA',
              entityType: 'FARM_PROFILE',
              data: profile,
            },
          })
        );

        return respond(200, {
          profile,
          storageMode: 'aws-dynamodb',
        });
      }

      case 'getFarmProfile': {
        const profileId =
          payload &&
          typeof payload === 'object' &&
          'profileId' in payload
            ? String(
                (payload as { profileId: string }).profileId
              )
            : 'farmer-profile-local';

        const { client, tableName } = requireDynamoDB();

        const result = await client.send(
          new GetCommand({
            TableName: tableName,
            Key: {
              pk: `PROFILE#${profileId}`,
              sk: 'METADATA',
            },
          })
        );

        return respond(200, {
          profile: result.Item?.data ?? null,
          storageMode: 'aws-dynamodb',
        });
      }

      case 'saveWinterPlan': {
        if (!payload || typeof payload !== 'object') {
          return respond(400, {
            error: 'Invalid saved plan payload.',
          });
        }

        const { client, tableName } = requireDynamoDB();

        const record: SavedPlanRecord = {
          ...(payload as SavedPlanRecord),
          storageMode: 'aws-dynamodb',
        };

        await client.send(
          new PutCommand({
            TableName: tableName,
            Item: {
              pk: 'SAVED_PLANS',
              sk: `${record.createdAt}#${record.id}`,
              entityType: 'SAVED_PLAN',
              data: record,
            },
          })
        );

        return respond(200, {
          record,
          storageMode: 'aws-dynamodb',
        });
      }

      case 'getSavedPlans': {
        const { client, tableName } = requireDynamoDB();

        const result = await client.send(
          new QueryCommand({
            TableName: tableName,
            KeyConditionExpression: 'pk = :pk',
            ExpressionAttributeValues: {
              ':pk': 'SAVED_PLANS',
            },
            ScanIndexForward: false,
          })
        );

        const plans = (result.Items || []).map(
          (item) => item.data
        );

        return respond(200, {
          plans,
          storageMode: 'aws-dynamodb',
        });
      }

      case 'generateNightBriefing': {
        if (!isValidFarmProfile(payload)) {
          return respond(400, {
            error: 'Invalid farm profile payload.',
          });
        }

        const plan = generateDeterministicWinterPlan(payload, {
          engineMode: 'aws-lambda',
        });

        return respond(200, {
          briefing: {
            generatedAt: new Date().toISOString(),
            overallRiskLevel: plan.overallRiskLevel,
            topSteps: plan.prioritySequence.slice(0, 3),
            shortages: plan.resourceGaps.filter(
              (gap) => gap.status === 'Shortage'
            ),
          },
        });
      }

      default:
        return respond(400, {
          error: `Unsupported action: ${String(action)}`,
        });
    }
  } catch (error) {
    console.error('KhetKavach Lambda error:', error);

    return respond(500, {
      error: 'KhetKavach API request failed.',
      details:
        error instanceof Error
          ? error.message
          : 'Unknown server error.',
    });
  }
}
