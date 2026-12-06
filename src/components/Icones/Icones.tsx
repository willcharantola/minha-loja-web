/**
 * Ícones de linha (SVG inline, sem biblioteca). Decorativos por padrão (aria-hidden);
 * quem usa um ícone sozinho num botão deve dar o nome ao botão (aria-label).
 */
import type { SVGProps } from 'react';

type PropsIcone = SVGProps<SVGSVGElement> & { tamanho?: number };

function Svg({ tamanho = 24, children, ...props }: PropsIcone) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export const IconeEnvelope = (p: PropsIcone) => (
  <Svg {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </Svg>
);

export const IconeCadeado = (p: PropsIcone) => (
  <Svg {...p}>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    <circle cx="12" cy="16" r="1.2" />
  </Svg>
);

export const IconeDocumento = (p: PropsIcone) => (
  <Svg {...p}>
    <rect x="4" y="3" width="16" height="18" rx="2" />
    <path d="M8 8h8M8 12h8M8 16h5" />
  </Svg>
);

export const IconeCheck = (p: PropsIcone) => (
  <Svg {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Svg>
);

export const IconeChave = (p: PropsIcone) => (
  <Svg {...p}>
    <circle cx="8" cy="15" r="4" />
    <path d="m10.8 12.2 8.2-8.2M16 7l2 2M14 9l1.5 1.5" />
  </Svg>
);

export const IconeOlho = (p: PropsIcone) => (
  <Svg {...p}>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </Svg>
);

export const IconeOlhoFechado = (p: PropsIcone) => (
  <Svg {...p}>
    <path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-2.2 3.2M6.6 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18" />
  </Svg>
);

export const IconeVoltar = (p: PropsIcone) => (
  <Svg {...p}>
    <path d="m15 18-6-6 6-6" />
  </Svg>
);

export const IconeGoogle = (p: PropsIcone) => (
  <Svg {...p} strokeWidth={2.4}>
    <path d="M20 12.2a8 8 0 1 1-2.3-5.6" />
    <path d="M12.5 12H20" />
  </Svg>
);

export const IconeApple = (p: PropsIcone) => (
  <Svg {...p}>
    <path d="M16.5 13.2c0-2.3 1.9-3.3 2-3.4a4.3 4.3 0 0 0-3.4-1.8c-1.4-.2-2.8.8-3.5.8s-1.8-.8-3-.8A4.5 4.5 0 0 0 4.9 10.3c-1.6 2.8-.4 6.9 1.1 9.1.8 1.1 1.7 2.3 2.9 2.2 1.1 0 1.6-.7 3-.7s1.8.7 3 .7 2-1.1 2.8-2.2a9.4 9.4 0 0 0 1.3-2.6 4 4 0 0 1-2.5-3.6Z" />
    <path d="M14.3 5.4A4 4 0 0 0 15.2 2a4 4 0 0 0-2.6 1.4 3.8 3.8 0 0 0-.9 3.3 3.4 3.4 0 0 0 2.6-1.3Z" />
  </Svg>
);
