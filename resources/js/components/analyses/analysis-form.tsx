import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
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
    const { data, setData, post, patch, processing, errors } =
        useForm<AnalysisFormData>({
            title: analysis?.title ?? '',
            category: analysis?.category ?? categories[0] ?? 'Game Analysis',
            body: analysis?.body ?? '',
        });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (analysis) {
            patch(`/analyses/${analysis.id}`, { preserveScroll: true });
        } else {
            post('/analyses');
        }
    };

    return (
        <form onSubmit={submit} className="space-y-6">
            <div className="grid gap-2">
                <Label htmlFor="title">Title</Label>
                <Input
                    id="title"
                    name="title"
                    value={data.title}
                    onChange={(event) => setData('title', event.target.value)}
                    maxLength={120}
                    required
                    placeholder="e.g. Lakers pick-and-roll review"
                />
                <InputError message={errors.title} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="category">Category</Label>
                <Select
                    value={data.category}
                    onValueChange={(value) => setData('category', value)}
                >
                    <SelectTrigger id="category" className="w-full sm:w-72">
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
                <InputError message={errors.category} />
            </div>

            <div className="grid gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <Label htmlFor="body">Analysis</Label>
                    <span className="text-xs text-muted-foreground">
                        {data.body.length} / 20000 characters
                    </span>
                </div>
                <textarea
                    id="body"
                    name="body"
                    value={data.body}
                    onChange={(event) => setData('body', event.target.value)}
                    rows={12}
                    maxLength={20000}
                    required
                    placeholder="Write your observations, evidence, and takeaways..."
                    className="min-h-56 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive"
                    aria-invalid={errors.body ? true : undefined}
                />
                <p className="text-xs text-muted-foreground">
                    Minimum 20 characters.
                </p>
                <InputError message={errors.body} />
            </div>

            <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" disabled={processing}>
                    {processing ? 'Saving...' : submitLabel}
                </Button>
                <Button type="button" variant="outline" asChild>
                    <Link
                        href={
                            analysis ? `/analyses/${analysis.id}` : '/analyses'
                        }
                    >
                        Cancel
                    </Link>
                </Button>
            </div>
        </form>
    );
}
