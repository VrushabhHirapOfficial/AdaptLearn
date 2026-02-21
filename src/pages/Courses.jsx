import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { GraduationCap, PlayCircle, Loader2, Youtube, Eye, ThumbsUp, MessageSquare } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import ProgressBar from '../components/ui/ProgressBar';
import { courses } from '../data/mockData';
import { fetchYouTubeCourses } from '../data/youtubeApi';
import { useSearch } from '../context/SearchContext';

const filters = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export default function Courses() {
      const { globalSearchQuery } = useSearch();
      const [activeFilter, setActiveFilter] = useState('All');
      const [debouncedQuery, setDebouncedQuery] = useState('');

      const [isSearching, setIsSearching] = useState(false);
      const [youtubeResults, setYoutubeResults] = useState([]);
      const [searchError, setSearchError] = useState(null);

      // Debounce search query
      useEffect(() => {
            const timer = setTimeout(() => {
                  setDebouncedQuery(globalSearchQuery || '');
            }, 600);
            return () => clearTimeout(timer);
      }, [globalSearchQuery]);

      // Fetch YouTube Results
      useEffect(() => {
            const fetchYouTubeData = async () => {

                  setIsSearching(true);
                  setSearchError(null);

                  const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY || 'AIzaSyCw2FyHfBg32Ernagzki7cZxmKi4tX_g28';

                  if (!API_KEY) {
                        // Fallback Mock Data if no API key is set
                        setTimeout(() => {
                              const prefix = debouncedQuery.trim() || 'Recommended';
                              setYoutubeResults([
                                    {
                                          id: 'mock1',
                                          title: `Mock YouTube Result: ${prefix} Masterclass`,
                                          thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=800',
                                          channelName: 'Coding Ninja',
                                          channelAvatar: 'https://i.pravatar.cc/150?u=ninja',
                                          views: '1.2M',
                                          likes: '45K',
                                          comments: '3.2K',
                                          duration: '10:25'
                                    },
                                    {
                                          id: 'mock2',
                                          title: `${prefix} in 100 Seconds`,
                                          thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=800',
                                          channelName: 'Fireship Clone',
                                          channelAvatar: 'https://i.pravatar.cc/150?u=fire',
                                          views: '2.5M',
                                          likes: '120K',
                                          comments: '8.1K',
                                          duration: '01:40'
                                    },
                                    {
                                          id: 'mock3',
                                          title: `Everything about ${prefix}`,
                                          thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=800',
                                          channelName: 'Tech Lead',
                                          channelAvatar: 'https://i.pravatar.cc/150?u=tech',
                                          views: '800K',
                                          likes: '30K',
                                          comments: '1.5K',
                                          duration: '45:00'
                                    }
                              ]);
                              setIsSearching(false);
                        }, 1000);
                        return;
                  }

                  try {
                        const results = await fetchYouTubeCourses(debouncedQuery, 12, 6);
                        setYoutubeResults(results.items || []);
                  } catch (err) {
                        console.error(err);
                        setSearchError("Failed to fetch YouTube videos. Please try again or check your API key.");
                  } finally {
                        setIsSearching(false);
                  }
            };

            fetchYouTubeData();
      }, [debouncedQuery]);

      const filtered = courses.filter((c) => {
            const matchFilter = activeFilter === 'All' || c.difficulty === activeFilter;
            const searchTerm = (globalSearchQuery || '').toLowerCase();
            const matchSearch = c.title.toLowerCase().includes(searchTerm);
            return matchFilter && matchSearch;
      });

      return (
            <DashboardLayout>
                  <div className="space-y-6">
                        {/* Header */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                              <div>
                                    <h1 className="text-2xl font-bold flex items-center gap-3">
                                          <GraduationCap className="text-primary" size={28} />
                                          Courses
                                    </h1>
                                    <p className="text-sm text-muted-foreground mt-1">Browse and continue your learning journey</p>
                              </div>
                              {/* The local search bar has been removed as per Ticket 2. Search is driven by the top header bar. */}
                        </div>

                        {/* Content Area Based on Search */}
                        <div className="space-y-6">
                              <div className="flex items-center justify-between">
                                    <h2 className="text-xl font-bold flex items-center gap-2">
                                          {debouncedQuery.trim() ? `Search Results for "${debouncedQuery}"` : "Recommended Full Courses for You"}
                                    </h2>
                                    {isSearching && <span className="text-sm text-muted-foreground">Fetching Videos...</span>}
                              </div>

                              {searchError && (
                                    <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl text-sm">
                                          {searchError}
                                    </div>
                              )}

                              {!isSearching && youtubeResults.length === 0 && !searchError ? (
                                    <div className="text-center py-20 bg-card border border-border rounded-2xl">
                                          <Youtube size={48} className="mx-auto text-muted-foreground/40 mb-4" />
                                          <p className="text-muted-foreground">No YouTube videos found matching your criteria.</p>
                                    </div>
                              ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                          {youtubeResults.map((video, i) => (
                                                <motion.div
                                                      key={video.id}
                                                      initial={{ opacity: 0, y: 15 }}
                                                      animate={{ opacity: 1, y: 0 }}
                                                      transition={{ delay: i * 0.05 }}
                                                      className="group flex flex-col bg-card border border-border rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 hover:border-primary/30"
                                                >
                                                      <div className="relative aspect-video overflow-hidden shrink-0 group">
                                                            <Link to={`/courses/search?video_id=${video.id}`} className="block w-full h-full">
                                                                  <img
                                                                        src={video.thumbnail}
                                                                        alt={video.title}
                                                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                                  />
                                                            </Link>
                                                            <div className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-black/80 text-white text-[10px] font-bold rounded flex items-center gap-1 pointer-events-none">
                                                                  {video.duration}
                                                            </div>
                                                      </div>

                                                      <div className="p-4 flex flex-col flex-1 space-y-3">
                                                            <div className="flex gap-3">
                                                                  <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-border mt-1">
                                                                        <img src={video.channelAvatar} alt={video.channelName} className="w-full h-full object-cover" />
                                                                  </div>
                                                                  <div className="space-y-1">
                                                                        <h3 className="font-bold line-clamp-2 leading-tight text-sm group-hover:text-primary transition-colors" title={video.title} dangerouslySetInnerHTML={{ __html: video.title }} />
                                                                        <p className="text-xs text-muted-foreground">{video.channelName}</p>
                                                                  </div>
                                                            </div>

                                                            <div className="mt-auto pt-3 border-t border-border/50 space-y-3">
                                                                  <div className="grid grid-cols-3 gap-2 bg-muted/30 p-2.5 rounded-xl border border-border/40">
                                                                        <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground" title="Views">
                                                                              <Eye size={12} className="text-primary" />
                                                                              <span className="font-semibold text-foreground/80">{video.views}</span>
                                                                        </div>
                                                                        <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground" title="Likes">
                                                                              <ThumbsUp size={12} className="text-primary" />
                                                                              <span className="font-semibold text-foreground/80">{video.likes}</span>
                                                                        </div>
                                                                        <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground" title="Comments">
                                                                              <MessageSquare size={12} className="text-primary" />
                                                                              <span className="font-semibold text-foreground/80">{video.comments}</span>
                                                                        </div>
                                                                  </div>
                                                                  <Link to={`/courses/search?video_id=${video.id}`} className="w-full py-2.5 bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground rounded-xl flex items-center justify-center gap-2 transition-colors text-sm font-semibold">
                                                                        <PlayCircle size={18} />
                                                                        Watch Video
                                                                  </Link>
                                                            </div>
                                                      </div>
                                                </motion.div>
                                          ))}
                                    </div>
                              )}
                        </div>
                  </div>
            </DashboardLayout>
      );
}
