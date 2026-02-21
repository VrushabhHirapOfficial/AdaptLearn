const { YoutubeTranscript } = require('youtube-transcript');

(async () => {
    try {
        const transcript = await YoutubeTranscript.fetchTranscript('Yfko9xQJ40E');
        console.log("Success! Fetched " + transcript.length + " lines of transcript");
        console.log(transcript.slice(0, 5));
    } catch (e) {
        console.error(e);
    }
})();
