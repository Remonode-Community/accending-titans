import type { SVGProps } from 'react';

type TikTokBrandIconProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

export function TikTokBrandIcon({ size = 24, className, ...props }: TikTokBrandIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      className={['lucide', className].filter(Boolean).join(' ')}
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.06 1.67 4.2 1.03 1.14 2.47 1.88 3.97 2.11v4.07c-1.39-.05-2.78-.38-4.03-1-.55-.26-1.07-.59-1.57-.95-.01 2.98.01 5.96-.02 8.94-.08 1.43-.55 2.85-1.39 4.01-1.35 1.99-3.68 3.28-6.09 3.32-1.48.08-2.96-.32-4.21-1.11-2.07-1.31-3.44-3.62-3.49-6.07-.03-1.49.38-2.98 1.17-4.24 1.26-2.04 3.59-3.4 5.99-3.47.28-.02.56-.03.84-.01.02 1.5-.04 3-.04 4.5-1.01-.33-2.16-.24-3.09.28-.67.37-1.2.96-1.47 1.68-.24.58-.18 1.25-.17 1.88.25 1.7 2.03 3.12 3.75 2.96 1.14-.01 2.24-.68 2.84-1.64.19-.33.4-.67.41-1.06.1-1.8.06-3.61.07-5.41.02-4.1-.01-8.19.02-12.28z" />
    </svg>
  );
}
