import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronRight,
  Search,
  Tag,
  User,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { DEFAULT_FILTER_TAGS, EDITORIAL_IMAGES } from '../constants/catalog';
import { BlogPost } from '../types';
import { SafeImage } from './SafeImage';

interface BlogPageProps {
  posts: BlogPost[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onNavigateHome: () => void;
}

export const BlogPage: React.FC<BlogPageProps> = ({
  posts,
  isLoading,
  error,
  onRetry,
  onNavigateHome,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [activeArticle, setActiveArticle] = useState<BlogPost | null>(null);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    posts.forEach((p) => {
      counts.set(p.category, (counts.get(p.category) || 0) + 1);
    });
    return Array.from(counts.entries());
  }, [posts]);

  const popularTags = useMemo(() => {
    const tagSet = new Set<string>();
    posts.forEach((p) => p.tags.forEach((t) => tagSet.add(t)));
    if (tagSet.size === 0) {
      DEFAULT_FILTER_TAGS.slice(0, 7).forEach((t) => tagSet.add(t));
    }
    return Array.from(tagSet).slice(0, 10);
  }, [posts]);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      if (selectedCategory !== 'all' && post.category !== selectedCategory) {
        return false;
      }
      if (
        selectedTag !== 'all' &&
        !post.tags.some((t) => t.toLowerCase() === selectedTag.toLowerCase())
      ) {
        return false;
      }
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        return (
          post.title.toLowerCase().includes(q) ||
          post.excerpt.toLowerCase().includes(q) ||
          post.author.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [posts, selectedCategory, selectedTag, searchQuery]);

  const galleryThumbs = useMemo(() => {
    const fromPosts = posts.map((p) => p.image).filter(Boolean);
    if (fromPosts.length >= 6) return fromPosts.slice(0, 6);
    const fallback = [
      EDITORIAL_IMAGES.heroMarket,
      EDITORIAL_IMAGES.harvestBowl,
      EDITORIAL_IMAGES.coldPressedJuice,
      EDITORIAL_IMAGES.organicProduce,
      EDITORIAL_IMAGES.proteinSalad,
      EDITORIAL_IMAGES.healthyKitchen,
    ];
    return [...fromPosts, ...fallback].slice(0, 6);
  }, [posts]);

  return (
    <main>
      {/* Breadcrumb */}
      <div className="border-b border-[#E6E6E6] bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center gap-2 text-xs text-[#666666]">
          <button
            type="button"
            onClick={onNavigateHome}
            className="hover:text-[#00B207] transition-colors"
          >
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#00B207] font-medium">Healthy Guides</span>
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1A1A]">
            Healthy Guides &amp; Nutrition Journal
          </h1>
          <p className="text-sm text-[#666666] mt-1">
            Practical meal-prep strategies, cold-pressed science, and seasonal ingredient notes from our registered dietitians.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Left Sidebar */}
          <aside className="w-full lg:w-80 shrink-0 space-y-6">
            <div className="border border-[#E6E6E6] rounded-lg p-4 bg-white">
              <div className="relative">
                <Search className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search guides..."
                  aria-label="Search healthy guides"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                />
              </div>
            </div>

            <div className="border border-[#E6E6E6] rounded-lg p-5 bg-white">
              <h2 className="font-display text-base font-semibold text-[#1A1A1A] mb-3">
                Top Categories
              </h2>
              <ul className="space-y-2 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('all')}
                    className={`w-full flex items-center justify-between py-1 ${
                      selectedCategory === 'all'
                        ? 'text-[#00B207] font-semibold'
                        : 'text-[#666666] hover:text-[#1A1A1A]'
                    }`}
                  >
                    <span>All Guides</span>
                    <span className="tabular-nums">({posts.length})</span>
                  </button>
                </li>
                {categories.map(([cat, count]) => (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`w-full flex items-center justify-between py-1 ${
                        selectedCategory === cat
                          ? 'text-[#00B207] font-semibold'
                          : 'text-[#666666] hover:text-[#1A1A1A]'
                      }`}
                    >
                      <span>{cat}</span>
                      <span className="tabular-nums">({count})</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border border-[#E6E6E6] rounded-lg p-5 bg-white">
              <h2 className="font-display text-base font-semibold text-[#1A1A1A] mb-3">
                Popular Tags
              </h2>
              <div className="flex flex-wrap gap-2">
                {popularTags.map((tag) => {
                  const active = selectedTag === tag;
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedTag(active ? 'all' : tag)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                        active
                          ? 'bg-[#00B207] border-[#00B207] text-white'
                          : 'bg-[#F7F8F7] border-[#E6E6E6] text-[#1A1A1A] hover:border-[#00B207]'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border border-[#E6E6E6] rounded-lg p-5 bg-white">
              <h2 className="font-display text-base font-semibold text-[#1A1A1A] mb-3">
                Kitchen Gallery
              </h2>
              <div className="grid grid-cols-3 gap-2">
                {galleryThumbs.map((img, idx) => (
                  <div
                    key={idx}
                    className="aspect-square rounded-md overflow-hidden border border-[#E6E6E6] bg-[#F7F8F7]"
                  >
                    <SafeImage
                      src={img}
                      alt={`Stayhe kitchen gallery ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* Main Article Cards */}
          <div className="flex-1 w-full">
            {error ? (
              <div className="border border-[#E6E6E6] rounded-lg p-10 text-center bg-white">
                <p className="text-sm text-[#1A1A1A] mb-3">{error}</p>
                <button
                  type="button"
                  onClick={onRetry}
                  className="px-5 py-2.5 rounded-md bg-[#00B207] text-white text-sm font-semibold"
                >
                  Retry
                </button>
              </div>
            ) : isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="border border-[#E6E6E6] rounded-lg overflow-hidden bg-white animate-pulse"
                  >
                    <div className="aspect-[4/3] bg-[#F2F2F2]" />
                    <div className="p-5 space-y-3">
                      <div className="h-3 w-40 bg-[#F2F2F2] rounded" />
                      <div className="h-5 w-full bg-[#F2F2F2] rounded" />
                      <div className="h-3 w-3/4 bg-[#F2F2F2] rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="border border-[#E6E6E6] rounded-lg p-10 text-center bg-white">
                <p className="text-sm font-medium text-[#1A1A1A] mb-3">
                  {posts.length === 0
                    ? 'No healthy guides have been published yet.'
                    : 'No articles match your filter.'}
                </p>
                {posts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                      setSelectedTag('all');
                    }}
                    className="px-4 py-2 rounded-md bg-[#00B207] text-white text-sm font-semibold"
                  >
                    Reset Guide Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredPosts.map((post, idx) => (
                  <motion.article
                    key={post.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.24,
                      delay: Math.min(idx * 0.04, 0.16),
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    whileHover={{ y: -3 }}
                    className="group flex flex-col border border-[#E6E6E6] rounded-lg overflow-hidden bg-white hover:border-[#00B207] hover:shadow-[0_10px_28px_rgba(0,178,7,0.08)] transition-all duration-200"
                  >
                    <div className="relative aspect-[4/3] bg-[#F7F8F7] overflow-hidden">
                      <SafeImage
                        src={post.image}
                        alt={post.title}
                        fallbackTitle={post.title}
                        className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                      />
                      <div className="absolute bottom-3 left-3 bg-white/95 rounded-md px-3 py-1.5 text-center shadow-xs">
                        <span className="block font-display text-base font-bold text-[#1A1A1A] leading-none tabular-nums">
                          {post.publishedDay}
                        </span>
                        <span className="block text-[10px] font-semibold tracking-wider text-[#666666] mt-0.5">
                          {post.publishedMonth}
                        </span>
                      </div>
                    </div>

                    <div className="p-5 flex flex-col flex-1">
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#666666] mb-2.5">
                        <span className="inline-flex items-center gap-1">
                          <Tag className="w-3.5 h-3.5 text-[#00B207]" />
                          {post.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <User className="w-3.5 h-3.5" />
                          By {post.author}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{post.readTime}</span>
                      </div>

                      <h2 className="font-display text-lg font-bold text-[#1A1A1A] leading-snug mb-2">
                        {post.title}
                      </h2>

                      <p className="text-sm text-[#666666] leading-relaxed mb-4 flex-1">
                        {post.excerpt}
                      </p>

                      <button
                        type="button"
                        onClick={() => setActiveArticle(post)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00B207] hover:text-[#008A05] self-start"
                      >
                        <span>Read More</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Article Reader Modal */}
      <AnimatePresence>
        {activeArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setActiveArticle(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50"
            role="dialog"
            aria-modal="true"
            aria-label={activeArticle.title}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-white rounded-xl border border-[#E6E6E6] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close article"
                className="sticky top-3 float-right mr-3 mt-3 z-10 w-9 h-9 rounded-full bg-white border border-[#E6E6E6] flex items-center justify-center text-[#1A1A1A] hover:border-[#00B207]"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="aspect-[16/9] bg-[#F7F8F7]">
                <SafeImage
                  src={activeArticle.image}
                  alt={activeArticle.title}
                  fallbackTitle={activeArticle.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-5 sm:p-8 space-y-4">
                <div className="text-xs text-[#666666] flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-[#008A05]">
                    {activeArticle.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>By {activeArticle.author}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {activeArticle.publishedMonth} {activeArticle.publishedDay},{' '}
                    {activeArticle.publishedYear}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeArticle.readTime}</span>
                </div>

                <h2 className="font-display text-2xl font-bold text-[#1A1A1A] leading-tight">
                  {activeArticle.title}
                </h2>

                <div className="space-y-4 text-sm sm:text-base text-[#666666] leading-relaxed">
                  {activeArticle.content.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};
