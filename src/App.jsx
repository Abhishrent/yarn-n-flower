import React, { useState, useEffect } from 'react';
import { RopeCanvas } from './components/RopeCanvas';
import { UIOverlay } from './components/UIOverlay';
import { ScrollContainer } from './components/ScrollContainer';
import { SCENE_MANIFEST } from './constants/sceneManifest';

const INITIAL_TEXT = "welcome";
const INTERACTION_TEXT = "yarn and flower";

function App() {
  const [targetText, setTargetText] = useState(INITIAL_TEXT);
  const [inputValue, setInputValue] = useState("");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (!hasInteracted) {
        setHasInteracted(true);
        setTargetText(INTERACTION_TEXT);
      }

      const scrollY = window.scrollY;
      const maxScroll = document.body.scrollHeight - window.innerHeight;
      
      if (maxScroll > 0) {
        const sp = Math.min(1, Math.max(0, scrollY / maxScroll));
        setScrollProgress(sp);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasInteracted]);

  const handleHoverRope = () => {
    if (!hasInteracted) {
      setHasInteracted(true);
      setTargetText(INTERACTION_TEXT);
    }
  };

  const handleMorph = () => {
    if (inputValue.trim()) {
      setTargetText(inputValue.toLowerCase());
      setHasInteracted(true);
      setScrollProgress(0);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div>
      <UIOverlay 
        inputValue={inputValue} 
        setInputValue={setInputValue} 
        onMorph={handleMorph} 
      />
      <RopeCanvas 
        targetText={targetText}
        scrollProgress={scrollProgress}
        hasInteracted={hasInteracted}
        onHoverRope={handleHoverRope}
        sceneManifest={SCENE_MANIFEST}
      />
      <ScrollContainer sceneCount={SCENE_MANIFEST.length} />
    </div>
  );
}

export default App;
