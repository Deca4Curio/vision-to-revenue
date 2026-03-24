#!/usr/bin/env python3
"""
SIMPLE ORCHESTRATOR API FOR DAN
Run: python simple_orchestrator.py
Access: http://localhost:8765
"""

from flask import Flask, jsonify, request
import sqlite3
import uuid
from datetime import datetime
import json

app = Flask(__name__)

def get_db():
    conn = sqlite3.connect('orchestrator.db')
    conn.row_factory = sqlite3.Row
    return conn

@app.route('/')
def home():
    return jsonify({
        "service": "Hermes Orchestrator",
        "status": "running",
        "revenue_target": "$300/month in 30 days",
        "pricing": "$99/month for 3 AI agents",
        "endpoints": {
            "/agents": "Register and list AI agents",
            "/tasks": "Submit and track tasks",
            "/customers": "Manage customers",
            "/health": "System health"
        }
    })

@app.route('/health')
def health():
    return jsonify({"status": "healthy", "timestamp": datetime.now().isoformat()})

# Agents
@app.route('/agents', methods=['GET', 'POST'])
def agents():
    if request.method == 'POST':
        data = request.json
        agent_id = str(uuid.uuid4())[:8]
        
        conn = get_db()
        conn.execute('''
            INSERT INTO agents (id, name, endpoint, capabilities, status)
            VALUES (?, ?, ?, ?, ?)
        ''', (
            agent_id,
            data.get('name', 'Unnamed Agent'),
            data.get('endpoint', 'http://localhost:8642'),
            json.dumps(data.get('capabilities', [])),
            'online'
        ))
        conn.commit()
        conn.close()
        
        return jsonify({
            "id": agent_id,
            "message": "Agent registered",
            "revenue_note": "Each agent = $33/month at $99 for 3 agents"
        })
    
    else:  # GET
        conn = get_db()
        agents = conn.execute('SELECT * FROM agents').fetchall()
        conn.close()
        
        return jsonify({
            "agents": [dict(agent) for agent in agents],
            "count": len(agents),
            "monthly_value": f"${len(agents) * 33}/month potential"
        })

# Tasks
@app.route('/tasks', methods=['GET', 'POST'])
def tasks():
    if request.method == 'POST':
        data = request.json
        task_id = str(uuid.uuid4())[:8]
        
        conn = get_db()
        conn.execute('''
            INSERT INTO tasks (id, title, type, status)
            VALUES (?, ?, ?, ?)
        ''', (
            task_id,
            data.get('title', 'Untitled Task'),
            data.get('type', 'general'),
            'pending'
        ))
        conn.commit()
        
        # Simple auto-assign to first available agent
        agent = conn.execute('SELECT * FROM agents WHERE status = "online" LIMIT 1').fetchone()
        if agent:
            conn.execute('UPDATE tasks SET assigned_to = ?, status = "assigned" WHERE id = ?', 
                        (agent['id'], task_id))
            conn.commit()
        
        conn.close()
        
        return jsonify({
            "id": task_id,
            "message": "Task submitted",
            "assigned_to": agent['id'] if agent else None,
            "revenue_note": "Tasks completed = happy customers = renewals"
        })
    
    else:  # GET
        conn = get_db()
        tasks = conn.execute('SELECT * FROM tasks ORDER BY created_at DESC').fetchall()
        conn.close()
        
        return jsonify({
            "tasks": [dict(task) for task in tasks],
            "completed": sum(1 for t in tasks if t['status'] == 'completed'),
            "pending": sum(1 for t in tasks if t['status'] == 'pending'),
            "value": "Each completed task increases customer retention"
        })

# Customers
@app.route('/customers', methods=['GET', 'POST'])
def customers():
    if request.method == 'POST':
        data = request.json
        customer_id = str(uuid.uuid4())[:8]
        
        conn = get_db()
        conn.execute('''
            INSERT INTO customers (id, email, plan)
            VALUES (?, ?, ?)
        ''', (
            customer_id,
            data.get('email'),
            data.get('plan', 'beta')
        ))
        conn.commit()
        conn.close()
        
        return jsonify({
            "id": customer_id,
            "message": "Customer added",
            "revenue": "$0 now → $99/month after beta"
        })
    
    else:  # GET
        conn = get_db()
        customers = conn.execute('SELECT * FROM customers').fetchall()
        conn.close()
        
        potential_mrr = sum(99 for c in customers if c['plan'] != 'paid')
        
        return jsonify({
            "customers": [dict(c) for c in customers],
            "count": len(customers),
            "potential_mrr": f"${potential_mrr}/month",
            "goal": "3 customers = $300 MRR"
        })

# Simple metrics
@app.route('/metrics')
def metrics():
    conn = get_db()
    
    agent_count = conn.execute('SELECT COUNT(*) FROM agents').fetchone()[0]
    task_count = conn.execute('SELECT COUNT(*) FROM tasks').fetchone()[0]
    customer_count = conn.execute('SELECT COUNT(*) FROM customers').fetchone()[0]
    completed_tasks = conn.execute('SELECT COUNT(*) FROM tasks WHERE status = "completed"').fetchone()[0]
    
    conn.close()
    
    return jsonify({
        "agents": agent_count,
        "tasks": task_count,
        "customers": customer_count,
        "completed_tasks": completed_tasks,
        "potential_mrr": f"${customer_count * 99}/month",
        "progress": f"{customer_count}/3 customers to $300 MRR goal",
        "next_step": "Add 2 more customers → charge $99/month each"
    })

if __name__ == '__main__':
    # Initialize database if needed
    conn = sqlite3.connect('orchestrator.db')
    conn.execute('''
        CREATE TABLE IF NOT EXISTS agents (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            endpoint TEXT NOT NULL,
            capabilities TEXT DEFAULT '[]',
            status TEXT DEFAULT 'offline',
            last_heartbeat TIMESTAMP
        )
    ''')
    conn.execute('''
        CREATE TABLE IF NOT EXISTS tasks (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            type TEXT NOT NULL,
            status TEXT DEFAULT 'pending',
            assigned_to TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    conn.execute('''
        CREATE TABLE IF NOT EXISTS customers (
            id TEXT PRIMARY KEY,
            email TEXT UNIQUE NOT NULL,
            stripe_id TEXT,
            plan TEXT DEFAULT 'beta'
        )
    ''')
    conn.commit()
    conn.close()
    
    print("="*60)
    print("HERMES ORCHESTRATOR - SIMPLE VERSION")
    print("="*60)
    print("Revenue target: $300/month in 30 days")
    print("Pricing: $99/month for 3 AI agents")
    print("")
    print("Endpoints:")
    print("  http://localhost:8765/          - Home")
    print("  http://localhost:8765/agents    - Register/list agents")
    print("  http://localhost:8765/tasks     - Submit/track tasks")
    print("  http://localhost:8765/customers - Manage customers")
    print("  http://localhost:8765/metrics   - Revenue metrics")
    print("")
    print("Next steps:")
    print("1. Register your Hermes agents")
    print("2. Add 3 beta customers (your network)")
    print("3. Let them submit tasks")
    print("4. Charge $99/month after 30 days")
    print("")
    print("Starting server on http://localhost:8765")
    print("="*60)
    
    app.run(host='0.0.0.0', port=8765, debug=True)