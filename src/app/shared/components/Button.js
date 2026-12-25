import React from 'react';
import '../styles/Button.css';

export default function Button({onClick, disabled=false, type, className, children, ...props}) {
  return (
    <button type={type} onClick={onClick} className={className} disabled={disabled} {...props}>
      {children}
    </button>
  );
} 