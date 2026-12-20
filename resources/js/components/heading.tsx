export default function Heading({
    title,
    description,
    variant = 'default',
    as: Comp = 'h2',
}: {
    title: string;
    description?: string;
    variant?: 'default' | 'small';
    as?: 'h1' | 'h2' | 'h3';
}) {
    return (
        <header className={variant === 'small' ? '' : 'mb-8 space-y-1'}>
            <Comp
                className={
                    variant === 'small'
                        ? 'mb-1 text-base font-semibold tracking-tight'
                        : 'text-2xl font-semibold tracking-tight'
                }
            >
                {title}
            </Comp>
            {description && (
                <p className="text-sm text-muted-foreground">{description}</p>
            )}
        </header>
    );
}
