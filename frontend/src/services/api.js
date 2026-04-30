const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

async function request(path, options={}) {
    const url = `${BASE_URL}${path}`;

    try {
        const response = await fetch(url, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
            ...options,
        });

        if (!response.ok) {
            const errorBody = await response.json().catch(() => ({}));
            throw new Error(
                errorBody.message || `HTTP ${response.status}: ${response.statusText}`
            );
        }

        return await response.json();
    } catch (err) {
        console.error(`API request failed [${path}]:`, err.message);
        throw err;
    }
}

export const api = {
    get: (path) => request(path),
    post: (path, body) => request(path, {method: 'POST', body: JSON.stringify(body)}),
};

// Named helpers — cleaner to use in components
export const messagesApi = {
    getAll: () => api.get('/api/v1/messages'),
    send: (sender, text) => api.post('/api/v1/messages', {sender, text}),
};
