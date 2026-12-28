export const PAGE_BUILDER_CATEGORIES = [
  "Summits",
  "Launches",
  "Business Events",
  "Dealerships",
  "General",
] as const;

export type PageBuilderCategory = (typeof PAGE_BUILDER_CATEGORIES)[number];

export const DEFAULT_PAGE_BUILDER_CATEGORY: PageBuilderCategory = "General";

export function normalizePageBuilderCategory(
  value: unknown
): PageBuilderCategory {
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    const match = PAGE_BUILDER_CATEGORIES.find(
      (category) => category.toLowerCase() === normalized
    );
    if (match) return match;
  }

  return DEFAULT_PAGE_BUILDER_CATEGORY;
}

export type PageBuilderCategoryGroup<T> = {
  category: PageBuilderCategory;
  items: T[];
};

export function groupPageBuilderOptions<
  T extends { category: PageBuilderCategory; name: string },
>(
  items: T[],
  preferredCategory?: PageBuilderCategory
): PageBuilderCategoryGroup<T>[] {
  const groups = new Map<PageBuilderCategory, T[]>();

  for (const item of [...items].sort((left, right) =>
    left.name.localeCompare(right.name, undefined, { sensitivity: "base" })
  )) {
    const category = normalizePageBuilderCategory(item.category);
    const group = groups.get(category);
    if (group) group.push(item);
    else groups.set(category, [item]);
  }

  const order = (category: PageBuilderCategory) => {
    if (category === preferredCategory) return -1;
    return PAGE_BUILDER_CATEGORIES.indexOf(category);
  };

  return [...groups.entries()]
    .map(([category, groupedItems]) => ({
      category,
      items: groupedItems,
    }))
    .sort((left, right) => order(left.category) - order(right.category));
}
