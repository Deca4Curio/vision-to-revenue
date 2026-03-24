import { apiClient } from './api-client';

export interface Agent {
  id: string;
  name: string;
  endpoint: string;
  capabilities: string[];
  status: 'online' | 'offline' | 'busy' | 'error';
  last_heartbeat: string;
  created_at: string;
  metadata: Record<string, any>;
}

export interface Task {
  id: string;
  type: string;
  title: string;
  description?: string;
  payload: Record<string, any>;
  priority: number;
  status: 'pending' | 'assigned' | 'running' | 'completed' | 'failed' | 'cancelled';
  assigned_agent_id?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  started_at?: string;
  completed_at?: string;
  result?: Record<string, any>;
  error?: string;
}

export interface TaskCreateRequest {
  type: string;
  title: string;
  description?: string;
  payload: Record<string, any>;
  priority?: number;
  requirements?: string[];
}

export interface TaskDelegateRequest {
  task_id: string;
  agent_id?: string;
  capabilities?: string[];
}

export interface UsageSession {
  id: string;
  agent_id: string;
  task_id?: string;
  started_at: string;
  ended_at?: string;
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
  cost_usd: number;
  metadata: Record<string, any>;
}

export interface Customer {
  id: string;
  email: string;
  name: string;
  stripe_customer_id?: string;
  status: string;
  billing_tier: string;
  created_at: string;
  metadata: Record<string, any>;
}

export interface BillingStats {
  monthly_cost: number;
  token_usage: number;
  active_agents: number;
  completed_tasks: number;
  pending_tasks: number;
}

class OrchestrationApi {
  private basePath = '/api/orchestration';

  // Agent Management
  async registerAgent(data: {
    name: string;
    endpoint: string;
    capabilities: string[];
    metadata?: Record<string, any>;
  }): Promise<Agent> {
    return apiClient.post(`${this.basePath}/agents/register`, data);
  }

  async listAgents(filters?: {
    status?: string;
    capabilities?: string[];
  }): Promise<Agent[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.capabilities) {
      filters.capabilities.forEach(cap => params.append('capability', cap));
    }
    
    const query = params.toString();
    const url = query ? `${this.basePath}/agents/list?${query}` : `${this.basePath}/agents/list`;
    return apiClient.get(url);
  }

  async updateAgentStatus(agentId: string, status: Agent['status']): Promise<Agent> {
    return apiClient.post(`${this.basePath}/agents/${agentId}/status`, { status });
  }

  async sendHeartbeat(agentId: string): Promise<void> {
    return apiClient.post(`${this.basePath}/agents/${agentId}/heartbeat`, {});
  }

  // Task Management
  async submitTask(data: TaskCreateRequest): Promise<Task> {
    return apiClient.post(`${this.basePath}/tasks/submit`, data);
  }

  async getTask(taskId: string): Promise<Task> {
    return apiClient.get(`${this.basePath}/tasks/${taskId}`);
  }

  async listTasks(filters?: {
    status?: string;
    assigned_agent_id?: string;
    created_by?: string;
    limit?: number;
    offset?: number;
  }): Promise<Task[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.assigned_agent_id) params.append('assigned_agent_id', filters.assigned_agent_id);
    if (filters?.created_by) params.append('created_by', filters.created_by);
    if (filters?.limit) params.append('limit', filters.limit.toString());
    if (filters?.offset) params.append('offset', filters.offset.toString());
    
    const query = params.toString();
    const url = query ? `${this.basePath}/tasks?${query}` : `${this.basePath}/tasks`;
    return apiClient.get(url);
  }

  async delegateTask(data: TaskDelegateRequest): Promise<Task> {
    return apiClient.post(`${this.basePath}/tasks/delegate`, data);
  }

  async cancelTask(taskId: string): Promise<Task> {
    return apiClient.post(`${this.basePath}/tasks/${taskId}/cancel`, {});
  }

  async retryTask(taskId: string): Promise<Task> {
    return apiClient.post(`${this.basePath}/tasks/${taskId}/retry`, {});
  }

  // Usage Tracking
  async getUsageSessions(filters?: {
    agent_id?: string;
    task_id?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<UsageSession[]> {
    const params = new URLSearchParams();
    if (filters?.agent_id) params.append('agent_id', filters.agent_id);
    if (filters?.task_id) params.append('task_id', filters.task_id);
    if (filters?.start_date) params.append('start_date', filters.start_date);
    if (filters?.end_date) params.append('end_date', filters.end_date);
    
    const query = params.toString();
    const url = query ? `${this.basePath}/usage/sessions?${query}` : `${this.basePath}/usage/sessions`;
    return apiClient.get(url);
  }

  async getBillingStats(): Promise<BillingStats> {
    return apiClient.get(`${this.basePath}/billing/stats`);
  }

  // Customer Management
  async getCurrentCustomer(): Promise<Customer> {
    return apiClient.get(`${this.basePath}/billing/customer`);
  }

  async updateCustomerBilling(data: {
    billing_tier?: string;
    metadata?: Record<string, any>;
  }): Promise<Customer> {
    return apiClient.post(`${this.basePath}/billing/customer`, data);
  }

  async getInvoices(): Promise<any[]> {
    return apiClient.get(`${this.basePath}/billing/invoices`);
  }

  // System Health
  async getSystemHealth(): Promise<{
    agents: { total: number; online: number; offline: number };
    tasks: { total: number; pending: number; running: number; completed: number };
    database: { status: string; size_mb: number };
    api: { status: string; response_time_ms: number };
  }> {
    return apiClient.get(`${this.basePath}/health`);
  }

  // Real-time updates
  subscribeToUpdates(callback: (event: any) => void): () => void {
    // In production, this would use WebSockets or Server-Sent Events
    // For now, implement polling or return a no-op unsubscribe function
    console.warn('Real-time updates not implemented. Use polling instead.');
    return () => {};
  }
}

export const orchestrationApi = new OrchestrationApi();