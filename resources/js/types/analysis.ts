export type Analysis = {
    id: number;
    user_id: number;
    title: string;
    category: string;
    body: string;
    created_at: string;
    updated_at: string;
};

export type AnalysisFilters = {
    q: string;
    category: string | null;
    sort: string;
};

export type AnalysisStats = {
    total: number;
    categories: number;
};
