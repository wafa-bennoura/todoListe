# Todo App - UI Components & Features

This document outlines the new UI components and features implemented in the Todo App.

## 🎨 Design System

### Color Palette
- **Primary (Indigo)**: `#6366f1` - Used for main actions, links, and primary elements
- **Success (Emerald)**: `#10b981` - Used for completed todos and success states
- **Neutrals (Slate)**: Various shades from `#f8fafc` to `#0f172a` - Used for backgrounds, text, and borders

### Responsive Design
- **Mobile-first approach**: Starting from 320px
- **Breakpoints**:
  - Small mobile: 320px - 479px
  - Large mobile: 480px - 767px
  - Tablet: 768px - 1023px
  - Desktop: 1024px - 1439px
  - Large desktop: 1440px+

## 🌙 Dark Mode

The app now supports dark mode with automatic system preference detection and manual toggle.

### Features:
- System preference detection
- Manual toggle button in header
- Persistent theme selection (localStorage)
- Smooth transitions between themes

### Usage:
```jsx
import { useTheme } from './contexts/ThemeContext';

const MyComponent = () => {
  const { theme, toggleTheme, isDark } = useTheme();
  
  return (
    <button onClick={toggleTheme}>
      {isDark ? '☀️' : '🌙'}
    </button>
  );
};
```

## 🧩 Reusable Components

### AuthCard
A reusable card component for authentication forms.

```jsx
import AuthCard from './components/AuthCard';

<AuthCard title="Sign In">
  {/* Form content */}
</AuthCard>
```

**Props:**
- `title` (string): Optional title for the card
- `children` (ReactNode): Content to display inside the card
- `className` (string): Additional CSS classes

### TodoCard
A reusable card component for todo-related content.

```jsx
import TodoCard from './components/TodoCard';

const stats = [
  { text: '5 todos', className: 'todo-count' },
  { text: '2 completed', className: 'completed-count' }
];

<TodoCard title="My Todos" stats={stats}>
  {/* Todo content */}
</TodoCard>
```

**Props:**
- `title` (string): Optional title for the card
- `stats` (array): Array of stat objects with `text` and `className`
- `children` (ReactNode): Content to display inside the card
- `className` (string): Additional CSS classes

### Skeleton
A loading skeleton component for better UX during data fetching.

```jsx
import Skeleton from './components/Skeleton';

// Text skeleton with multiple lines
<Skeleton variant="text" lines={3} />

// Button skeleton
<Skeleton variant="button" width="120px" height="40px" />

// Card skeleton
<Skeleton variant="card" />
```

**Props:**
- `variant` (string): 'text', 'button', or 'card'
- `width` (string): Custom width
- `height` (string): Custom height
- `lines` (number): Number of lines for text variant
- `className` (string): Additional CSS classes

### Toast
A notification system for user feedback.

```jsx
import { Toast, ToastContainer } from './components/Toast';
import { useToast } from './hooks/useToast';

const MyComponent = () => {
  const { toasts, removeToast, success, error, warning, info } = useToast();

  const handleAction = () => {
    success('Action completed successfully!');
  };

  return (
    <div>
      <button onClick={handleAction}>Do Something</button>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
};
```

**Toast Types:**
- `success`: Green with checkmark icon
- `error`: Red with X icon
- `warning`: Orange with warning icon
- `info`: Blue with info icon

**useToast Hook Methods:**
- `success(message, duration)`: Show success toast
- `error(message, duration)`: Show error toast
- `warning(message, duration)`: Show warning toast
- `info(message, duration)`: Show info toast
- `addToast(message, type, duration, icon)`: Add custom toast
- `removeToast(id)`: Remove specific toast

## 🎯 Usage Examples

### Complete Component Integration
```jsx
import React, { useState } from 'react';
import { useToast } from './hooks/useToast';
import { ToastContainer } from './components/Toast';
import AuthCard from './components/AuthCard';
import TodoCard from './components/TodoCard';
import Skeleton from './components/Skeleton';

const MyPage = () => {
  const [loading, setLoading] = useState(true);
  const { toasts, removeToast, success, error } = useToast();

  const handleSubmit = async () => {
    try {
      // API call
      success('Data saved successfully!');
    } catch (err) {
      error('Failed to save data');
    }
  };

  if (loading) {
    return (
      <TodoCard>
        <Skeleton variant="text" lines={3} />
      </TodoCard>
    );
  }

  return (
    <div>
      <AuthCard title="Settings">
        <button onClick={handleSubmit} className="btn btn-primary">
          Save Changes
        </button>
      </AuthCard>
      
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
};
```

## 🚀 Getting Started

1. **Install dependencies** (if not already done):
   ```bash
   cd frontend
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```

3. **Test the new features**:
   - Toggle dark mode using the moon/sun icon in the header
   - Try different screen sizes to see responsive design
   - Check the component demo page (if added to routes)

## 📱 Mobile-First Features

- Touch-friendly button sizes (minimum 44px)
- Optimized spacing for mobile screens
- Responsive typography that scales appropriately
- Mobile-optimized form inputs and interactions
- Flexible layouts that adapt to different screen sizes

## 🎨 CSS Custom Properties

The app uses CSS custom properties for consistent theming:

```css
:root {
  --color-primary-500: #6366f1;
  --color-success-500: #10b981;
  --bg-primary: var(--color-slate-50);
  --text-primary: var(--color-slate-900);
  /* ... more variables */
}

[data-theme="dark"] {
  --bg-primary: var(--color-slate-900);
  --text-primary: var(--color-slate-50);
  /* ... dark theme overrides */
}
```

## 🔧 Customization

### Adding New Color Variants
Add new color variants to `frontend/src/index.css`:

```css
:root {
  --color-warning-500: #f59e0b;
  --color-danger-500: #ef4444;
}
```

### Creating Custom Components
Follow the established patterns:

```jsx
const MyComponent = ({ children, className = '', ...props }) => {
  return (
    <div className={`my-component ${className}`} {...props}>
      {children}
    </div>
  );
};
```

## 📝 Notes

- All components are fully responsive and mobile-first
- Dark mode is automatically detected from system preferences
- Toast notifications auto-dismiss after 5 seconds by default
- Skeleton components provide smooth loading states
- All components follow consistent naming conventions
- CSS uses modern features like CSS Grid and Flexbox
- Transitions and animations enhance user experience
