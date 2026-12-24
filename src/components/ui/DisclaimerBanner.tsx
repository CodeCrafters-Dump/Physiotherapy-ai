import React from 'react';
import { MaterialIcon } from './MaterialIcon';

interface DisclaimerBannerProps {
  text?: string;
  className?: string;
}

export const DisclaimerBanner: React.FC<DisclaimerBannerProps> = ({
  text = 'General movement feedback only. Not medical advice.',
  className = '',
}) => (
  <div
    className={`inline-flex items-center gap-gutter-xs px-3.5 py-2 rounded-md bg-warning-container text-on-warning-container ${className}`}
  >
    <MaterialIcon name="info" className="text-title-md shrink-0" />
    <span className="font-body text-body-sm">{text}</span>
  </div>
);
