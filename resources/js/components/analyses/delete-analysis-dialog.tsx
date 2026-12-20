import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import analysisRoutes from '@/routes/analyses';
import type { Analysis } from '@/types';

export function DeleteAnalysisDialog({
    analysis,
    open,
    onOpenChange,
    onDeleted,
}: {
    analysis: Analysis | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onDeleted?: (title: string) => void;
}) {
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    useEffect(() => {
        if (open) {
            setDeleteError(null);
        }
    }, [open, analysis?.id]);

    const handleOpenChange = (nextOpen: boolean) => {
        if (deleting) {
            return;
        }

        if (!nextOpen) {
            setDeleteError(null);
        }

        onOpenChange(nextOpen);
    };

    const confirm = () => {
        if (!analysis || deleting) {
            return;
        }

        setDeleteError(null);

        const title = analysis.title;

        router.delete(analysisRoutes.destroy(analysis.id).url, {
            preserveScroll: true,
            onStart: () => setDeleting(true),
            onSuccess: () => {
                onDeleted?.(title);
                onOpenChange(false);
            },
            onError: () => {
                setDeleteError(
                    'We could not delete this analysis. Your note is still in your library — please try again.',
                );
            },
            onFinish: () => setDeleting(false),
        });
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent
                onEscapeKeyDown={(event) => {
                    if (deleting) {
                        event.preventDefault();
                    }
                }}
                onPointerDownOutside={(event) => {
                    if (deleting) {
                        event.preventDefault();
                    }
                }}
            >
                <DialogHeader>
                    <DialogTitle>Delete this analysis?</DialogTitle>
                    <DialogDescription>
                        This permanently removes &ldquo;
                        {analysis?.title ?? 'this analysis'}&rdquo; from your
                        library. This action cannot be undone.
                    </DialogDescription>
                </DialogHeader>

                {deleteError && (
                    <p
                        role="alert"
                        className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
                    >
                        {deleteError}
                    </p>
                )}

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => handleOpenChange(false)}
                        disabled={deleting}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={confirm}
                        disabled={deleting}
                    >
                        {deleting && <Spinner />}
                        {deleting ? 'Deleting…' : 'Delete analysis'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
