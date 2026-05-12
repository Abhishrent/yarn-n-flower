import React from 'react';

export function UIOverlay({ inputValue, setInputValue, onMorph }) {
  return (
    <div style={{
      position: 'absolute',
      top: '20px',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 10,
      display: 'flex',
      gap: '10px'
    }}>
      <input 
        type="text" 
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={(e) => { if(e.key === 'Enter') onMorph(); }}
        placeholder="Type something..."
        style={{
          padding: '8px 15px',
          border: '1px solid #eee',
          borderRadius: '25px',
          outline: 'none',
          fontFamily: 'sans-serif',
          boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
          width: '200px'
        }}
      />
      <button 
        onClick={onMorph}
        style={{
          padding: '8px 20px',
          background: '#4a4a4a',
          color: 'white',
          border: 'none',
          borderRadius: '25px',
          cursor: 'pointer',
          fontFamily: 'sans-serif',
          fontWeight: 500
        }}
      >
        Morph
      </button>
    </div>
  );
}
