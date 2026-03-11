import React, { useEffect, useRef, useState } from 'react';

export default function Reveal({ children, width = "100%", delay = 0, animation = "fade-in-up" }) {
    const ref = useRef(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.unobserve(entry.target);
                }
            },
            { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
        );

        if (ref.current) observer.observe(ref.current);

        return () => {
            if (ref.current) observer.disconnect();
        };
    }, []);

    const style = {
        transitionDelay: `${delay}ms`
    };

    const getHiddenClass = () => {
        switch (animation) {
            case 'fade-in-up': return 'translate-y-12';
            case 'fade-in-left': return '-translate-x-12';
            case 'fade-in-right': return 'translate-x-12';
            case 'zoom-in': return 'scale-90 translate-y-6';
            case 'fade-in': return ''; // Just opacity
            default: return 'translate-y-12';
        }
    };

    return (
        <div
            ref={ref}
            style={{ width, ...style }}
            className={`transition-all duration-[800ms] ease-out w-full
                ${isVisible
                    ? 'opacity-100 translate-y-0 translate-x-0 scale-100'
                    : `opacity-0 ${getHiddenClass()}`
                }`
            }
        >
            {children}
        </div>
    );
}
