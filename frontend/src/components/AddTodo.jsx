import { useState } from 'react';
import { todosAPI } from '../services/api';

const AddTodo = ({ onAdd }) => {
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (title.trim() === '') return;

    setLoading(true);
    setError('');
    try {
      console.log('Creating todo with title:', title.trim());
      const response = await todosAPI.create(title.trim());
      console.log('Todo created successfully:', response.data);
      setTitle('');
      onAdd();
    } catch (error) {
      console.error('Error creating todo:', error);
      setError(error.response?.data?.error || error.message || 'Failed to create todo');
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="add-todo-form">
      {error && (
        <div className="error-message" style={{ marginBottom: '16px' }}>
          {error}
        </div>
      )}
      <div className="add-todo-input-group">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a new todo..."
          className="add-todo-input"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || title.trim() === ''}
          className="btn btn-primary add-todo-btn"
        >
          {loading ? 'Adding...' : 'Add Todo'}
        </button>
      </div>
    </form>
  );
};

export default AddTodo;






