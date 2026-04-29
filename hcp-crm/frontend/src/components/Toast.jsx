import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { clearToast } from '../features/crmSlice';
import { CheckCircle2, XCircle, X } from 'lucide-react';

const Toast = () => {
  const dispatch = useDispatch();
  const toast = useSelector((state) => state.crm.toast);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => dispatch(clearToast()), 5000);
      return () => clearTimeout(timer);
    }
  }, [toast, dispatch]);

  if (!toast) return null;

  return (
    <div className={`toast toast-${toast.type}`}>
      {toast.type === 'success' ? (
        <CheckCircle2 size={18} />
      ) : (
        <XCircle size={18} />
      )}
      <span>{toast.message}</span>
      <button className="toast-close" onClick={() => dispatch(clearToast())}>
        <X size={14} />
      </button>
    </div>
  );
};

export default Toast;
