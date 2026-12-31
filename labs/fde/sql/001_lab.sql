CREATE TABLE IF NOT EXISTS ingestion (
  source text NOT NULL,
  tenant text NOT NULL,
  event_id text NOT NULL,
  PRIMARY KEY (source, tenant, event_id)
);

CREATE TABLE IF NOT EXISTS tickets (
  tenant text NOT NULL,
  ticket_id text NOT NULL,
  version integer NOT NULL CHECK (version > 0),
  subject text NOT NULL,
  category text NOT NULL CHECK (category IN ('billing', 'access', 'other')),
  team text NOT NULL,
  status text NOT NULL DEFAULT 'open',
  PRIMARY KEY (tenant, ticket_id)
);

CREATE TABLE IF NOT EXISTS ticket_audit (
  audit_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant text NOT NULL,
  ticket_id text NOT NULL,
  actor text NOT NULL,
  old_team text NOT NULL,
  new_team text NOT NULL,
  reason text NOT NULL
);

CREATE TABLE IF NOT EXISTS stock (
  tenant text NOT NULL,
  warehouse text NOT NULL,
  sku text NOT NULL,
  version integer NOT NULL CHECK (version > 0),
  available integer NOT NULL CHECK (available >= 0),
  PRIMARY KEY (tenant, warehouse, sku)
);

CREATE TABLE IF NOT EXISTS stock_checkpoint (
  tenant text NOT NULL,
  stream text NOT NULL,
  source_offset integer NOT NULL CHECK (source_offset >= 0),
  PRIMARY KEY (tenant, stream)
);
