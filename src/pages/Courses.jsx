import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { GraduationCap, PlayCircle, Loader2, Youtube, Eye, ThumbsUp, MessageSquare, Search, X } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { fetchYouTubeCourses } from '../data/youtubeApi';

export default function Courses() {
      const [searchInput, setSearchInput] = useState('');
      const [debouncedQuery, setDebouncedQuery] = useState('');
      const [isSearching, setIsSearching] = useState(false);
      const [youtubeResults, setYoutubeResults] = useState([]);
      const [searchError, setSearchError] = useState(null);
      const inputRef = useRef(null);

      // Debounce the search input by 500ms
      useEffect(() => {
            const timer = setTimeout(() => {
                  setDebouncedQuery(searchInput.trim());
            }, 500);
            return () => clearTimeout(timer);
      }, [searchInput]);

      // Fetch YouTube results whenever debouncedQuery changes
      useEffect(() => {
            let active = true;
            const fetchYouTubeData = async () => {
                  setIsSearching(true);
                  setSearchError(null);
                  try {
                        const results = await fetchYouTubeCourses(debouncedQuery, 12, 6);
                        if (active) {
                              setYoutubeResults(results.items || []);
                        }
                  } catch (err) {
                        if (active) {
                              console.error('YouTube fetch error:', err);
                              setSearchError('Failed to fetch videos. Please check your API key or try again.');
                        }
                  } finally {
                        if (active) {
                              setIsSearching(false);
                        }
                  }
            };
            fetchYouTubeData();
            return () => { active = false; };
      }, [debouncedQuery]);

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
                                    <p className="text-sm text-muted-foreground mt-1">
                                          Search YouTube for full-length courses and start learning
                                    </p>
                              </div>
                        </div>

                        {/* Search Bar */}
                        <div className="relative">
                              <Search
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                              />
                              <input
                                    ref={inputRef}
                                    type="text"
                                    value={searchInput}
                                    onChange={(e) => setSearchInput(e.target.value)}
                                    placeholder="Search for any topic — React, Python, Machine Learning…"
                                    className="w-full pl-11 pr-10 py-3 rounded-xl bg-card border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all"
                              />
                              {searchInput && (
                                    <button
                                          onClick={() => setSearchInput('')}
                                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                          <X size={16} />
                                    </button>
                              )}
                        </div>

                        {/* Results Section */}
                        <div className="space-y-4">
                              <div className="flex items-center justify-between">
                                    <h2 className="text-lg font-bold">
                                          {debouncedQuery
                                                ? `Results for "${debouncedQuery}"`
                                                : 'Recommended Full Courses for You'}
                                    </h2>
                                    {isSearching && (
                                          <span className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <Loader2 size={14} className="animate-spin" />
                                                Fetching…
                                          </span>
                                    )}
                              </div>

                              {searchError && (
                                    <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl text-sm">
                                          {searchError}
                                    </div>
                              )}

                              {!isSearching && youtubeResults.length === 0 && !searchError ? (
                                    <div className="text-center py-20 bg-card border border-border rounded-2xl">
                                          <Youtube size={48} className="mx-auto text-muted-foreground/40 mb-4" />
                                          <p className="text-muted-foreground">
                                                No videos found. Try a different search term.
                                          </p>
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
                                                      {/* Thumbnail */}
                                                      <div className="relative aspect-video overflow-hidden shrink-0">
                                                            <Link
                                                                  to={`/pre-quiz?video_id=${video.id}&title=${encodeURIComponent(video.title)}`}
                                                                  className="block w-full h-full"
                                                            >
                                                                  <img
                                                                        src={video.thumbnail}
                                                                        alt={video.title}
                                                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                                  />
                                                            </Link>
                                                            <div className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-black/80 text-white text-[10px] font-bold rounded pointer-events-none">
                                                                  {video.duration}
                                                            </div>
                                                      </div>

                                                      {/* Info */}
                                                      <div className="p-4 flex flex-col flex-1 space-y-3">
                                                            <div className="flex gap-3">
                                                                  <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-border mt-1">
                                                                        <img
                                                                              src={video.channelAvatar}
                                                                              alt={video.channelName}
                                                                              className="w-full h-full object-cover"
                                                                        />
                                                                  </div>
                                                                  <div className="space-y-1">
                                                                        <h3
                                                                              className="font-bold line-clamp-2 leading-tight text-sm group-hover:text-primary transition-colors"
                                                                              title={video.title}
                                                                              dangerouslySetInnerHTML={{ __html: video.title }}
                                                                        />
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
                                                                  <Link
                                                                        to={`/pre-quiz?video_id=${video.id}&title=${encodeURIComponent(video.title)}`}
                                                                        className="w-full py-2.5 bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground rounded-xl flex items-center justify-center gap-2 transition-colors text-sm font-semibold"
                                                                  >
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
