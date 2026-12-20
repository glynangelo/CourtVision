export type NbaMetaSource = 'live' | 'cache' | 'stale' | 'unavailable' | 'none';

export type NbaMetaStatus =
    | 'ok'
    | 'empty'
    | 'idle'
    | 'stale'
    | 'error'
    | 'unsupported'
    | 'budget_exhausted'
    | 'not_configured'
    | 'rate_limited'
    | 'unauthorized'
    | 'provider_error'
    | 'invalid_response';

export type NbaQuota = {
    used: number;
    budget: number;
    remaining: number;
    minute_used: number;
    minute_limit: number;
};

export type NbaMeta = {
    source: NbaMetaSource;
    status: NbaMetaStatus;
    message: string | null;
    fetched_at: string | null;
    stale: boolean;
    quota: NbaQuota;
};

export type Team = {
    id: number;
    name: string;
    nickname: string | null;
    code: string | null;
    city: string | null;
    logo: string | null;
    conference: string | null;
    division: string | null;
    all_star: boolean;
    nba_franchise: boolean;
};

export type Player = {
    id: number;
    first_name: string;
    last_name: string;
    name: string;
    birth_date: string | null;
    birth_country: string | null;
    height: string | null;
    weight: string | null;
    college: string | null;
    affiliation: string | null;
    position: string | null;
    jersey: string | null;
    team_id: number | null;
    team_name: string | null;
    nba_start: number | null;
    nba_pro: number | null;
};

export type TeamSeasonStats = {
    team_id: number;
    team_name: string | null;
    season: number;
    games_played: number | null;
    wins: number | null;
    losses: number | null;
    win_pct: number | null;
    points_scored: number | null;
    points_allowed: number | null;
    rebounds: number | null;
    assists: number | null;
    field_goal_pct: number | null;
    three_point_pct: number | null;
};

export type PlayerSeasonStats = {
    player_id: number;
    player_name: string | null;
    season: number;
    team_id: number | null;
    team_name: string | null;
    games_played: number;
    minutes: number | null;
    ppg: number | null;
    rpg: number | null;
    apg: number | null;
    spg: number | null;
    bpg: number | null;
    topg: number | null;
    fg_pct: number | null;
    three_point_pct: number | null;
    ft_pct: number | null;
};

export type TeamOption = {
    id: number;
    name: string;
    code: string | null;
};

export type Game = {
    id: number;
    date: string | null;
    time: string | null;
    stage: string | null;
    status_long: string | null;
    status_short: string | null;
    status_timer: string | null;
    arena: string | null;
    city: string | null;
    home_id: number | null;
    home_name: string;
    home_logo: string | null;
    home_points: number | null;
    visitors_id: number | null;
    visitors_name: string;
    visitors_logo: string | null;
    visitors_points: number | null;
};

export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    per_page: number;
    links: PaginationLink[];
    first_page_url: string;
    last_page_url: string;
    next_page_url: string | null;
    prev_page_url: string | null;
    path: string;
};
