#!/usr/bin/env python3
"""
ULTRA SIMPLE ORCHESTRATOR - NO DEPENDENCIES
Run: python3 simple_orchestrator_no_flask.py
Access: http://localhost:8765 (in browser)
"""

import http.server
import socketserver
import json
import sqlite3
import uuid
from datetime import datetime
from urllib.parse import urlparse, parse_qs

PORT = 8765

class SimpleOrchestrator(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        
        if path == '/' or path == '':
            self.send_home()
        elif path == '/health':
            self.send_json({"status": "healthy", "timestamp": datetime.now().isoformat()})
        elif path == '/metrics':
            self.send_metrics()
        elif path == '/agents':
            self.send_agents()
        elif path == '/tasks':
            self.send_tasks()
        elif path == '/customers':
            self.send_customers()
        else:
            self.send_error(404, "Not found")
    
    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path
        
        content_length = int(self.headers['Content-Length'])
        body = self.rfile.read(content_length).decode('utf-8')
        data = json.loads(body) if body else {}
        
        if path == '/agents':
            self.register_agent(data)
        elif path == '/tasks':
            self.submit_task(data)
        elif path == '/customers':
            self.add_customer(data)
        else:
            self.send_error(404, "Not found")
    
    def send_home(self):
        response = {
            "service": "Hermes Orchestrator",
            "status": "running",
            "revenue_target": "$300/month in 30 days",
            "pricing": "$99/month for 3 AI agents",
            "endpoints": {
                "/agents": "Register and list AI agents",
                "/tasks": "Submit and track tasks",
                "/customers": "Manage customers",
                "/health": "System health",
                "/metrics": "Revenue metrics"
            }
        }
        self.send_json(response)
    
    def send_json(self, data):
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(json.dumps(data, indent=2).encode('utf-8'))
    
    def send_metrics(self):
        conn = sqlite3.connect('orchestrator.db')
        conn.row_factory = sqlite3.Row
        
        agent_count = conn.execute('SELECT COUNT(*) FROM agents').fetchone()[0]
        task_count = conn.execute('SELECT COUNT(*) FROM tasks').fetchone()[0]
        customer_count = conn.execute('SELECT COUNT(*) FROM customers').fetchone()[0]
        completed_tasks = conn.execute('SELECT COUNT(*) FROM tasks WHERE status = "completed"').fetchone()[0]
        
        conn.close()
        
        response = {
            "agents": agent_count,
            "tasks": task_count,
            "customers": customer_count,
            "completed_tasks": completed_tasks,
            "potential_mrr": f"${customer_count * 99}/month",
            "progress": f"{customer_count}/3 customers to $300 MRR goal",
            "next_step": "Add 2 more customers → charge $99/month each"
        }
        self.send_json(response)
    
    def send_agents(self):
        conn = sqlite3.connect('orchestrator.db')
        conn.row_factory = sqlite3.Row
        agents = conn.execute('SELECT * FROM agents').fetchall()
        conn.close()
        
        self.send_json({
            "agents": [dict(agent) for agent in agents],
            "count": len(agents),
            "monthly_value": f"${len(agents) * 33}/month potential"
        })
    
    def send_tasks(self):
        conn = sqlite3.connect('orchestrator.db')
        conn.row_factory = sqlite3.Row
        tasks = conn.execute('SELECT * FROM tasks ORDER BY created_at DESC').fetchall()
        conn.close()
        
        self.send_json({
            "tasks": [dict(task) for task in tasks],
            "completed": sum(1 for t in tasks if t['status'] == 'completed'),
            "pending": sum(1 for t in tasks if t['status'] == 'pending'),
            "value": "Each completed task increases customer retention"
        })
    
    def send_customers(self):
        conn = sqlite3.connect('orchestrator.db')
        conn.row_factory = sqlite3.Row
        customers = conn.execute('SELECT * FROM customers').fetchall()
        conn.close()
        
        potential_mrr = sum(99 for c in customers if c['plan'] != 'paid')
        
        self.send_json({
            "customers": [dict(c) for c in customers],
            "count": len(customers),
            "potential_mrr": f"${potential_mrr}/month",
            "goal": "3 customers = $300 MRR"
        })
    
    def register_agent(self, data):
        agent_id = str(uuid.uuid4())[:8]
        
        conn = sqlite3.connect('orchestrator.db')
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
        
        self.send_json({
            "id": agent_id,
            "message": "Agent registered",
            "revenue_note": "Each agent = $33/month at $99 for 3 agents"
        })
    
    def submit_task(self, data):
        task_id = str(uuid.uuid4())[:8]
        
        conn = sqlite3.connect('orchestrator.db')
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
        
        # Simple auto-assign
        agent = conn.execute('SELECT * FROM agents WHERE status = "online" LIMIT 1').fetchone()
        if agent:
            conn.execute('UPDATE tasks SET assigned_to = ?, status = "assigned" WHERE id = ?', 
                        (agent['id'], task_id))
            conn.commit()
        
        conn.close()
        
        self.send_json({
            "id": task_id,
            "message": "Task submitted",
            "assigned_to": agent['id'] if agent else None,
            "revenue_note": "Tasks completed = happy customers = renewals"
        })
    
    def add_customer(self, data):
        customer_id = str(uuid.uuid4())[:8]
        
        conn = sqlite3.connect('orchestrator.db')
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
        
        self.send_json({
            "id": customer_id,
            "message": "Customer added",
            "revenue": "$0 now → $99/month after beta"
        })

def init_database():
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

if __name__ == '__main__':
    init_database()
    
    print("="*60)
    print("HERMES ORCHESTRATOR - ULTRA SIMPLE VERSION")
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
    print("Dashboard:")
    print("  Open simple_dashboard.html in browser")
    print("  It connects to http://localhost:8765")
    print("")
    print("Next steps:")
    print("1. Register your Hermes agents")
    print("2. Add 3 beta customers (your network)")
    print("3. Let them submit tasks")
    print("4. Charge $99/month after 30 days")
    print("")
    print(f"Starting server on http://localhost:{PORT}")
    print("="*60)
    
    with socketserver.TCPServer(("", PORT), SimpleOrchestrator) as httpd:
        print(f"Server running at http://localhost:{PORT}")
        print("Press Ctrl+C to stop")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServer stopped")