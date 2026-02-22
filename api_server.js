import express from 'express';
import cors from 'cors';
import { YoutubeTranscript } from 'youtube-transcript';

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS for the frontend development server
app.use(cors({
    origin: ['http://localhost:5174', 'http://127.0.0.1:5174', 'http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST'],
    credentials: true
}));

app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Transcript API is running' });
});

// Transcript endpoint
app.get('/transcript', async (req, res) => {
    const { videoId } = req.query;

    if (!videoId) {
        return res.status(400).json({ error: 'videoId is required' });
    }

    console.log(`Fetching transcript for video: ${videoId}`);

    try {
        const transcript = await YoutubeTranscript.fetchTranscript(videoId);
        res.json(transcript);
    } catch (error) {
        console.error(`Error fetching transcript for ${videoId}:`, error.message);

        // Handle specific YouTube transcript errors
        if (error.message.includes('Transcript is disabled')) {
            return res.status(404).json({ error: 'Transcripts are disabled for this video.' });
        }

        res.status(500).json({
            error: 'Failed to fetch transcript',
            details: error.message
        });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Transcript API Server running at http://localhost:${PORT}`);
    console.log(`🔗 Frontend should be able to access: http://localhost:${PORT}/transcript?videoId=VIDEO_ID`);
});
