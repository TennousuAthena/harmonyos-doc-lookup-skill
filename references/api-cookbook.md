# HarmonyOS Documentation API Cookbook

## API Endpoints

Base URL: `https://svc-drcn.developer.huawei.com/community/servlet/consumer/cn/documentPortal`

### 1. Get Catalog Tree

Fetch the documentation directory structure.

**Endpoint:** `POST /getCatalogTree`

**Request Body:**
```json
{
  "language": "cn",
  "catalogName": "harmonyos-guides",
  "objectId": "start-overview"
}
```

**Parameters:**
- `language` (string): Language code. Default: `"cn"`
- `catalogName` (string): Catalog name. Default: `"harmonyos-guides"`
- `objectId` (string): Root object ID. Default: `"start-overview"`

**Response:**
```json
{
  "code": 0,
  "data": [
    {
      "objectId": "start-overview",
      "title": "概述",
      "children": [
        {
          "objectId": "start-with-ets-stage",
          "title": "Stage模型",
          "children": []
        }
      ]
    }
  ]
}
```

**curl Example:**
```bash
curl -X POST 'https://svc-drcn.developer.huawei.com/community/servlet/consumer/cn/documentPortal/getCatalogTree' \
  -H 'Content-Type: application/json' \
  -d '{"language":"cn","catalogName":"harmonyos-guides","objectId":"start-overview"}'
```

### 2. Get Document by ID

Fetch a specific document's content.

**Endpoint:** `POST /getDocumentById`

**Request Body:**
```json
{
  "objectId": "start-with-ets-stage",
  "version": "",
  "catalogName": "harmonyos-guides",
  "language": "cn"
}
```

**Parameters:**
- `objectId` (string, required): Document ID
- `version` (string): Document version. Default: `""` (latest)
- `catalogName` (string): Catalog name. Default: `"harmonyos-guides"`
- `language` (string): Language code. Default: `"cn"`

**Response:**
```json
{
  "code": 0,
  "data": {
    "objectId": "start-with-ets-stage",
    "title": "Stage模型",
    "content": "<h1>Stage模型</h1><p>...</p>"
  }
}
```

**curl Example:**
```bash
curl -X POST 'https://svc-drcn.developer.huawei.com/community/servlet/consumer/cn/documentPortal/getDocumentById' \
  -H 'Content-Type: application/json' \
  -d '{"objectId":"start-with-ets-stage","version":"","catalogName":"harmonyos-guides","language":"cn"}'
```

## Error Handling

### Error Codes

| Code | Description | Handling |
|------|-------------|----------|
| 0 | Success | - |
| -1 | General error | Retry or log error |
| 404 | Document not found | Skip document |
| 500 | Server error | Retry with backoff |

### Network Errors

- **Timeout**: Retry up to 3 times with exponential backoff
- **Connection refused**: Check network connectivity
- **Rate limiting**: Wait and retry

## Rate Limiting

The API does not have documented rate limits, but it's recommended to:
- Add small delays between requests (100-500ms)
- Batch requests when possible
- Handle 429 responses with appropriate wait times
