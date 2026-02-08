import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Modal = ({ isOpen, onClose, title, subtitle, children }) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-6">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-deep-black/80 backdrop-blur-xl"
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ scale: 0.9, y: 20, opacity: 0 }}
                        animate={{ scale: 1, y: 0, opacity: 1 }}
                        exit={{ scale: 0.9, y: 20, opacity: 0 }}
                        className="glass-container p-6 lg:p-10 rounded-[2rem] lg:rounded-[2.5rem] w-full max-w-md border border-white/5 shadow-2xl relative z-10 overflow-hidden"
                    >
                        {/* Decorative background element */}
                        <div className="absolute -right-20 -top-20 size-64 bg-neon-green/5 blur-[80px] rounded-full pointer-events-none"></div>

                        <button
                            onClick={onClose}
                            className="absolute top-6 right-6 lg:top-8 lg:right-8 text-white/40 hover:text-red-500 transition-colors z-20"
                        >
                            <span className="material-symbols-outlined">close</span>
                        </button>

                        <div className="mb-6 lg:mb-8 relative z-10">
                            <h3 className="text-xl lg:text-2xl font-black text-white uppercase tracking-tight mb-2 leading-tight">
                                {title}
                            </h3>
                            {subtitle && (
                                <p className="text-[10px] font-bold text-neon-green/60 uppercase tracking-widest">
                                    {subtitle}
                                </p>
                            )}
                        </div>

                        <div className="relative z-10">
                            {children}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default Modal;
