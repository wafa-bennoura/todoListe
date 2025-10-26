import { useState } from 'react';
import { todosAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const TodoDebug = () => {
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const testConnection = async () => {
    setLoading(true);
    setResult('Testing connection...');
    
    try {
      // Test 1: Check if we can get todos
      const response = await todosAPI.getAll();
      setResult(`✅ Success! Got ${response.data.length} todos\nResponse: ${JSON.stringify(response.data, null, 2)}`);
    } catch (error) {
      setResult(`❌ Error: ${error.response?.data?.error || error.message}\nFull error: ${JSON.stringify(error.response?.data, null, 2)}`);
      console.error('Full error:', error);
    }
    
    setLoading(false);
  };

  const testCreateTodo = async () => {
    setLoading(true);
    setResult('Creating test todo...');
    
    try {
      const response = await todosAPI.create('Test Todo from Frontend Debug');
      setResult(`✅ Todo created successfully!\nID: ${response.data.id}\nTitle: ${response.data.title}\nUser ID: ${response.data.user_id}\nFull response: ${JSON.stringify(response.data, null, 2)}`);
    } catch (error) {
      setResult(`❌ Error creating todo: ${error.response?.data?.error || error.message}\nStatus: ${error.response?.status}\nFull error: ${JSON.stringify(error.response?.data, null, 2)}`);
      console.error('Full error:', error);
    }
    
    setLoading(false);
  };

  const testAuthToken = () => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    setResult(`🔐 Authentication Debug:\nToken: ${token ? 'Present (' + token.substring(0, 20) + '...)' : 'Missing'}\nUser Data: ${userData || 'Missing'}\nContext User: ${JSON.stringify(user, null, 2)}`);
  };

  const clearStorage = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setResult('🗑️ Storage cleared. Please refresh the page.');
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h2>Frontend-Backend Connection Debug</h2>
      
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <button 
          onClick={testAuthToken} 
          disabled={loading}
          className="btn btn-secondary"
        >
          Check Auth
        </button>
        
        <button 
          onClick={testConnection} 
          disabled={loading}
          className="btn btn-primary"
        >
          Test Connection
        </button>
        
        <button 
          onClick={testCreateTodo} 
          disabled={loading}
          className="btn btn-success"
        >
          Test Create Todo
        </button>
        
        <button 
          onClick={clearStorage} 
          disabled={loading}
          className="btn btn-danger"
        >
          Clear Storage
        </button>
      </div>
      
      <div style={{ 
        padding: '15px', 
        backgroundColor: '#f5f5f5', 
        borderRadius: '8px',
        fontFamily: 'monospace',
        whiteSpace: 'pre-wrap',
        minHeight: '200px',
        border: '1px solid #ddd'
      }}>
        {result || 'Click a button to test the connection'}
      </div>
      
      <div style={{ marginTop: '20px', fontSize: '14px', color: '#666' }}>
        <p><strong>Current token:</strong> {localStorage.getItem('token') ? 'Present' : 'Missing'}</p>
        <p><strong>API Base URL:</strong> http://localhost:4000/api</p>
        <p><strong>User ID:</strong> {user?.id || 'Not available'}</p>
        <p><strong>User Email:</strong> {user?.email || 'Not available'}</p>
      </div>
      
      <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#fff3cd', borderRadius: '8px' }}>
        <h4>🔍 Troubleshooting Steps:</h4>
        <ol>
          <li>Click "Check Auth" to verify your authentication</li>
          <li>Click "Test Connection" to see if you can reach the backend</li>
          <li>Click "Test Create Todo" to test todo creation specifically</li>
          <li>Check the browser console (F12) for any error messages</li>
          <li>Make sure both frontend (port 5173) and backend (port 4000) are running</li>
        </ol>
      </div>
    </div>
  );
};

export default TodoDebug;
