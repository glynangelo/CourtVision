import { Link, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useEffect, useRef } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { analyses as analysesIndex } from '@/routes';
import analysisRoutes from '@/routes/analyses';
import type { Analysis } from '@/types';

type AnalysisFormData = {
    title: string;
    category: string;
    body: string;
};

export function AnalysisForm({
    categories,
    analysis,
    submitLabel,
}: {
    categories: string[];
    analysis?: Analysis;
    submitLabel: string;
}) {
    const initialData = useRef<AnalysisFormData>({
        title: analysis?.title ?? '',
        category: analysis?.category ?? categories[0] ?? 'Game Analysis',
        body: analysis?.body ?? '',
    });

    const { data, setData, post, patch, processing, errors } =
        useForm<AnalysisFormData>(initialData.current);

    const isDirty =
        data.title !== initialData.current.title ||
        data.category !== initialData.current.category ||
        data.body !== initialData.current.body;

    useEffect(() => {
        if (!isDirty || processing) {
            return;
        }

        const handleBeforeUnload = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = '';
        };

        const removeBeforeListener = router.on('before', (event) => {
            if (
                event.detail.visit.method !== 'get' ||
                window.confirm('You have unsaved changes. Leave this page?')
            ) {
                return;
            }

            event.preventDefault();
        });

        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
            removeBeforeListener();
        };
    }, [isDirty, processing]);

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (analysis) {
            patch(analysisRoutes.update(analysis.id).url, {
                preserveScroll: true,
            });
        } else {
            post(analysisRoutes.store().url, { preserveScroll: true });
        }
    };

    const remainingMinimum = Math.max(0, 20 - data.body.length);
    const nearCharacterLimit = data.body.length >= 18000;

    return (
        <form onSubmit={submit} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_220px]">
                <div className="grid gap-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                        id="title"
                        name="title"
                        value={data.title}
                        onChange={(event) =>
                            setData('title', event.target.value)
                        }
                        maxLength={120}
                        required
                        placeholder="e.g. Lakers pick-and-roll review"
                        aria-invalid={errors.title ? true : undefined}
                        aria-describedby={
                            errors.title ? 'title-error' : undefined
                        }
                    />
                    <InputError id="title-error" message={errors.title} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="category">Category</Label>
                    <Select
                        value={data.category}
                        onValueChange={(value) => setData('category', value)}
                    >
                        <SelectTrigger
                            id="category"
                            className="w-full"
                            aria-invalid={errors.category ? true : undefined}
                            aria-describedby={
                                errors.category ? 'category-error' : undefined
                            }
                        >
                            <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                            {categories.map((category) => (
                                <SelectItem key={category} value={category}>
                                    {category}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError id="category-error" message={errors.category} />
                </div>
            </div>

            <div className="grid gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <Label htmlFor="body">Analysis</Label>
                    <span
                        id="body-counter"
                        className={cn(
                            'font-mono text-xs tabular-nums',
                            nearCharacterLimit
                                ? 'font-semibold text-destructive'
                                : 'text-muted-foreground',
                        )}
                    >
                        {data.body.length.toLocaleString()} / 20,000 characters
                    </span>
                </div>
                <textarea
                    id="body"
                    name="body"
                    value={data.body}
                    onChange={(event) => setData('body', event.target.value)}
                    rows={12}
                    minLength={20}
                    maxLength={20000}
                    required
                    placeholder="Write your observations, evidence, and takeaways..."
                    className="min-h-64 w-full rounded-md border border-input bg-background/60 px-3.5 py-3 text-base leading-7 shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive md:text-sm"
                    aria-invalid={errors.body ? true : undefined}
                    aria-describedby={cn(
                        'body-help',
                        'body-counter',
                        errors.body && 'body-error',
                    )}
                />
                <div
                    id="body-help"
                    className="flex flex-wrap items-center justify-between gap-2 text-xs text-pretty text-muted-foreground"
                >
                    <p>
                        {remainingMinimum > 0
                            ? `${remainingMinimum} more characters needed (minimum 20).`
                            : 'Minimum 20 characters.'}
                    </p>
                    <p>Use paragraphs to separate evidence and takeaways.</p>
                </div>
                <InputError id="body-error" message={errors.body} />
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-border/60 pt-5">
                <Button
                    type="submit"
                    disabled={processing}
                    className="min-w-32"
                >
                    {processing && <Spinner />}
                    {processing ? 'Saving…' : submitLabel}
                </Button>
                <Button type="button" variant="outline" asChild>
                    <Link
                        href={
                            analysis
                                ? analysisRoutes.show(analysis.id)
                                : analysesIndex()
                        }
                        prefetch
                    >
                        Cancel
                    </Link>
                </Button>
            </div>
        </form>
    );
}
