export function formatSeason(season: number): string {
    const end = String((season + 1) % 100).padStart(2, '0');

    return `${season}\u2013${end}`;
}
