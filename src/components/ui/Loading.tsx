import { clsx } from 'clsx';

export function LoadingSpinner({ className }: { className?: string }) {
    return (
        <div className={clsx('flex justify-center p-4', className)}>
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-500" />
        </div>
    );
}
