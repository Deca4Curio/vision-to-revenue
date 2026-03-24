#!/bin/bash
# START SCRIPT FOR HERMES ORCHESTRATOR
# Run this after cloning the repository

set -e

echo "================================================"
echo "HERMES ORCHESTRATOR - STARTING"
echo "================================================"
echo "Revenue target: $300/month in 30 days"
echo ""

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "ERROR: python3 not found. Install with:"
    echo "  apt-get update && apt-get install -y python3"
    exit 1
fi

# Kill any existing instances
pkill -f "simple_orchestrator_no_flask.py" 2>/dev/null || true
pkill -f "serve_dashboard.py" 2>/dev/null || true
sleep 1

# Start API server
echo "Starting API server on http://localhost:8765..."
python3 simple_orchestrator_no_flask.py > api.log 2>&1 &
API_PID=$!
echo "API server started (PID: $API_PID)"

# Start dashboard server
echo "Starting dashboard on http://localhost:3001..."
python3 serve_dashboard.py > dashboard.log 2>&1 &
DASH_PID=$!
echo "Dashboard started (PID: $DASH_PID)"

# Wait for startup
sleep 3

# Test
echo ""
echo "Testing system..."
if curl -s http://localhost:8765/health > /dev/null; then
    echo "✅ API server is healthy"
else
    echo "❌ API server failed to start"
    echo "Check api.log for details"
    exit 1
fi

if curl -s http://localhost:3001/simple_dashboard.html > /dev/null; then
    echo "✅ Dashboard is serving"
else
    echo "❌ Dashboard failed to start"
    echo "Check dashboard.log for details"
    exit 1
fi

echo ""
echo "================================================"
echo "SYSTEM IS RUNNING!"
echo "================================================"
echo ""
echo "API Server:    http://localhost:8765"
echo "Dashboard:     http://localhost:3001/simple_dashboard.html"
echo ""
echo "================================================"
echo "NEXT STEPS TO $300 MRR"
echo "================================================"
echo ""
echo "1. Open dashboard:"
echo "   http://localhost:3001/simple_dashboard.html"
echo ""
echo "2. Add 3 beta customers (your network):"
echo "   - Click 'Add Beta Customer' in dashboard"
echo "   - Or use: curl -X POST http://localhost:8765/customers \\"
echo "     -H 'Content-Type: application/json' \\"
echo "     -d '{\"email\":\"customer@example.com\",\"plan\":\"beta\"}'"
echo ""
echo "3. Register your Hermes agents:"
echo "   - Click 'Register Agent' in dashboard"
echo "   - Or use API"
echo ""
echo "4. Let customers submit tasks for 30 days"
echo ""
echo "5. Charge $99/month → $300 MRR"
echo ""
echo "================================================"
echo "MONITORING"
echo "================================================"
echo ""
echo "Check revenue progress:"
echo "  curl http://localhost:8765/metrics"
echo ""
echo "View logs:"
echo "  tail -f api.log"
echo "  tail -f dashboard.log"
echo ""
echo "Stop system:"
echo "  pkill -f \"simple_orchestrator_no_flask.py\""
echo "  pkill -f \"serve_dashboard.py\""
echo ""
echo "================================================"
echo "FILES"
echo "================================================"
echo ""
echo "Database:      orchestrator.db"
echo "API log:       api.log"
echo "Dashboard log: dashboard.log"
echo "PID files:     Not used - running in background"
echo ""
echo "================================================"
echo "REVENUE TIMELINE"
echo "================================================"
echo ""
echo "Day 1-7:   Setup & testing"
echo "Day 8-14:  3 beta customers"
echo "Day 15-21: Fix & improve"
echo "Day 22-30: Charge → $300 MRR"
echo ""
echo "Month 2:   $300 revenue"
echo "Month 3:   Add tokenization → $1k+ MRR"
echo "Month 6:   Enterprise tier → $5k+ MRR"
echo ""
echo "================================================"
echo "READY TO EARN"
echo "================================================"
echo ""
echo "Your existing Hermes agents + this system = $300/month"
echo ""
echo "Start by opening the dashboard and adding customers."
echo ""