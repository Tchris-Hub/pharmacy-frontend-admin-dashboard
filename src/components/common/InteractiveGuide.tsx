import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';

const InteractiveGuide = () => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // Show guide after a short delay on first visit
        const hasSeenGuide = localStorage.getItem('hasSeenGuide');
        if (!hasSeenGuide) {
            const timer = setTimeout(() => setIsVisible(true), 1000);
            return () => clearTimeout(timer);
        }
    }, []);

    const handleClose = () => {
        setIsVisible(false);
        localStorage.setItem('hasSeenGuide', 'true');
    };

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0, y: 50, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 20, scale: 0.9 }}
                    className="fixed bottom-8 right-8 z-50 max-w-sm bg-white rounded-2xl shadow-2xl border border-indigo-100 overflow-hidden"
                >
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-white">
                            <Sparkles className="w-5 h-5" />
                            <span className="font-bold">Welcome Aboard!</span>
                        </div>
                        <button onClick={handleClose} className="text-white/80 hover:text-white transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="p-6">
                        <p className="text-gray-600 mb-4">
                            Hey there! 👋 I'm your new admin dashboard. I'm here to help you manage your pharmacy with ease.
                            <br /><br />
                            Check out the <strong>Medicines</strong> tab to manage inventory or <strong>FAQs</strong> to update your chatbot.
                        </p>
                        <button
                            onClick={handleClose}
                            className="w-full bg-indigo-50 text-indigo-600 font-semibold py-2 rounded-xl hover:bg-indigo-100 transition-colors"
                        >
                            Got it, thanks!
                        </button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default InteractiveGuide;
