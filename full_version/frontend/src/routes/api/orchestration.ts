import { Hono } from 'hono';
import { apiClient } from '../../../server/hermes-api';
import { isAuthenticated } from '../../../server/auth-middleware';

const orchestration = new Hono();

// Apply authentication to all routes
orchestration.use('*', isAuthenticated);

// Agent Management
orchestration.post('/agents/register', async (c) => {
  try {
    const data = await c.req.json();
    const response = await apiClient.post('/agents/register', data);
    return c.json(response);
  } catch (error: any) {
    console.error('Agent registration error:', error);
    return c.json({ error: error.message || 'Failed to register agent' }, 500);
  }
});

orchestration.get('/agents/list', async (c) => {
  try {
    const status = c.req.query('status');
    const capability = c.req.query('capability');
    
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (capability) params.append('capability', capability);
    
    const query = params.toString();
    const url = query ? `/agents/list?${query}` : '/agents/list';
    const response = await apiClient.get(url);
    return c.json(response);
  } catch (error: any) {
    console.error('Agent list error:', error);
    return c.json({ error: error.message || 'Failed to list agents' }, 500);
  }
});

orchestration.post('/agents/:agentId/status', async (c) => {
  try {
    const agentId = c.req.param('agentId');
    const data = await c.req.json();
    const response = await apiClient.post(`/agents/${agentId}/status`, data);
    return c.json(response);
  } catch (error: any) {
    console.error('Agent status update error:', error);
    return c.json({ error: error.message || 'Failed to update agent status' }, 500);
  }
});

orchestration.post('/agents/:agentId/heartbeat', async (c) => {
  try {
    const agentId = c.req.param('agentId');
    const response = await apiClient.post(`/agents/${agentId}/heartbeat`, {});
    return c.json(response);
  } catch (error: any) {
    console.error('Agent heartbeat error:', error);
    return c.json({ error: error.message || 'Failed to send heartbeat' }, 500);
  }
});

// Task Management
orchestration.post('/tasks/submit', async (c) => {
  try {
    const data = await c.req.json();
    const response = await apiClient.post('/tasks/submit', data);
    return c.json(response);
  } catch (error: any) {
    console.error('Task submission error:', error);
    return c.json({ error: error.message || 'Failed to submit task' }, 500);
  }
});

orchestration.get('/tasks/:taskId', async (c) => {
  try {
    const taskId = c.req.param('taskId');
    const response = await apiClient.get(`/tasks/${taskId}`);
    return c.json(response);
  } catch (error: any) {
    console.error('Task fetch error:', error);
    return c.json({ error: error.message || 'Failed to fetch task' }, 500);
  }
});

orchestration.get('/tasks', async (c) => {
  try {
    const status = c.req.query('status');
    const assigned_agent_id = c.req.query('assigned_agent_id');
    const created_by = c.req.query('created_by');
    const limit = c.req.query('limit');
    const offset = c.req.query('offset');
    
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (assigned_agent_id) params.append('assigned_agent_id', assigned_agent_id);
    if (created_by) params.append('created_by', created_by);
    if (limit) params.append('limit', limit);
    if (offset) params.append('offset', offset);
    
    const query = params.toString();
    const url = query ? `/tasks?${query}` : '/tasks';
    const response = await apiClient.get(url);
    return c.json(response);
  } catch (error: any) {
    console.error('Task list error:', error);
    return c.json({ error: error.message || 'Failed to list tasks' }, 500);
  }
});

orchestration.post('/tasks/delegate', async (c) => {
  try {
    const data = await c.req.json();
    const response = await apiClient.post('/tasks/delegate', data);
    return c.json(response);
  } catch (error: any) {
    console.error('Task delegation error:', error);
    return c.json({ error: error.message || 'Failed to delegate task' }, 500);
  }
});

orchestration.post('/tasks/:taskId/cancel', async (c) => {
  try {
    const taskId = c.req.param('taskId');
    const response = await apiClient.post(`/tasks/${taskId}/cancel`, {});
    return c.json(response);
  } catch (error: any) {
    console.error('Task cancellation error:', error);
    return c.json({ error: error.message || 'Failed to cancel task' }, 500);
  }
});

orchestration.post('/tasks/:taskId/retry', async (c) => {
  try {
    const taskId = c.req.param('taskId');
    const response = await apiClient.post(`/tasks/${taskId}/retry`, {});
    return c.json(response);
  } catch (error: any) {
    console.error('Task retry error:', error);
    return c.json({ error: error.message || 'Failed to retry task' }, 500);
  }
});

// Usage Tracking
orchestration.get('/usage/sessions', async (c) => {
  try {
    const agent_id = c.req.query('agent_id');
    const task_id = c.req.query('task_id');
    const start_date = c.req.query('start_date');
    const end_date = c.req.query('end_date');
    
    const params = new URLSearchParams();
    if (agent_id) params.append('agent_id', agent_id);
    if (task_id) params.append('task_id', task_id);
    if (start_date) params.append('start_date', start_date);
    if (end_date) params.append('end_date', end_date);
    
    const query = params.toString();
    const url = query ? `/usage/sessions?${query}` : '/usage/sessions';
    const response = await apiClient.get(url);
    return c.json(response);
  } catch (error: any) {
    console.error('Usage sessions error:', error);
    return c.json({ error: error.message || 'Failed to fetch usage sessions' }, 500);
  }
});

// Billing
orchestration.get('/billing/stats', async (c) => {
  try {
    const response = await apiClient.get('/billing/stats');
    return c.json(response);
  } catch (error: any) {
    console.error('Billing stats error:', error);
    return c.json({ error: error.message || 'Failed to fetch billing stats' }, 500);
  }
});

orchestration.get('/billing/customer', async (c) => {
  try {
    const response = await apiClient.get('/billing/customer');
    return c.json(response);
  } catch (error: any) {
    console.error('Customer fetch error:', error);
    return c.json({ error: error.message || 'Failed to fetch customer data' }, 500);
  }
});

orchestration.post('/billing/customer', async (c) => {
  try {
    const data = await c.req.json();
    const response = await apiClient.post('/billing/customer', data);
    return c.json(response);
  } catch (error: any) {
    console.error('Customer update error:', error);
    return c.json({ error: error.message || 'Failed to update customer' }, 500);
  }
});

orchestration.get('/billing/invoices', async (c) => {
  try {
    const response = await apiClient.get('/billing/invoices');
    return c.json(response);
  } catch (error: any) {
    console.error('Invoices fetch error:', error);
    return c.json({ error: error.message || 'Failed to fetch invoices' }, 500);
  }
});

// System Health
orchestration.get('/health', async (c) => {
  try {
    const response = await apiClient.get('/health');
    return c.json(response);
  } catch (error: any) {
    console.error('Health check error:', error);
    return c.json({ error: error.message || 'Failed to check system health' }, 500);
  }
});

// Fallback for any other orchestration endpoints
orchestration.all('*', async (c) => {
  try {
    const path = c.req.path.replace('/api/orchestration', '');
    const method = c.req.method.toLowerCase();
    
    let response;
    if (method === 'get') {
      response = await apiClient.get(path);
    } else if (method === 'post') {
      const data = await c.req.json();
      response = await apiClient.post(path, data);
    } else if (method === 'put') {
      const data = await c.req.json();
      response = await apiClient.put(path, data);
    } else if (method === 'delete') {
      response = await apiClient.delete(path);
    } else {
      return c.json({ error: 'Method not supported' }, 405);
    }
    
    return c.json(response);
  } catch (error: any) {
    console.error('Orchestration proxy error:', error);
    return c.json({ error: error.message || 'Failed to proxy request' }, 500);
  }
});

export default orchestration;