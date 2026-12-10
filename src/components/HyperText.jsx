import React, { useEffect, useRef, useState } from 'react';

const DEFAULT_CHARACTER_SET = Object.freeze('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''));
const getRandomInt = (max) => Math.floor(Math.random() * max);

export function HyperText({
  children,
  className = '',
  duration = 900,
  delay = 80,
  as: Component = 'div',
  startOnView = false,
  animateOnHover = true,
  trigger = true,
  characterSet = DEFAULT_CHARACTER_SET,
  ...props
}) {
  const [displayText, setDisplayText] = useState(() => children.split(''));
  const [isAnimating, setIsAnimating] = useState(false);
  const iterationCount = useRef(0);
  const elementRef = useRef(null);
  const hasTriggeredOnce = useRef(false);

  const handleAnimationTrigger = () => {
    if (animateOnHover && !isAnimating) {
      iterationCount.current = 0;
      setIsAnimating(true);
    }
  };

  useEffect(() => {
    setDisplayText(children.split(''));
  }, [children]);

  useEffect(() => {
    if (!trigger) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayText(children.split(''));
      return;
    }

    if (!startOnView) {
      if (hasTriggeredOnce.current) return;
      hasTriggeredOnce.current = true;
      const startTimeout = setTimeout(() => {
        iterationCount.current = 0;
        setIsAnimating(true);
      }, delay);
      return () => clearTimeout(startTimeout);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasTriggeredOnce.current) {
          hasTriggeredOnce.current = true;
          setTimeout(() => {
            iterationCount.current = 0;
            setIsAnimating(true);
          }, delay);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '-15% 0px -15% 0px' }
    );

    if (elementRef.current) observer.observe(elementRef.current);
    return () => observer.disconnect();
  }, [children, delay, startOnView, trigger]);

  useEffect(() => {
    if (!isAnimating) return;
    let animationFrameId = null;
    const maxIterations = children.length;
    const startTime = performance.now();

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      iterationCount.current = progress * maxIterations;

      setDisplayText((currentText) =>
        currentText.map((letter, index) =>
          letter === ' '
            ? letter
            : index <= iterationCount.current
              ? children[index]
              : characterSet[getRandomInt(characterSet.length)]
        )
      );

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        setDisplayText(children.split(''));
        setIsAnimating(false);
      }
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => {
      if (animationFrameId !== null) cancelAnimationFrame(animationFrameId);
    };
  }, [children, duration, isAnimating, characterSet]);

  return (
    <Component
      ref={elementRef}
      className={`hyper-text ${className}`.trim()}
      onMouseEnter={handleAnimationTrigger}
      {...props}
    >
      {displayText.map((letter, index) => (
        <span
          key={index}
          className={`hyper-char ${letter === ' ' ? 'hyper-space' : ''}`}
        >
          {letter.toUpperCase()}
        </span>
      ))}
    </Component>
  );
}

export default HyperText;
