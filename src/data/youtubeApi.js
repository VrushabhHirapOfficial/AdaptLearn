import { courses } from './mockData';

// Utility to format large numbers
export const formatNumber = (num) => {
      if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
      if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
      return num.toString();
};

// Utility to parse YouTube PT duration (e.g., PT1H2M10S -> 1:02:10)
export const parseDuration = (duration) => {
      const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
      if (!match) return "0:00";
      const hours = (parseInt(match[1]) || 0);
      const minutes = (parseInt(match[2]) || 0);
      const seconds = (parseInt(match[3]) || 0);

      let result = '';
      if (hours > 0) result += hours + ':';
      result += (minutes < 10 && hours > 0 ? '0' : '') + minutes + ':';
      result += (seconds < 10 ? '0' : '') + seconds;
      return result;
};

export const fetchYouTubeCourses = async (query = '', maxResults = 12, limitDefaults = 6, pageToken = '') => {
      const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY || 'AIzaSyD-HhaJWawPQlUGAd5JVkBQV3KkGEIr4UE';

      if (!API_KEY) {
            // Fallback Mock Data if no API key is set or limit exceeded
            return new Promise((resolve) => {
                  setTimeout(() => {
                        const defaultTopics = ['React', 'Node.js', 'Python', 'Machine Learning', 'Data Structures', 'System Design', 'JavaScript', 'AWS'];
                        const randomTopic = defaultTopics[Math.floor(Math.random() * defaultTopics.length)];
                        const prefix = query.trim() || randomTopic;

                        // Use real YouTube thumbnails to achieve the exact look desired.
                        const ytThumbs = [
                              'https://i.ytimg.com/vi/bMknfKXIFA8/maxresdefault.jpg', // React course
                              'https://i.ytimg.com/vi/Oe421EPjeBE/maxresdefault.jpg', // Node.js course
                              'https://i.ytimg.com/vi/nu_pCVPKzTk/maxresdefault.jpg', // Next.js course
                              'https://i.ytimg.com/vi/kUMe1FH4CGY/maxresdefault.jpg', // HTML/CSS course
                              'https://i.ytimg.com/vi/8hly31xKli0/maxresdefault.jpg', // Algorithms
                              'https://i.ytimg.com/vi/zOjov-2OZ0E/maxresdefault.jpg', // JS course
                              'https://i.ytimg.com/vi/3qHkcs3kG44/maxresdefault.jpg', // Django course
                              'https://i.ytimg.com/vi/ERCGZA628_o/maxresdefault.jpg', // UI/UX
                              'https://i.ytimg.com/vi/rfscVS0vtbw/maxresdefault.jpg'  // Python course
                        ];

                        // Generate a larger pool of mock data
                        const allMockData = Array.from({ length: 20 }).map((_, i) => {
                              const hours = Math.floor(Math.random() * 3) + 1; // 1 to 3 hours
                              const minutes = Math.floor(Math.random() * 60).toString().padStart(2, '0');
                              const seconds = Math.floor(Math.random() * 60).toString().padStart(2, '0');
                              const duration = `${hours}:${minutes}:${seconds}`;

                              const views = (Math.random() * 5 + 0.1).toFixed(1) + 'M';
                              const likes = Math.floor(Math.random() * 200 + 10) + 'K';
                              const randomThumb = ytThumbs[Math.floor(Math.random() * ytThumbs.length)];

                              return {
                                    id: `mock-${Date.now()}-${i}`,
                                    title: `${prefix} Full Course ${new Date().getFullYear()} - Masterclass ${i + 1}`,
                                    thumbnail: randomThumb,
                                    channelName: ['Coding Ninja', 'Fireship Clone', 'Tech Lead', 'Code Master', 'Web Dev simplified'][Math.floor(Math.random() * 5)],
                                    channelAvatar: `https://i.pravatar.cc/150?u=${i}`,
                                    views,
                                    likes,
                                    comments: Math.floor(Math.random() * 10 + 1) + 'K',
                                    duration
                              };
                        });

                        // Shuffle and take limitDefaults
                        const shuffled = allMockData.sort(() => 0.5 - Math.random());
                        resolve({ items: shuffled.slice(0, limitDefaults), nextPageToken: null });
                  }, 800);
            });
      }

      let searchItems = [];
      let nextPageToken = null;

      try {
            const defaultTopics = ['React', 'Node.js', 'Python', 'Machine Learning', 'Data Structures', 'System Design', 'JavaScript', 'AWS', 'Next.js', 'Docker', 'CSS', 'Go', 'Rust', 'Spring Boot', 'SQL'];

            // Pick 3 random, distinct topics to force a highly varied search result if no query is given
            let randomQueryPart = '';
            if (!query.trim()) {
                  const shuffledTopics = [...defaultTopics].sort(() => 0.5 - Math.random());
                  randomQueryPart = shuffledTopics.slice(0, 3).join(' OR ');
            }

            // We append a random nonce to bypass any YouTube API caching that might return the exact same list
            const nonce = Math.random().toString(36).substring(7);

            const searchQuery = query.trim()
                  ? `${query} coding programming full course ${nonce}`
                  : `${randomQueryPart} programming coding tutorial full course masterclass ${nonce}`;

            const pageTokenParam = pageToken ? `&pageToken=${pageToken}` : '';
            // Fetch more initially since we will filter for >1hr length
            const fetchMax = Math.max(maxResults, 30);
            const searchRes = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=${fetchMax}&videoDuration=long&q=${encodeURIComponent(searchQuery)}&type=video&key=${API_KEY}${pageTokenParam}`);

            if (!searchRes.ok) throw new Error("YouTube API Error");

            const searchData = await searchRes.json();
            searchItems = searchData.items || [];
            nextPageToken = searchData.nextPageToken || null;
      } catch (err) {
            console.error("Error fetching YouTube videos:", err);
      }

      if (searchItems.length === 0) {
            console.warn("fetchYouTubeCourses: No videos found. Falling back to mock data.");
            const defaultTopics = ['React', 'Node.js', 'Python', 'Machine Learning', 'Data Structures', 'System Design', 'JavaScript', 'AWS'];
            const randomTopic = defaultTopics[Math.floor(Math.random() * defaultTopics.length)];
            const prefix = query.trim() || randomTopic;

            const ytThumbs = [
                  'https://i.ytimg.com/vi/bMknfKXIFA8/maxresdefault.jpg',
                  'https://i.ytimg.com/vi/Oe421EPjeBE/maxresdefault.jpg',
                  'https://i.ytimg.com/vi/nu_pCVPKzTk/maxresdefault.jpg',
                  'https://i.ytimg.com/vi/kUMe1FH4CGY/maxresdefault.jpg',
                  'https://i.ytimg.com/vi/8hly31xKli0/maxresdefault.jpg',
                  'https://i.ytimg.com/vi/zOjov-2OZ0E/maxresdefault.jpg',
                  'https://i.ytimg.com/vi/3qHkcs3kG44/maxresdefault.jpg',
                  'https://i.ytimg.com/vi/ERCGZA628_o/maxresdefault.jpg',
                  'https://i.ytimg.com/vi/rfscVS0vtbw/maxresdefault.jpg'
            ];

            const allMockData = Array.from({ length: 20 }).map((_, i) => {
                  const hours = Math.floor(Math.random() * 3) + 1;
                  const minutes = Math.floor(Math.random() * 60).toString().padStart(2, '0');
                  const seconds = Math.floor(Math.random() * 60).toString().padStart(2, '0');
                  const duration = `${hours}:${minutes}:${seconds}`;

                  const views = (Math.random() * 5 + 0.1).toFixed(1) + 'M';
                  const likes = Math.floor(Math.random() * 200 + 10) + 'K';
                  const randomThumb = ytThumbs[Math.floor(Math.random() * ytThumbs.length)];

                  return {
                        id: `mock-fallback-${Date.now()}-${i}`,
                        title: `${prefix} Full Course ${new Date().getFullYear()} - Masterclass ${i + 1}`,
                        thumbnail: randomThumb,
                        channelName: ['Coding Ninja', 'Fireship Clone', 'Tech Lead', 'Code Master', 'Web Dev simplified'][Math.floor(Math.random() * 5)],
                        channelAvatar: `https://i.pravatar.cc/150?u=${i}`,
                        views,
                        likes,
                        comments: Math.floor(Math.random() * 10 + 1) + 'K',
                        duration
                  };
            });
            const shuffled = allMockData.sort(() => 0.5 - Math.random());
            return { items: shuffled.slice(0, limitDefaults), nextPageToken: null };
      }

      const videoIds = searchItems.map(item => item.id.videoId).join(',');

      // Get statistics & contentDetails for duration and stats
      const statsRes = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=statistics,contentDetails&id=${videoIds}&key=${API_KEY}`);
      const statsData = await statsRes.json();

      const statsMap = {};
      if (statsData.items) {
            statsData.items.forEach(item => {
                  statsMap[item.id] = {
                        durationRaw: item.contentDetails.duration,
                        duration: parseDuration(item.contentDetails.duration),
                        views: formatNumber(item.statistics.viewCount || 0),
                        likes: formatNumber(item.statistics.likeCount || 0),
                        comments: formatNumber(item.statistics.commentCount || 0)
                  };
            });
      }

      const finalItems = searchItems
            .filter(item => {
                  const durationRaw = statsMap[item.id.videoId]?.durationRaw || '';
                  // Ensures the video duration has an Hour component (e.g., PT1H...)
                  return durationRaw.includes('H');
            })
            .slice(0, maxResults)
            .map(item => ({
                  id: item.id.videoId,
                  title: item.snippet.title,
                  thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url,
                  channelName: item.snippet.channelTitle,
                  channelAvatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(item.snippet.channelTitle)}&background=random`,
                  views: statsMap[item.id.videoId]?.views || '?',
                  likes: statsMap[item.id.videoId]?.likes || '?',
                  comments: statsMap[item.id.videoId]?.comments || '?',
                  duration: statsMap[item.id.videoId]?.duration || '0:00'
            }));

      return {
            items: finalItems,
            nextPageToken
      };
};
