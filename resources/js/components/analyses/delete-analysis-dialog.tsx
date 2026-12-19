import { router } from '@inertiajs/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { Analysis } from '@/types';

export function DeleteAnalysisDialog({
    analysis,
    open,
    onOpenChange,
}: {
    analysis: Analysis | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const [deleting, setDeleting] = useState(false);

    const confirm = () => {
        if (!analysis || deleting) {
            return;
        }

        router.delete(`/analyses/${analysis.id}`, {
            preserveScroll: true,
            onStart: () => setDeleting(true),
            onFinish: () => {
                setDeleting(false);
                onOpenChange(false);
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Delete this analysis?</DialogTitle>
                    <DialogDescription>
                        This permanently removes &ldquo;
                        {analysis?.title ?? 'this analysis'}&rdquo; from your
                        library. This action cannot be undone.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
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
                        {deleting ? 'Deleting...' : 'Delete analysis'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
