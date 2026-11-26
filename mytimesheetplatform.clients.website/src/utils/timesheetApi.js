import api from '../api';
import apiLateral from '../apiLateral';

export const getTimesheetItems = (raw) => {
    const items =
        raw?.items ??
        raw?.Items ??
        raw?.data?.items ??
        raw?.data?.Items ??
        raw?.data ??
        raw?.Data?.items ??
        raw?.Data?.Items ??
        raw?.Data ??
        raw;

    return Array.isArray(items) ? items : [];
};

export const fetchSavedTimesheets = async () => {
    console.log('fetchSavedTimesheets: Starting fetch');
    const clients = [
        { name: 'Frontal (5000)', client: api },
        { name: 'Lateral (5001)', client: apiLateral }
    ];
    const urls = ['/Timesheet/all', '/v1/Timesheet/all', '/api/Timesheet/all', '/api/v1/Timesheet/all'];
    const fallbackUrls = ['/Timesheet/pending', '/Timesheet/validated'];

    for (const { name, client } of clients) {
        for (const url of urls) {
            try {
                console.log(`fetchSavedTimesheets: Trying ${name} - ${url}`);
                const response = await client.get(url);
                console.log(`fetchSavedTimesheets: Success ${name} - ${url}`, response.data);
                const items = getTimesheetItems(response.data);
                if (items.length > 0) {
                    console.log('fetchSavedTimesheets: Found items', items);
                    return items;
                }
            } catch (err) {
                console.error(`fetchSavedTimesheets: Error ${name} - ${url}`, err);
            }
        }

        const merged = [];
        for (const url of fallbackUrls) {
            try {
                console.log(`fetchSavedTimesheets: Trying ${name} - ${url}`);
                const response = await client.get(url);
                const items = getTimesheetItems(response.data);
                items.forEach(item => {
                    const id = item.id ?? item.Id;
                    if (id && !merged.some(existing => (existing.id ?? existing.Id) === id)) {
                        merged.push(item);
                    }
                });
            } catch (err) {
                console.error(`fetchSavedTimesheets: Error ${name} - ${url}`, err);
            }
        }

        if (merged.length > 0) {
            console.log('fetchSavedTimesheets: Found fallback items', merged);
            return merged;
        }
    }
    console.log('fetchSavedTimesheets: Returning empty array');
    return [];
};

export const getMyTimesheets = async (params) => {
    const response = await api.get('/Timesheet/my', { params });
    return getTimesheetItems(response.data);
};

export const createTimesheet = async (payload) => {
    const response = await api.post('/Timesheet', payload);
    return response.data;
};

export const addTimesheetLine = async (timesheetId, payload) => {
    const response = await api.post(`/Timesheet/${timesheetId}/lines`, payload);
    return response.data;
};

export const submitTimesheet = async (timesheetId) => {
    const response = await api.post(`/Timesheet/${timesheetId}/submit`);
    return response.data;
};
