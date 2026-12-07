import express from 'express';
import User from '../models/User.js';
import authMiddleware from '../middlewares/authMiddleware.js';

const router = express.Router();
const GEMINI_USAGE_LIMIT = 3;
const FREE_TRIAL_EXHAUSTED_MESSAGE = "You're out of your free trial. You've used all 3 Gemini recommendation requests.";

    const PROMPT = (movies, recommendations) => {
      const watchedTitles = movies.map(m => m.title).join(', ');
      const topRated = [...movies]
        .sort((a, b) => b.user_rating - a.user_rating)
        .slice(0, 5)
        .map(m => `- "${m.title}" (${m.genre}, ${m.release_year}) — rated ${m.user_rating}/10`)
        .join('\n');

      return `You are a film curator with deep knowledge of cinema. Your job is to recommend movies a user will genuinely love based on their taste profile.

    USER'S TOP-RATED MOVIES:
    ${topRated}

    FULL WATCHED LIST (do not recommend these or their direct sequels):
    ${watchedTitles}

    TASK:
    Recommend exactly 5 movies. Apply these rules:
    1. Prioritize what made their top-rated films compelling — look for patterns in genre, tone, era, themes, director style, and pacing
    2. Vary the recommendations: don't pick 5 movies from the same genre or decade
    3. Include at least one non-English language film if it genuinely fits their taste
    4. The "reason" must be specific to THIS user's taste — reference an actual movie they've seen, e.g. "If you loved the slow burn of X, you'll connect with Y's..." not exactly the same phrasing but you get the idea
    5. Avoid generic blockbusters they've almost certainly seen already
    6. Prefer hidden gems and underseen films alongside any well-known picks
    ${recommendations && recommendations.length > 0 ? `7. If the user asked for more, continue the list with 5 more recommendations that follow the same rules as above, and do not repeat any movies from the previous recommendations.` : ''}
    STRICT: If the user asked for more which is if i a am sending you aleady a list of recommendations, you should continue the list with 5 more recommendations that follow the same rules as above, and do not repeat any movies from the previous recommendations.
    Return ONLY a valid JSON array, no markdown, no explanation:
    [{"title":"...","year":2020,"genre":"...","imdb_id":"tt1234567","reason":"..."}]`;
    };
const callGemini = async (apiKey, model, movies, recommendations) => {
  const resp = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: PROMPT(movies, recommendations) }] }] }),
    }
  );

  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new Error(`Gemini ${model} error ${resp.status}: ${err?.error?.message ?? 'unknown'}`);
  }

  return resp.json();
};

const getAttempts = () => {
  const keys = [
    process.env.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY2,
    process.env.GEMINI_API_KEY3,
  ].filter(Boolean);

  if (keys.length === 0) return [];

  return [
    { model: 'gemini-2.5-flash', key: keys[0] },     
    { model: 'gemini-2.5-flash-lite', key: keys[0] },         
    ...keys.slice(1).map(key => ({                        
      model: 'gemini-2.0-flash', key
    })),
  ];
};

const handleRecommendation = async (req, res, includeMore) => {
  const { movies } = req.body;
  const recommendations = includeMore && Array.isArray(req.body.recommendations)
    ? req.body.recommendations
    : [];
  if (!Array.isArray(movies)) {
    return res.status(400).json({ message: 'A movie list is required' });
  }

  const attempts = getAttempts();

  if (attempts.length === 0) {
    console.error('No Gemini API keys configured');
    return res.status(500).json({ message: 'Server configuration error' });
  }

  let usageReserved = false;
  try {
    const user = await User.findOneAndUpdate(
      {
        _id: req.user.userId,
        $or: [
          { geminiUsage: { $lt: GEMINI_USAGE_LIMIT } },
          { geminiUsage: { $exists: false } },
        ],
      },
      { $inc: { geminiUsage: 1 } },
      { new: true },
    );

    if (!user) {
      return res.status(403).json({ message: FREE_TRIAL_EXHAUSTED_MESSAGE });
    }
    usageReserved = true;

    let data;
    let lastError;
    for (const { model, key } of attempts) {
      try {
        console.log(`Trying ${model} with key ...${key.slice(-4)}`);
        data = await callGemini(key, model, movies, recommendations);
        console.log(`Success with ${model}`);
        break;
      } catch (err) {
        console.warn(`${model} (key ...${key.slice(-4)}) failed:`, err.message);
        lastError = err;
      }
    }

    if (!data) {
      console.error('All attempts exhausted:', lastError?.message);
      const error = new Error('Failed to get recommendations');
      error.statusCode = 502;
      throw error;
    }

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof text !== 'string') {
      const error = new Error('Invalid response from AI');
      error.statusCode = 500;
      throw error;
    }

    let parsedRecommendations;
    try {
      parsedRecommendations = JSON.parse(text.replace(/```json|```/g, '').trim());
    } catch {
      const error = new Error('Invalid response from AI');
      error.statusCode = 500;
      throw error;
    }
    if (!Array.isArray(parsedRecommendations)) {
      const error = new Error('Invalid response from AI');
      error.statusCode = 500;
      throw error;
    }
    return res.json({ recommendations: parsedRecommendations });
  } catch (err) {
    if (usageReserved) {
      try {
        await User.updateOne(
          { _id: req.user.userId },
          { $inc: { geminiUsage: -1 } },
        );
      } catch (rollbackError) {
        console.error('Failed to release Gemini usage reservation:', rollbackError);
      }
    }
    console.error('Gemini recommendation request failed:', err);
    return res.status(err.statusCode ?? 502).json({
      message: err.statusCode === 500
        ? 'Invalid response from AI'
        : 'Failed to get recommendations',
    });
  }
};

router.post('/recommend', authMiddleware, (req, res) => handleRecommendation(req, res, false));
router.post('/recommend/more', authMiddleware, (req, res) => handleRecommendation(req, res, true));

export default router;