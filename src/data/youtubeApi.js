import { courses } from './mockData';

// ─── Curated fallback videos with REAL YouTube IDs ───────────────────────────
// The thumbnail URLs already encode the real video ID in the path.
// We pair them explicitly here so the YouTube player always works in fallback mode.
const REAL_MOCK_VIDEOS = [
      {
            id: 'bMknfKXIFA8',
            title: 'React Course for Beginners – Full Tutorial (2024)',
            thumbnail: 'https://i.ytimg.com/vi/bMknfKXIFA8/maxresdefault.jpg',
            channelName: 'freeCodeCamp.org',
            channelAvatar: 'https://ui-avatars.com/api/?name=freeCodeCamp&background=random',
            views: '4.2M', likes: '120K', comments: '8.1K', duration: '11:55:27',
      },
      {
            id: 'Oe421EPjeBE',
            title: 'Node.js and Express.js – Full Course',
            thumbnail: 'https://i.ytimg.com/vi/Oe421EPjeBE/maxresdefault.jpg',
            channelName: 'freeCodeCamp.org',
            channelAvatar: 'https://ui-avatars.com/api/?name=freeCodeCamp&background=random',
            views: '2.8M', likes: '85K', comments: '5.2K', duration: '8:16:00',
      },
      {
            id: 'nu_pCVPKzTk',
            title: 'Next.js 14 Full Course – App Router, Server Actions, TypeScript',
            thumbnail: 'https://i.ytimg.com/vi/nu_pCVPKzTk/maxresdefault.jpg',
            channelName: 'JavaScript Mastery',
            channelAvatar: 'https://ui-avatars.com/api/?name=JSMastery&background=random',
            views: '1.9M', likes: '62K', comments: '4.3K', duration: '5:10:00',
      },
      {
            id: 'kUMe1FH4CGY',
            title: 'HTML & CSS Full Course – Beginner to Pro',
            thumbnail: 'https://i.ytimg.com/vi/kUMe1FH4CGY/maxresdefault.jpg',
            channelName: 'SuperSimpleDev',
            channelAvatar: 'https://ui-avatars.com/api/?name=SuperSimpleDev&background=random',
            views: '3.1M', likes: '98K', comments: '6.5K', duration: '6:31:00',
      },
      {
            id: '8hly31xKli0',
            title: 'Algorithms and Data Structures – Full Course for Beginners',
            thumbnail: 'https://i.ytimg.com/vi/8hly31xKli0/maxresdefault.jpg',
            channelName: 'freeCodeCamp.org',
            channelAvatar: 'https://ui-avatars.com/api/?name=freeCodeCamp&background=random',
            views: '2.3M', likes: '74K', comments: '3.8K', duration: '8:02:00',
      },
      {
            id: 'zOjov-2OZ0E',
            title: 'JavaScript Full Course for Beginners (2024)',
            thumbnail: 'https://i.ytimg.com/vi/zOjov-2OZ0E/maxresdefault.jpg',
            channelName: 'Bro Code',
            channelAvatar: 'https://ui-avatars.com/api/?name=BroCode&background=random',
            views: '5.0M', likes: '160K', comments: '10.2K', duration: '12:00:00',
      },
      {
            id: '3qHkcs3kG44',
            title: 'Python Django Full Course for Beginners',
            thumbnail: 'https://i.ytimg.com/vi/3qHkcs3kG44/maxresdefault.jpg',
            channelName: 'Corey Schafer',
            channelAvatar: 'https://ui-avatars.com/api/?name=CoreySchafer&background=random',
            views: '1.4M', likes: '47K', comments: '3.1K', duration: '10:35:00',
      },
      {
            id: 'rfscVS0vtbw',
            title: 'Python for Everybody – Full University Python Course',
            thumbnail: 'https://i.ytimg.com/vi/rfscVS0vtbw/maxresdefault.jpg',
            channelName: 'freeCodeCamp.org',
            channelAvatar: 'https://ui-avatars.com/api/?name=freeCodeCamp&background=random',
            views: '6.7M', likes: '180K', comments: '12.4K', duration: '13:41:00',
      },
      {
            id: 'ERCGZA628_o',
            title: 'UI/UX Design Full Course – Figma, Prototyping & More',
            thumbnail: 'https://i.ytimg.com/vi/ERCGZA628_o/maxresdefault.jpg',
            channelName: 'Flux Academy',
            channelAvatar: 'https://ui-avatars.com/api/?name=FluxAcademy&background=random',
            views: '1.1M', likes: '38K', comments: '2.6K', duration: '4:45:00',
      },
];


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

export const timeToSeconds = (str) => {
      const parts = str.split(':').map(Number);
      if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
      if (parts.length === 2) return parts[0] * 60 + parts[1];
      return 0;
};

export const parseChapters = (description) => {
      const lines = description.split('\n');
      const chapters = [];
      const TS_RE = /^[\s•\-–]*(\d{1,2}:\d{2}(?::\d{2})?)\s+(.+)$/;
      for (const rawLine of lines) {
            const m = rawLine.match(TS_RE);
            if (!m) continue;
            const startTime = timeToSeconds(m[1]);
            let title = m[2].trim().replace(/\s{2,}/g, ' ').replace(/[\s:,\-–]+$/, '').trim();
            if (title.length > 1) {
                  chapters.push({ id: `ch_${startTime}`, title, startTime });
            }
      }
      return chapters.length >= 2 ? chapters : [];
};

export const generateFallbackChapters = () => {
      return [
            { id: 'ch_0', title: 'Introduction', startTime: 0 },
            { id: 'ch_300', title: 'Core Concepts', startTime: 300 },
            { id: 'ch_900', title: 'Practical Examples', startTime: 900 },
            { id: 'ch_1800', title: 'Advanced Topics', startTime: 1800 },
            { id: 'ch_2700', title: 'Summary & Next Steps', startTime: 2700 },
      ];
};

export const fetchYouTubeCourses = async (query = '', maxResults = 12, limitDefaults = 6, pageToken = '') => {
      const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;

      if (!API_KEY) {
            // Fallback Mock Data if no API key is set
            return new Promise((resolve) => {
                  setTimeout(() => {
                        const shuffled = REAL_MOCK_VIDEOS.sort(() => 0.5 - Math.random());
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

            const searchQuery = query.trim()
                  ? `${query} programming tutorial`
                  : `${randomQueryPart} programming coding tutorial full course masterclass`;

            const pageTokenParam = pageToken ? `&pageToken=${pageToken}` : '';
            // When user searches, allow any duration; for recommendations keep long filter
            const durationParam = query.trim() ? '' : '&videoDuration=long';
            const fetchMax = Math.max(maxResults, 30);
            const searchRes = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=${fetchMax}${durationParam}&q=${encodeURIComponent(searchQuery)}&type=video&key=${API_KEY}${pageTokenParam}`);

            if (!searchRes.ok) {
                  const errorData = await searchRes.json().catch(() => ({}));
                  console.error("YouTube Search API Error Details:", errorData);
                  throw new Error(`YouTube API Error: ${searchRes.status} ${searchRes.statusText}`);
            }

            const searchData = await searchRes.json();
            searchItems = searchData.items || [];
            nextPageToken = searchData.nextPageToken || null;
      } catch (err) {
            console.error("Error fetching YouTube videos:", err);
      }

      if (searchItems.length === 0) {
            console.warn("fetchYouTubeCourses: No videos found. Falling back to mock data.");
            const shuffled = REAL_MOCK_VIDEOS.sort(() => 0.5 - Math.random());
            return { items: shuffled.slice(0, limitDefaults), nextPageToken: null };
      }

      const videoIds = searchItems.map(item => item.id.videoId).join(',');
      const statsMap = {};

      try {
            // Get statistics & contentDetails for duration and stats
            const statsRes = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=statistics,contentDetails&id=${videoIds}&key=${API_KEY}`);

            if (!statsRes.ok) {
                  const errorData = await statsRes.json().catch(() => ({}));
                  console.warn("YouTube Stats API Error Details:", errorData);
                  throw new Error("Stats fetch failed");
            }

            const statsData = await statsRes.json();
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
      } catch (statsErr) {
            console.warn("Could not fetch video stats, using defaults:", statsErr);
      }

      const finalItems = searchItems
            .filter(item => {
                  const durationRaw = statsMap[item.id.videoId]?.durationRaw || '';
                  // For recommendations (no query) keep only 1h+ videos; for search show all
                  if (!query.trim()) return durationRaw.includes('H');
                  return durationRaw.length > 0; // any video with duration info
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
