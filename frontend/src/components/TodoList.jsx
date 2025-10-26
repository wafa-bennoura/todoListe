import { useState, useEffect } from 'react';
import { todosAPI } from '../services/api';
import TodoItem from './TodoItem';
import AddTodo from './AddTodo';
import TodoCard from './TodoCard';
import Skeleton from './Skeleton';

const TodoList = () => {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const response = await todosAPI.getAll();
      setTodos(response.data);
      setError('');
    } catch (error) {
      console.error('Error fetching todos:', error);
      setError('Failed to load todos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const handleTodoUpdate = () => {
    fetchTodos();
  };

  const handleTodoDelete = () => {
    fetchTodos();
  };

  const handleTodoAdd = () => {
    fetchTodos();
  };

  const todoStats = [
    {
      text: `${todos.length} ${todos.length === 1 ? 'todo' : 'todos'}`,
      className: 'todo-count'
    },
    {
      text: `${todos.filter(todo => todo.completed).length} completed`,
      className: 'completed-count'
    }
  ];

  if (loading) {
    return (
      <TodoCard>
        <Skeleton variant="text" lines={3} />
        <div style={{ marginTop: '20px' }}>
          <Skeleton variant="text" lines={5} />
        </div>
      </TodoCard>
    );
  }

  return (
    <TodoCard 
      title="My Todos" 
      stats={todoStats}
    >
      <AddTodo onAdd={handleTodoAdd} />

      {error && (
        <div className="error-message">
          {error}
          <button onClick={fetchTodos} className="btn btn-sm btn-secondary">
            Retry
          </button>
        </div>
      )}

      <div className="todos-container">
        {todos.length === 0 ? (
          <div className="empty-state">
            <p>No todos yet. Add one above to get started!</p>
          </div>
        ) : (
          todos.map(todo => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onUpdate={handleTodoUpdate}
              onDelete={handleTodoDelete}
            />
          ))
        )}
      </div>
    </TodoCard>
  );
};

export default TodoList;






