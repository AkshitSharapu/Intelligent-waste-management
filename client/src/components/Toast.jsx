import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ToastContext = createContext();

export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const showToast = useCallback((message, type = 'success') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 4000);
    }, []);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <div className="fixed bottom-6 right-6 z-[200] flex flex-col gap-3 pointer-events-none">
                <AnimatePresence>
                    {toasts.map(toast => (
                        <Toast key={toast.id} {...toast} />
                    ))}
                </AnimatePresence>
            </div>
        </ToastContext.Provider>
    );
};

const Toast = ({ message, type }) => {
    const config = {
        success: {
            icon: 'check_circle',
            color: 'text-neon-green',
            bg: 'bg-neon-green/10',
            border: 'border-neon-green/30 shadow-[0_0_15px_rgba(57,255,20,0.2)]'
        },
        error: {
            icon: 'error',
            color: 'text-red-500',
            bg: 'bg-red-500/10',
            border: 'border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.2)]'
        },
        warning: {
            icon: 'warning',
            color: 'text-orange-500',
            bg: 'bg-orange-500/10',
            border: 'border-orange-500/30 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
        },
        info: {
            icon: 'info',
            color: 'text-blue-500',
            bg: 'bg-blue-500/10',
            border: 'border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.2)]'
        }
    };

    const { icon, color, bg, border } = config[type] || config.success;

    return (
        <motion.div
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className={`pointer-events-auto flex items-center gap-4 px-6 py-4 rounded-2xl glass-container border ${bg} ${border} max-w-sm`}
        >
            <span className={`material-symbols-outlined ${color} text-xl lg:text-2xl`}>{icon}</span>
            <p className="text-[10px] lg:text-xs font-bold uppercase tracking-widest text-white leading-relaxed">
                {message}
            </p>
        </motion.div>
    );
};
