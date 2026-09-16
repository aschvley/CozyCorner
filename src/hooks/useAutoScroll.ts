import { useEffect, useRef, type RefObject } from "react";

/**
 * Devuelve la ref de un contenedor con scroll que baja suavemente al final
 * cada vez que cambia `dependency`. En el primer renderizado salta sin animar.
 */
export const useAutoScroll = <T extends HTMLElement>(
	dependency: unknown
): RefObject<T | null> => {
	const containerRef = useRef<T>(null);
	const isFirstRender = useRef(true);

	useEffect(() => {
		const container = containerRef.current;
		if (!container) return;

		if (isFirstRender.current) {
			isFirstRender.current = false;
			container.scrollTop = container.scrollHeight;
			return;
		}

		container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
	}, [dependency]);

	return containerRef;
};
