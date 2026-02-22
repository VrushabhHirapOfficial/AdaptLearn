import { YoutubeTranscript } from 'youtube-transcript';

(async () => {
    const videoId = 'SYHihBqrDLo';
    try {
        console.log(`Checking transcript for ${videoId} in Hindi...`);
        const transcript = await YoutubeTranscript.fetchTranscript(videoId, { lang: 'hi' });
        console.log("Success! Fetched " + transcript.length + " lines");
        console.log("Keys in first item:", Object.keys(transcript[0]));
        console.log(transcript.slice(0, 3));
    } catch (e) {
        console.error("Error fetching Hindi:", e.message);

        try {
            console.log("Trying English (Auto-generated)...");
            const transcript2 = await YoutubeTranscript.fetchTranscript(videoId);
            console.log("Success! Fetched " + transcript2.length + " lines");
        } catch (e2) {
            console.error("Error fetching English:", e2.message);
        }
    }
})();
