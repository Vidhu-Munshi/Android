# AWS Sync Backend (optional)

The mobile app works **fully offline**. AWS is used only to receive synced
audit logs when connectivity returns.

## One-time provisioning (AWS CLI)

```bash
# 1. DynamoDB table
aws dynamodb create-table \
  --table-name secure-face-auth-logs \
  --attribute-definitions AttributeName=id,AttributeType=S \
  --key-schema AttributeName=id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region ap-south-1

# 2. IAM role for Lambda
aws iam create-role \
  --role-name SecureFaceAuthLambdaRole \
  --assume-role-policy-document file://iam/trust-policy.json
aws iam put-role-policy \
  --role-name SecureFaceAuthLambdaRole \
  --policy-name SecureFaceAuthLambdaPolicy \
  --policy-document file://iam/lambda-role.json

# 3. Package & deploy Lambda
cd lambda && zip -r sync-logs.zip sync-logs.js
aws lambda create-function \
  --function-name secure-face-auth-sync-logs \
  --runtime nodejs20.x \
  --handler sync-logs.handler \
  --zip-file fileb://sync-logs.zip \
  --role arn:aws:iam::<ACCOUNT_ID>:role/SecureFaceAuthLambdaRole \
  --memory-size 256 --timeout 10 \
  --environment Variables="{LOG_TABLE=secure-face-auth-logs}"

# 4. API Gateway (HTTP API)
aws apigatewayv2 create-api \
  --name secure-face-auth \
  --protocol-type HTTP \
  --target arn:aws:lambda:ap-south-1:<ACCOUNT_ID>:function:secure-face-auth-sync-logs
```

Copy the resulting invoke URL into `.env` as `AWS_API_GATEWAY_URL`.
