import React from 'react';
import { useLocation } from 'react-router-dom';

interface PageTransitionProps {
  children: React.ReactNode;
}

export const PageTransition: React.FC<PageTransitionProps> = ({ children }) => {
  const { pathname } = useLocation();

  return (
    <div key={pathname} className="relative">
      {/* Subtle luminous sunset-glass curtain sweep on route change */}
      <div
        aria-hidden="true"
        className="route-veil-sweep fixed inset-0 z-[70] pointer-events-none bg-gradient-to-r from-transparent via-[#FFE3D0]/55 to-transparent backdrop-blur-[2px]"
      />
      <div className="page-transition-enter">{children}</div>
    </div>
  );
};
