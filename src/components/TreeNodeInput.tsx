import React, { useState, useEffect, useRef } from 'react';

interface TreeNodeInputProps {
  initialValue?: string;
  onSave: (value: string) => void;
  onCancel: () => void;
  placeholder?: string;
}

const TreeNodeInput: React.FC<TreeNodeInputProps> = ({
  initialValue = '',
  onSave,
  onCancel,
  placeholder = 'Enter node name',
}) => {
  const [value, setValue] = useState(initialValue);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = () => {
    if (value.trim()) {
      onSave(value.trim());
    } else {
      onCancel();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    } else if (e.key === 'Escape') {
      onCancel();
    }
  };

  return (
    <input
      ref={inputRef}
      type="text"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={handleKeyDown}
      onBlur={handleSubmit}
      placeholder={placeholder}
      className="tree-node-input"
      style={{
        padding: '4px 8px',
        border: '1px solid #4CAF50',
        borderRadius: '4px',
        outline: 'none',
        fontSize: '14px',
        width: '150px',
      }}
    />
  );
};

export default TreeNodeInput;