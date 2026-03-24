-- Hermes Orchestrator Database Schema
-- SQLite schema for multi-agent orchestration service

-- Enable foreign keys
PRAGMA foreign_keys = ON;

-- ========== AGENT REGISTRY ==========

-- Registered AI agents
CREATE TABLE agents (
    id TEXT PRIMARY KEY,                    -- UUID v4
    name TEXT NOT NULL,                     -- Human-readable name
    endpoint TEXT NOT NULL,                 -- Agent API endpoint (e.g., http://localhost:8642)
    capabilities JSON NOT NULL DEFAULT '[]', -- JSON array of capabilities
    status TEXT NOT NULL DEFAULT 'offline', -- online, offline, busy, error
    last_heartbeat TIMESTAMP,               -- Last heartbeat timestamp
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    metadata JSON DEFAULT '{}'              -- Additional agent metadata
);

-- Agent capabilities index (for faster filtering)
CREATE VIRTUAL TABLE agent_capabilities_fts USING fts5(
    agent_id,
    capabilities,
    content='agents',
    content_rowid='rowid'
);

-- ========== TASK QUEUE ==========

-- Task definitions
CREATE TABLE tasks (
    id TEXT PRIMARY KEY,                    -- UUID v4
    type TEXT NOT NULL,                     -- task type (code, research, content, etc.)
    title TEXT NOT NULL,                    -- Human-readable title
    description TEXT,                       -- Detailed description
    payload JSON NOT NULL DEFAULT '{}',     -- Task data/parameters
    priority INTEGER DEFAULT 0,             -- 0=low, 1=normal, 2=high, 3=critical
    status TEXT NOT NULL DEFAULT 'pending', -- pending, assigned, running, completed, failed, cancelled
    assigned_agent_id TEXT,                 -- Currently assigned agent
    created_by TEXT,                        -- User/customer who created task
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    result JSON,                            -- Task result/output
    error TEXT,                             -- Error message if failed
    FOREIGN KEY (assigned_agent_id) REFERENCES agents(id) ON DELETE SET NULL
);

-- Task dependencies (tasks that must complete before this one)
CREATE TABLE task_dependencies (
    task_id TEXT NOT NULL,
    depends_on_task_id TEXT NOT NULL,
    PRIMARY KEY (task_id, depends_on_task_id),
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    FOREIGN KEY (depends_on_task_id) REFERENCES tasks(id) ON DELETE CASCADE
);

-- Task requirements (capabilities needed)
CREATE TABLE task_requirements (
    task_id TEXT NOT NULL,
    capability TEXT NOT NULL,
    level TEXT DEFAULT 'required',          -- required, preferred, optional
    PRIMARY KEY (task_id, capability),
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
);

-- ========== USAGE TRACKING ==========

-- Agent usage sessions
CREATE TABLE usage_sessions (
    id TEXT PRIMARY KEY,                    -- UUID v4
    agent_id TEXT NOT NULL,
    task_id TEXT,                           -- Optional: associated task
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP,
    input_tokens INTEGER DEFAULT 0,
    output_tokens INTEGER DEFAULT 0,
    total_tokens INTEGER DEFAULT 0,
    cost_usd REAL DEFAULT 0.0,              -- Calculated cost
    metadata JSON DEFAULT '{}',             -- Additional usage data
    FOREIGN KEY (agent_id) REFERENCES agents(id),
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL
);

-- Token usage by model/provider
CREATE TABLE token_usage (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    model TEXT NOT NULL,                    -- Model name (e.g., "claude-3-opus")
    provider TEXT NOT NULL,                 -- Provider (e.g., "anthropic")
    input_tokens INTEGER DEFAULT 0,
    output_tokens INTEGER DEFAULT 0,
    cost_per_1k_input REAL,                 -- Cost per 1k input tokens
    cost_per_1k_output REAL,                -- Cost per 1k output tokens
    total_cost REAL DEFAULT 0.0,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES usage_sessions(id) ON DELETE CASCADE
);

-- ========== BILLING ==========

-- Customers/tenants
CREATE TABLE customers (
    id TEXT PRIMARY KEY,                    -- UUID v4
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    stripe_customer_id TEXT UNIQUE,         -- Stripe customer ID
    status TEXT DEFAULT 'active',           -- active, suspended, cancelled
    billing_tier TEXT DEFAULT 'basic',      -- basic, pro, enterprise
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    metadata JSON DEFAULT '{}'
);

-- Subscriptions
CREATE TABLE subscriptions (
    id TEXT PRIMARY KEY,                    -- UUID v4
    customer_id TEXT NOT NULL,
    stripe_subscription_id TEXT UNIQUE,
    plan TEXT NOT NULL,                     -- basic, pro, enterprise
    status TEXT NOT NULL,                   -- active, past_due, cancelled, incomplete
    current_period_start TIMESTAMP,
    current_period_end TIMESTAMP,
    cancel_at_period_end BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id)
);

-- Invoices
CREATE TABLE invoices (
    id TEXT PRIMARY KEY,                    -- UUID v4
    customer_id TEXT NOT NULL,
    stripe_invoice_id TEXT UNIQUE,
    amount_due INTEGER NOT NULL,            -- In cents
    amount_paid INTEGER DEFAULT 0,
    status TEXT NOT NULL,                   -- draft, open, paid, void, uncollectible
    period_start TIMESTAMP,
    period_end TIMESTAMP,
    due_date TIMESTAMP,
    paid_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    pdf_url TEXT,                           -- Stripe invoice PDF URL
    FOREIGN KEY (customer_id) REFERENCES customers(id)
);

-- Invoice line items (usage-based charges)
CREATE TABLE invoice_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_id TEXT NOT NULL,
    description TEXT NOT NULL,
    quantity INTEGER DEFAULT 1,
    unit_amount INTEGER NOT NULL,           -- In cents
    amount INTEGER NOT NULL,                -- quantity * unit_amount
    usage_session_id TEXT,                  -- Link to usage session
    metadata JSON DEFAULT '{}',
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
    FOREIGN KEY (usage_session_id) REFERENCES usage_sessions(id) ON DELETE SET NULL
);

-- ========== AUDIT LOG ==========

-- System audit log
CREATE TABLE audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_type TEXT NOT NULL,               -- agent_registered, task_created, task_completed, etc.
    entity_type TEXT NOT NULL,              -- agent, task, customer, etc.
    entity_id TEXT NOT NULL,                -- ID of the affected entity
    user_id TEXT,                           -- Who performed the action
    old_values JSON,                        -- Previous values (for updates)
    new_values JSON,                        -- New values
    ip_address TEXT,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========== INDEXES ==========

-- Agent indexes
CREATE INDEX idx_agents_status ON agents(status);
CREATE INDEX idx_agents_last_heartbeat ON agents(last_heartbeat);

-- Task indexes
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_priority ON tasks(priority);
CREATE INDEX idx_tasks_assigned_agent ON tasks(assigned_agent_id);
CREATE INDEX idx_tasks_created_by ON tasks(created_by);
CREATE INDEX idx_tasks_created_at ON tasks(created_at);

-- Usage indexes
CREATE INDEX idx_usage_sessions_agent ON usage_sessions(agent_id);
CREATE INDEX idx_usage_sessions_task ON usage_sessions(task_id);
CREATE INDEX idx_usage_sessions_time ON usage_sessions(started_at);

-- Billing indexes
CREATE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_subscriptions_customer ON subscriptions(customer_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_invoices_customer ON invoices(customer_id);
CREATE INDEX idx_invoices_status ON invoices(status);

-- Audit log indexes
CREATE INDEX idx_audit_log_event ON audit_log(event_type);
CREATE INDEX idx_audit_log_entity ON audit_log(entity_type, entity_id);
CREATE INDEX idx_audit_log_time ON audit_log(created_at);

-- ========== TRIGGERS ==========

-- Update updated_at timestamp
CREATE TRIGGER update_agents_timestamp 
AFTER UPDATE ON agents 
BEGIN
    UPDATE agents SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER update_tasks_timestamp 
AFTER UPDATE ON tasks 
BEGIN
    UPDATE tasks SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER update_customers_timestamp 
AFTER UPDATE ON customers 
BEGIN
    UPDATE customers SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER update_subscriptions_timestamp 
AFTER UPDATE ON subscriptions 
BEGIN
    UPDATE subscriptions SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- Update agent capabilities FTS
CREATE TRIGGER agents_ai AFTER INSERT ON agents BEGIN
    INSERT INTO agent_capabilities_fts(rowid, agent_id, capabilities) 
    VALUES (NEW.rowid, NEW.id, json_extract(NEW.capabilities, '$'));
END;

CREATE TRIGGER agents_ad AFTER DELETE ON agents BEGIN
    INSERT INTO agent_capabilities_fts(agent_capabilities_fts, rowid, agent_id, capabilities) 
    VALUES('delete', OLD.rowid, OLD.id, json_extract(OLD.capabilities, '$'));
END;

CREATE TRIGGER agents_au AFTER UPDATE ON agents BEGIN
    INSERT INTO agent_capabilities_fts(agent_capabilities_fts, rowid, agent_id, capabilities) 
    VALUES('delete', OLD.rowid, OLD.id, json_extract(OLD.capabilities, '$'));
    INSERT INTO agent_capabilities_fts(rowid, agent_id, capabilities) 
    VALUES (NEW.rowid, NEW.id, json_extract(NEW.capabilities, '$'));
END;

-- ========== VIEWS ==========

-- Active agents view
CREATE VIEW active_agents AS
SELECT id, name, capabilities, status, last_heartbeat
FROM agents 
WHERE status = 'online' 
AND last_heartbeat > datetime('now', '-5 minutes');

-- Pending tasks view
CREATE VIEW pending_tasks AS
SELECT t.*, 
       GROUP_CONCAT(tr.capability) as required_capabilities,
       COUNT(td.depends_on_task_id) as dependency_count
FROM tasks t
LEFT JOIN task_requirements tr ON t.id = tr.task_id AND tr.level = 'required'
LEFT JOIN task_dependencies td ON t.id = td.task_id
WHERE t.status = 'pending'
GROUP BY t.id
ORDER BY t.priority DESC, t.created_at ASC;

-- Customer usage summary
CREATE VIEW customer_usage_summary AS
SELECT 
    c.id as customer_id,
    c.email,
    c.name,
    COUNT(DISTINCT t.id) as total_tasks,
    SUM(us.total_tokens) as total_tokens,
    SUM(us.cost_usd) as total_cost_usd,
    MAX(t.created_at) as last_task_date
FROM customers c
LEFT JOIN tasks t ON c.id = t.created_by
LEFT JOIN usage_sessions us ON t.id = us.task_id
GROUP BY c.id;

-- ========== INITIAL DATA ==========

-- Insert default capabilities taxonomy
CREATE TABLE capability_taxonomy (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL,
    capability TEXT NOT NULL UNIQUE,
    description TEXT
);

INSERT INTO capability_taxonomy (category, capability, description) VALUES
('code', 'python', 'Python programming'),
('code', 'javascript', 'JavaScript/TypeScript programming'),
('code', 'solidity', 'Smart contract development'),
('code', 'rust', 'Rust programming'),
('research', 'web_search', 'Web research and information gathering'),
('research', 'academic', 'Academic paper analysis'),
('content', 'writing', 'Content writing and editing'),
('content', 'marketing', 'Marketing copy and strategy'),
('analysis', 'data', 'Data analysis and visualization'),
('analysis', 'financial', 'Financial modeling and analysis'),
('operations', 'devops', 'DevOps and infrastructure'),
('operations', 'monitoring', 'System monitoring and alerting'),
('ai', 'fine_tuning', 'AI model fine-tuning'),
('ai', 'prompt_engineering', 'Prompt optimization and engineering'),
('blockchain', 'defi', 'DeFi protocol interaction'),
('blockchain', 'nft', 'NFT creation and management'),
('blockchain', 'tokenomics', 'Token economics design');

-- ========== MIGRATION NOTES ==========

-- For future PostgreSQL migration:
-- 1. Change TEXT PRIMARY KEY to UUID type
-- 2. Change TIMESTAMP to TIMESTAMPTZ
-- 3. Change JSON to JSONB for better indexing
-- 4. Add proper constraints and check constraints
-- 5. Consider partitioning for audit_log table

-- Current SQLite implementation is suitable for development and small-scale production.
-- For larger deployments, migrate to PostgreSQL with the same schema structure.