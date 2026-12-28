import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AdminShortcut() {
  const navigate = useNavigate();

  useEffect(() => {
    let buffer = '';

    const onKeyDown = (e) => {
      // Raccourci Ctrl + Shift + A
      if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        navigate('/admin-login');
        return;
      }

      // Sequence clavier "admin" tapee rapidement
      if (e.key && e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
        buffer = (buffer + e.key.toLowerCase()).slice(-6);
        if (buffer.endsWith('admin')) {
          buffer = '';
          navigate('/admin-login');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  return null;
}