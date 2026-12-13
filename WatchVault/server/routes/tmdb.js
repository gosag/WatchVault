import express from 'express';

const router = express.Router();

router.get('/now-playing', async (req, res) => {
    const rawPage = req.query.page;
    const page = rawPage === undefined ? 1 : Number(rawPage);

    if ((rawPage !== undefined && typeof rawPage !== 'string') || !Number.isInteger(page) || page < 1) {
        return res.status(400).json({ message: 'A valid page number is required' });
    }

    const apiKey = process.env.TMDB_API_KEY;
    if (!apiKey) {
        console.error('TMDB_API_KEY is not configured');
        return res.status(500).json({ message: 'The movie service is not configured' });
    }

    const url = new URL('https://api.themoviedb.org/3/movie/now_playing');
    url.searchParams.set('api_key', apiKey);
    url.searchParams.set('page', String(page));

    try {
        const response = await fetch(url);
        if (!response.ok) {
            console.error(`TMDB now-playing request failed with status ${response.status}`);
            return res.status(502).json({ message: 'The movie database request failed' });
        }

        return res.json(await response.json());
    } catch (error) {
        console.error(
            'TMDB now-playing request failed:',
            error instanceof Error ? error.message : 'Unknown error'
        );
        return res.status(502).json({ message: 'Unable to reach the movie database' });
    }
});

export default router;
