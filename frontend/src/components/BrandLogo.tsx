import React from 'react';
import { Link2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface BrandLogoProps {
  name?: string;
  size?: 'sm' | 'md' | 'lg' | number;
  className?: string;
  animateOnMount?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  name = 'Cue',
  size = 'md',
  className = '',
  animateOnMount = false,
}) => {
  const namedSizes = {
    sm: { box: 'w-7 h-7 rounded-lg', icon: 'w-4 h-4', text: 'text-base' },
    md: { box: 'w-8 h-8 rounded-xl', icon: 'w-4 h-4', text: 'text-lg' },
    lg: { box: 'w-11 h-11 rounded-2xl', icon: 'w-5 h-5', text: 'text-xl' },
  };
  const numericSize = typeof size === 'number' ? size : null;
  const sizes = typeof size === 'string' ? namedSizes[size] : namedSizes.md;
  const Wrapper = animateOnMount ? motion.div : 'div';

  return (
    <Wrapper
      className={`inline-flex items-center gap-2.5 select-none ${className}`}
      {...(animateOnMount ? { initial: { opacity: 0, y: -4 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.35 } } : {})}
    >
      <div
        className={`${numericSize ? '' : sizes.box} bg-blue-600 text-white flex items-center justify-center shadow-sm shadow-blue-600/20 shrink-0`}
        style={numericSize ? { width: numericSize, height: numericSize, borderRadius: Math.round(numericSize * 0.28) } : undefined}
      >
        <Link2 className={`${numericSize ? '' : sizes.icon} -rotate-45 stroke-[2.5]`} style={numericSize ? { width: numericSize * 0.55, height: numericSize * 0.55 } : undefined} />
      </div>
      {name && (
        <span
          className={`${numericSize ? '' : sizes.text} font-bold tracking-tight text-slate-900`}
          style={numericSize ? { fontSize: Math.max(18, numericSize * 0.68) } : undefined}
        >
          {name}
        </span>
      )}
    </Wrapper>
  );
};