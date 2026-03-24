import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { 
  Users, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Play,
  Pause,
  Plus,
  BarChart3,
  Cpu,
  DollarSign
} from 'lucide-react';

// Mock data - in production this would come from API
const mockAgents = [
  { id: '1', name: 'Code Agent', status: 'online', capabilities: ['python', 'javascript'], tasks: 3, lastHeartbeat: '2 min ago' },
  { id: '2', name: 'Research Agent', status: 'online', capabilities: ['web_search', 'academic'], tasks: 1, lastHeartbeat: '1 min ago' },
  { id: '3', name: 'Content Agent', status: 'offline', capabilities: ['writing', 'marketing'], tasks: 0, lastHeartbeat: '15 min ago' },
  { id: '4', name: 'Blockchain Agent', status: 'busy', capabilities: ['solidity', 'defi'], tasks: 5, lastHeartbeat: '30 sec ago' },
];

const mockTasks = [
  { id: '1', title: 'Fix login bug', type: 'code', priority: 'high', status: 'running', agent: 'Code Agent', created: '10 min ago' },
  { id: '2', title: 'Research AI trends', type: 'research', priority: 'medium', status: 'pending', agent: null, created: '15 min ago' },
  { id: '3', title: 'Write blog post', type: 'content', priority: 'low', status: 'completed', agent: 'Content Agent', created: '1 hour ago' },
  { id: '4', title: 'Audit smart contract', type: 'code', priority: 'critical', status: 'failed', agent: 'Blockchain Agent', created: '2 hours ago' },
];

const mockStats = {
  totalAgents: 4,
  activeAgents: 2,
  totalTasks: 12,
  completedTasks: 8,
  pendingTasks: 3,
  failedTasks: 1,
  monthlyCost: 245.50,
  tokenUsage: 12500,
};

export function OrchestrationDashboard() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Hermes Orchestrator</h1>
          <p className="text-muted-foreground">
            Manage your AI agent fleet and coordinate complex tasks
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Plus className="mr-2 h-4 w-4" />
            Add Agent
          </Button>
          <Button>
            <Play className="mr-2 h-4 w-4" />
            New Task
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Agents</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.activeAgents}/{mockStats.totalAgents}</div>
            <p className="text-xs text-muted-foreground">
              {mockStats.totalAgents - mockStats.activeAgents} agents offline
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Task Completion</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.completedTasks}/{mockStats.totalTasks}</div>
            <p className="text-xs text-muted-foreground">
              {Math.round((mockStats.completedTasks / mockStats.totalTasks) * 100)}% success rate
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Cost</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${mockStats.monthlyCost.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              {mockStats.tokenUsage.toLocaleString()} tokens used
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Tasks</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.pendingTasks}</div>
            <p className="text-xs text-muted-foreground">
              {mockStats.failedTasks} failed tasks need attention
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="agents" className="space-y-4">
        <TabsList>
          <TabsTrigger value="agents">
            <Users className="mr-2 h-4 w-4" />
            Agents
          </TabsTrigger>
          <TabsTrigger value="tasks">
            <CheckCircle className="mr-2 h-4 w-4" />
            Tasks
          </TabsTrigger>
          <TabsTrigger value="analytics">
            <BarChart3 className="mr-2 h-4 w-4" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="billing">
            <DollarSign className="mr-2 h-4 w-4" />
            Billing
          </TabsTrigger>
        </TabsList>

        {/* Agents Tab */}
        <TabsContent value="agents" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Agent Fleet</CardTitle>
              <CardDescription>
                Manage your AI agents and their capabilities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockAgents.map((agent) => (
                  <div key={agent.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className={`h-3 w-3 rounded-full ${
                        agent.status === 'online' ? 'bg-green-500' :
                        agent.status === 'offline' ? 'bg-gray-400' :
                        'bg-yellow-500'
                      }`} />
                      <div>
                        <div className="font-medium">{agent.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {agent.capabilities.map(cap => (
                            <Badge key={cap} variant="secondary" className="mr-1">
                              {cap}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="text-sm font-medium">{agent.tasks} active tasks</div>
                        <div className="text-xs text-muted-foreground">
                          Last heartbeat: {agent.lastHeartbeat}
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        {agent.status === 'online' ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tasks Tab */}
        <TabsContent value="tasks" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Task Queue</CardTitle>
              <CardDescription>
                Monitor and manage tasks across your agent fleet
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockTasks.map((task) => (
                  <div key={task.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className={`h-3 w-3 rounded-full ${
                        task.status === 'completed' ? 'bg-green-500' :
                        task.status === 'running' ? 'bg-blue-500' :
                        task.status === 'failed' ? 'bg-red-500' :
                        'bg-yellow-500'
                      }`} />
                      <div>
                        <div className="font-medium">{task.title}</div>
                        <div className="text-sm text-muted-foreground">
                          Type: {task.type} • Priority: {task.priority} • Created: {task.created}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="text-sm font-medium">
                          {task.agent || 'Unassigned'}
                        </div>
                        <Badge variant={
                          task.status === 'completed' ? 'default' :
                          task.status === 'running' ? 'secondary' :
                          task.status === 'failed' ? 'destructive' :
                          'outline'
                        }>
                          {task.status}
                        </Badge>
                      </div>
                      <Button variant="outline" size="sm">
                        {task.status === 'running' ? 'Pause' : 'View'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Performance Analytics</CardTitle>
              <CardDescription>
                Track agent performance and resource utilization
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] flex items-center justify-center border rounded-lg">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Analytics dashboard coming soon</p>
                  <p className="text-sm text-muted-foreground">
                    Track token usage, task completion rates, and agent performance
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Billing Tab */}
        <TabsContent value="billing" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Billing & Usage</CardTitle>
              <CardDescription>
                Monitor costs and manage subscriptions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <h3 className="font-semibold">Current Plan</h3>
                    <div className="p-4 border rounded-lg">
                      <div className="font-bold text-lg">Pro Plan</div>
                      <div className="text-muted-foreground">$99/month</div>
                      <div className="mt-2 text-sm">
                        <div>• Up to 5 concurrent agents</div>
                        <div>• 100K tokens included</div>
                        <div>• Priority support</div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-semibold">Usage This Month</h3>
                    <div className="p-4 border rounded-lg">
                      <div className="flex justify-between">
                        <span>Tokens used:</span>
                        <span className="font-medium">{mockStats.tokenUsage.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between mt-2">
                        <span>Agent hours:</span>
                        <span className="font-medium">42.5</span>
                      </div>
                      <div className="flex justify-between mt-2">
                        <span>Tasks completed:</span>
                        <span className="font-medium">{mockStats.completedTasks}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <h3 className="font-semibold">Cost Breakdown</h3>
                  <div className="border rounded-lg">
                    <div className="grid grid-cols-4 p-4 border-b font-medium">
                      <div>Agent</div>
                      <div>Task Type</div>
                      <div>Tokens</div>
                      <div>Cost</div>
                    </div>
                    <div className="p-4 border-b">
                      <div className="grid grid-cols-4">
                        <div>Code Agent</div>
                        <div>Development</div>
                        <div>5,200</div>
                        <div>$12.48</div>
                      </div>
                    </div>
                    <div className="p-4 border-b">
                      <div className="grid grid-cols-4">
                        <div>Research Agent</div>
                        <div>Research</div>
                        <div>3,800</div>
                        <div>$9.12</div>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="grid grid-cols-4 font-medium">
                        <div>Total</div>
                        <div></div>
                        <div>{mockStats.tokenUsage.toLocaleString()}</div>
                        <div>${mockStats.monthlyCost.toFixed(2)}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Common operations for managing your agent fleet
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Button variant="outline" className="h-auto py-4">
              <div className="text-left">
                <div className="font-medium">Scale Agents</div>
                <div className="text-sm text-muted-foreground">Add/remove agents based on load</div>
              </div>
            </Button>
            <Button variant="outline" className="h-auto py-4">
              <div className="text-left">
                <div className="font-medium">Run Health Check</div>
                <div className="text-sm text-muted-foreground">Verify all agents are operational</div>
              </div>
            </Button>
            <Button variant="outline" className="h-auto py-4">
              <div className="text-left">
                <div className="font-medium">Generate Report</div>
                <div className="text-sm text-muted-foreground">Create monthly performance report</div>
              </div>
            </Button>
            <Button variant="outline" className="h-auto py-4">
              <div className="text-left">
                <div className="font-medium">Update Billing</div>
                <div className="text-sm text-muted-foreground">Manage subscription and payment</div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}