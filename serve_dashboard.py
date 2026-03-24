#!/usr/bin/env python3
"""
Simple HTTP server for dashboard
Run: python3 serve_dashboard.py
Access: http://localhost:3001/simple_dashboard.html
"""

import http.server
import socketserver

PORT = 3001

class SimpleHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

if __name__ == '__main__':
    print("="*60)
    print("HERMES ORCHESTRATOR DASHBOARD")
    print("="*60)
    print(f"Serving at http://localhost:{PORT}")
    print("Open in browser: http://localhost:3001/simple_dashboard.html")
    print("")
    print("The dashboard connects to:")
    print("  API: http://localhost:8765")
    print("")
    print("Make sure the orchestrator is running:")
    print("  python3 simple_orchestrator_no_flask.py")
    print("="*60)
    
    with socketserver.TCPServer(("", PORT), SimpleHandler) as httpd:
        print(f"Dashboard server running at http://localhost:{PORT}")
        print("Press Ctrl+C to stop")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nDashboard server stopped")