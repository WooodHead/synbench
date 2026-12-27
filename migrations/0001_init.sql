-- SynBench 90 天只读脱敏站内搜索同义词与零结果简报记录表（仅存账号哈希，不存原始邮箱）
CREATE TABLE IF NOT EXISTS synbench_shares (
  id TEXT PRIMARY KEY,
  owner_hash TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  team_label TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  revoked_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_synbench_shares_owner_created
  ON synbench_shares (owner_hash, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_synbench_shares_expires
  ON synbench_shares (expires_at);
