import { useRef, useEffect } from "react";

export function useInitialEffect(callback: () => void) {
    const ref = useRef(false);

    useEffect(() => {
        if (!ref.current) {
            ref.current = true;
            callback();
        }
    }, []); // Only run once manually
}
