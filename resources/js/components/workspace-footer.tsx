import { Link, usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { analyses, home } from '@/routes';

export function WorkspaceFooter() {
    const { name } = usePage().props;

    return (
        <footer className="mt-auto border-t border-border/60 bg-card/30">
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
                <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                        <AppLogoIcon className="size-4.5" />
                    </span>
                    <div>
                        <p className="text-sm font-semibold tracking-tight">
                            {name} workspace
                        </p>
                        <p className="mt-0.5 max-w-lg text-xs leading-5 text-muted-foreground">
                            The public narrative explains the league. Your saved
                            analyses stay private to your account.
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <Link
                        href={home()}
                        prefetch
                        className="inline-flex min-h-11 items-center font-medium transition-colors hover:text-primary"
                    >
                        Public narrative
                    </Link>
                    <Link
                        href={analyses()}
                        prefetch
                        className="inline-flex min-h-11 items-center font-medium transition-colors hover:text-primary"
                    >
                        My Analyses
                    </Link>
                </div>
            </div>
        </footer>
    );
}
