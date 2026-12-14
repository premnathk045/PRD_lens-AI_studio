import React from 'react';
import { AdsIcon } from './AdsIcon';

export interface AdsSelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  wrapperClassName?: string;
}

export const AdsSelect: React.FC<AdsSelectProps> = ({
  className = '',
  wrapperClassName = '',
  children,
  ...rest
}) => {
  return (
    <span className={`ads-select-wrap ${wrapperClassName}`.trim()}>
      <select className={`ads-select ${className}`.trim()} {...rest}>
        {children}
      </select>
      <span className="ads-select-wrap__indicator" aria-hidden="true">
        <AdsIcon name="chevron-down" size="small" />
      </span>
    </span>
  );
};
