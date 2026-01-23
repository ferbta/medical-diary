import * as React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
        return (
            <button
                ref={ref}
                className={twMerge(
                    clsx(
                        'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none',
                        {
                            'bg-sky-500 text-white hover:bg-sky-600': variant === 'primary',
                            'bg-slate-800 text-slate-100 hover:bg-slate-700': variant === 'secondary',
                            'bg-red-500 text-white hover:bg-red-600': variant === 'danger',
                            'hover:bg-slate-800 text-slate-300 hover:text-white': variant === 'ghost',
                            'h-8 px-3 text-sm': size === 'sm',
                            'h-10 px-4': size === 'md',
                            'h-12 px-6 text-lg': size === 'lg',
                        }
                    ),
                    className
                )}
                {...props}
            />
        );
    }
);
Button.displayName = 'Button';
