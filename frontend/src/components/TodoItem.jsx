import { useState } from 'react';
import { todosAPI } from '../services/api';

const TodoItem = ({ todo, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [loading, setLoading] = useState(false);

  const handleToggleComplete = async () => {
    setLoading(true);
    try {
      console.log('Toggling todo:', todo.id, 'to completed:', !todo.completed);
      const response = await todosAPI.update(todo.id, { completed: !todo.completed });
      console.log('Toggle response:', response.data);
      onUpdate();
    } catch (error) {
      console.error('Error updating todo:', error);
      alert('Failed to update todo: ' + (error.response?.data?.error || error.message));
    }
    setLoading(false);
  };

  const handleEdit = async () => {
    if (editTitle.trim() === '') return;
    
    setLoading(true);
    try {
      console.log('Editing todo:', todo.id, 'new title:', editTitle.trim());
      const response = await todosAPI.update(todo.id, { title: editTitle.trim() });
      console.log('Edit response:', response.data);
      setIsEditing(false);
      onUpdate();
    } catch (error) {
      console.error('Error updating todo:', error);
      alert('Failed to edit todo: ' + (error.response?.data?.error || error.message));
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this todo?')) {
      setLoading(true);
      try {
        console.log('Deleting todo:', todo.id);
        const response = await todosAPI.delete(todo.id);
        console.log('Delete response:', response.data);
        onDelete();
      } catch (error) {
        console.error('Error deleting todo:', error);
        alert('Failed to delete todo: ' + (error.response?.data?.error || error.message));
      }
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleEdit();
    } else if (e.key === 'Escape') {
      setEditTitle(todo.title);
      setIsEditing(false);
    }
  };

  return (
    <div className={`todo-item ${todo.completed ? 'completed' : ''}`}>
      <div className="todo-content">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={handleToggleComplete}
          disabled={loading}
          className="todo-checkbox"
        />
        
        {isEditing ? (
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onKeyDown={handleKeyPress}
            onBlur={handleEdit}
            className="todo-edit-input"
            autoFocus
          />
        ) : (
          <span
            className="todo-title"
            onDoubleClick={() => setIsEditing(true)}
          >
            {todo.title}
          </span>
        )}
      </div>
      
      <div className="todo-actions">
        <button
          onClick={() => setIsEditing(!isEditing)}
          disabled={loading}
          className="btn btn-sm btn-secondary"
        >
          {isEditing ? 'Cancel' : 'Edit'}
        </button>
        <button
          onClick={handleDelete}
          disabled={loading}
          className="btn btn-sm btn-danger"
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default TodoItem;
