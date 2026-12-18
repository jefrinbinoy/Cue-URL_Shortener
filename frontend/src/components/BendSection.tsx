import React from 'react';
import { motion } from 'framer-motion';

interface BendSectionProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  activeTransitionKey?: string;
}

/** Subtle architectural grid & soft blue radial wash used on Landing & Auth pages */
export const BendSection: React.FC<BendSectionProps> = ({
  children,
  className = '',
  id,
  activeTransitionKey,
}) => {
  return (
    <motion.section
      id={id}
      key={activeTransitionKey}
      initial={{ opacity: 0, rotateX: 3, skewY: 0.35, y: 10 }}
      animate={{ opacity: 1, rotateX: 0, skewY: 0, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`relative overflow-hidden ${className}`}
      style={{
        perspective: 1200,
        transformOrigin: 'top center',
      }}
    >
      {children}
    </motion.section>
  );
};