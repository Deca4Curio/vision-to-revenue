#!/bin/bash
# SIMPLE DEPLOYMENT FOR DAN
# Run this after creating the repository

set -e

echo "=== Hermes Orchestrator - Simple Deploy ==="
echo "Time: 30 minutes"
echo "Goal: $300/month in 30 days"
echo ""

# Step 1: Clone (when Dan creates repo)
echo "1. Clone the repository:"
echo "   git clone https://github.com/Deca4Curio/hermes-orchestrator.git"
echo "   cd hermes-orchestrator"
echo ""

# Step 2: Database setup
echo "2. Setup database:"
cat > setup_db.sql << 'EOF'
-- Simple startup schema
CREATE TABLE IF NOT EXISTS agents (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    endpoint TEXT NOT NULL,
    capabilities TEXT DEFAULT '[]',
    status TEXT DEFAULT 'offline',
    last_heartbeat TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    type TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    assigned_to TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS customers (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    stripe_id TEXT,
    plan TEXT DEFAULT 'beta'
);
EOF
echo "   sqlite3 orchestrator.db < setup_db.sql"
echo ""

# Step 3: Start services
echo "3. Start services:"
cat > docker-compose.simple.yml << 'EOF'
version: '3.8'
services:
  orchestrator:
    image: python:3.11-slim
    ports:
      - "8765:8765"
    volumes:
      - ./orchestrator.db:/app/orchestrator.db
      - ./simple_api.py:/app/simple_api.py
    command: python /app/simple_api.py
    restart: unless-stopped

  dashboard:
    image: node:18-alpine
    ports:
      - "3001:3001"
    volumes:
      - ./simple_dashboard:/app
    working_dir: /app
    command: npx serve -s . -l 3001
    restart: unless-stopped
EOF
echo "   docker-compose -f docker-compose.simple.yml up -d"
echo ""

# Step 4: Test
echo "4. Test it works:"
echo "   curl http://localhost:8765/health"
echo "   Open http://localhost:3001 in browser"
echo ""

# Step 5: First customer
echo "5. Add first customer:"
cat > add_customer.sql << 'EOF'
INSERT INTO customers (id, email, plan) 
VALUES ('first-customer', 'dan@deca4curio.com', 'beta');
EOF
echo "   sqlite3 orchestrator.db < add_customer.sql"
echo ""

echo "=== DONE ==="
echo ""
echo "Next:"
echo "1. Give 3 people access"
echo "2. Let them use it for real work"
echo "3. Fix what breaks"
echo "4. Charge $99/month in 30 days"
echo ""
echo "Revenue path:"
echo "Day 1-7: Setup & testing"
echo "Day 8-14: First beta customers"
echo "Day 15-21: Fix & improve"
echo "Day 22-30: Charge → $300 MRR"
echo ""
echo "Simple. Fast. Revenue."