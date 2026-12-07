// A missing menu is different from dishes hidden by dietary filters.
export function unavailableMenuSources(feed, date, selectedSources) {
  const items = feed.days?.find(day => day.date === date)?.items || [];
  const weekday = new Date(`${date}T12:00:00`).getDay();
  return Object.entries(feed.sources || {}).flatMap(([id, source]) => {
    if (source.kind !== "restaurant" || !selectedSources.has(id) || items.some(item => item.source === id)) return [];
    const hours = source.openingHours;
    const rule = hours?.rules?.find(rule => rule.days?.includes(weekday));
    const intervals = rule?.intervals || (hours?.days?.includes(weekday) ? hours.intervals : []);
    if (!intervals?.length) return [];
    return [{ id, source, intervals }];
  });
}
