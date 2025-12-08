import { cn } from '@/lib/utils';

function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="skeleton"
            className={cn('bg-accent animate-pulse rounded-md', className)}
            {...props}
        />
    );
}

export function UserCardSkeleton() {
    return (
        <div className="flex flex-col items-center rounded-lg border p-6 text-center">
            <Skeleton className="w-[100px] h-[100px] rounded-full" />
            <Skeleton className="h-4 w-24 mt-4" />
        </div>
    );
}

export { Skeleton };
