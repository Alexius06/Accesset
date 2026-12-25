import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function Note({ show, type = "success", children, onClose }) {
  // Auto close after 3s
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => onClose(), 3000);
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 px-6 py-3 rounded-lg shadow-lg text-white
            ${type === "success" ? "bg-green-500" : "bg-red-500"}
          `}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
