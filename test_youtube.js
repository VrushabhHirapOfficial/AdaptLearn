const API_KEY = 'AIzaSyCw2FyHfBg32Ernagzki7cZxmKi4tX_g28';
(async () => {
    try {
        const query = 'React coding programming full course';
        const res = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=5&videoDuration=long&q=${encodeURIComponent(query)}&type=video&key=${API_KEY}`);
        const data = await res.json();
        console.log(JSON.stringify(data, null, 2));
    } catch (e) {
        console.error(e);
    }
})();
