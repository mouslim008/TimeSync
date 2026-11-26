const readIds = (storageKey) => {
    try {
        const value = JSON.parse(localStorage.getItem(storageKey) || '[]');
        return Array.isArray(value) ? value.map(String) : [];
    } catch {
        return [];
    }
};

export const getArchivedIds = (storageKey) => new Set(readIds(storageKey));

export const toggleArchivedId = (storageKey, id) => {
    const normalizedId = String(id);
    const ids = getArchivedIds(storageKey);

    if (ids.has(normalizedId)) {
        ids.delete(normalizedId);
    } else {
        ids.add(normalizedId);
    }

    const next = [...ids];
    localStorage.setItem(storageKey, JSON.stringify(next));
    return new Set(next);
};

export const isItemArchived = (item, archivedIds) => {
    const id = item?.id ?? item?.Id;
    return Boolean(item?.isArchived ?? item?.IsArchived) || archivedIds.has(String(id));
};
