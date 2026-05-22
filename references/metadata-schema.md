# Metadata Schema

## Manifest Schema

The `manifest.json` file tracks all documents in the knowledge base.

```json
{
  "version": "0.1.0",
  "lastUpdated": "2026-05-22T00:00:00.000Z",
  "documents": [
    {
      "objectId": "start-with-ets-stage",
      "title": "Stage模型",
      "hash": "abc123def456",
      "lastUpdated": "2026-05-22T00:00:00.000Z",
      "filePath": "start-with-ets-stage.md"
    }
  ],
  "catalogs": ["harmonyos-guides"]
}
```

### Fields

| Field | Type | Description |
|-------|------|-------------|
| `version` | string | Schema version |
| `lastUpdated` | string\|null | Last update timestamp (ISO 8601) |
| `documents` | array | List of document entries |
| `catalogs` | array | List of catalog names |

### Document Entry

| Field | Type | Description |
|-------|------|-------------|
| `objectId` | string | Unique document identifier |
| `title` | string | Document title |
| `hash` | string | MD5 hash of Markdown content |
| `lastUpdated` | string | Last update timestamp (ISO 8601) |
| `filePath` | string | Relative path to Markdown file |

## Document File Format

Each document is stored as a Markdown file named `{objectId}.md`.

### Structure

```markdown
# Document Title

## Section 1

Content...

## Section 2

Content...
```

### Rules

- File name: `{objectId}.md`
- Encoding: UTF-8
- Line endings: LF (\n)
- No frontmatter (plain Markdown)
- Images: Links preserved, not downloaded
- Code blocks: Fenced with language identifier

## Catalog Tree Schema

The `catalog-tree.json` file stores the documentation structure.

```json
[
  {
    "objectId": "start-overview",
    "title": "概述",
    "path": "start-overview",
    "children": [
      {
        "objectId": "start-with-ets-stage",
        "title": "Stage模型",
        "path": "start-overview/start-with-ets-stage",
        "children": []
      }
    ]
  }
]
```

### Fields

| Field | Type | Description |
|-------|------|-------------|
| `objectId` | string | Node identifier |
| `title` | string | Display title |
| `path` | string | Full path from root |
| `children` | array | Child nodes |
