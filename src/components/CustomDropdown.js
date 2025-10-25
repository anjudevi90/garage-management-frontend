import React, { useEffect, useRef, useState } from 'react';
import { Button } from 'react-bootstrap';
import { createPortal } from 'react-dom';

const CustomDropdown = ({ title, variant = 'outline-secondary', size = 'sm', className = '', align = 'end', children }) => {
  const [show, setShow] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const buttonRef = useRef(null);

  const handleToggle = () => {
    if (!show && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setPosition({
        top: rect.bottom + window.scrollY + 5,
        left: align === 'end' ? rect.right - 220 : rect.left + window.scrollX
      });
    }
    setShow(!show);
  };

  useEffect(() => {
    function handleClickOutside(e) {
      if (buttonRef.current && !buttonRef.current.contains(e.target)) {
        setShow(false);
      }
    }
    if (show) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [show]);

  const childrenWithClose = React.Children.map(children, child => {
    if (React.isValidElement(child)) {
      return React.cloneElement(child, {
        onClick: (e) => {
          if (child.props.onClick) child.props.onClick(e);
          setShow(false);
        }
      });
    }
    return child;
  });

  return (
    <>
      <Button
        ref={buttonRef}
        variant={variant}
        size={size}
        className={className}
        onClick={handleToggle}
      >
        {title}
      </Button>
      {show && createPortal(
        <div
          style={{
            position: 'absolute',
            top: position.top,
            left: position.left,
            zIndex: 10000,
            backgroundColor: 'white',
            border: '1px solid #dee2e6',
            borderRadius: '8px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
            minWidth: '220px',
            maxHeight: '300px',
            overflowY: 'auto'
          }}
        >
          {childrenWithClose}
        </div>,
        document.body
      )}
    </>
  );
};

export default CustomDropdown;


