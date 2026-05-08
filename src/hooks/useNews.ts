import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const NEWS_API_KEY = import.meta.env.VITE_NEWS_API_KEY;
const BASE_URL = 'https://newsdata.io/api/1/news';

export interface Article {
  title: string;
  description: string;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  source: { name: string };
  author: string;
}

export type SortOption = 'date' | 'source';

interface NewsState {
  articles: Article[];
  loading: boolean;
  error: string | null;
  category: string;
  sortBy: SortOption;
}

const CACHE_DURATION = 15 * 60 * 1000; // 15 minutes

const sortArticles = (articles: Article[], sortBy: SortOption): Article[] => {
  return [...articles].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    }
    return a.source.name.localeCompare(b.source.name);
  });
};

export const useNews = (initialCategory = 'technology') => {
  const [state, setState] = useState<NewsState>({
    articles: [],
    loading: true,
    error: null,
    category: initialCategory,
    sortBy: 'date',
  });

  const fetchNews = useCallback(async (cat: string, query = '', forceRefresh = false) => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    const cacheKey = `news_${cat}_${query}`;

    // Clear cache if forced (Refresh button)
    if (forceRefresh) {
      localStorage.removeItem(cacheKey);
    } else {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        try {
          const { data, timestamp } = JSON.parse(cached);
          if (Date.now() - timestamp < CACHE_DURATION) {
            setState(prev => ({
              ...prev,
              articles: sortArticles(data, prev.sortBy),
              loading: false,
            }));
            return;
          }
        } catch {
          localStorage.removeItem(cacheKey);
        }
      }
    }

    try {
      const params: Record<string, string> = {
        apikey: NEWS_API_KEY,
        language: 'en',
        size: '10',
      };

      if (query) {
        params.q = query;
      } else {
        params.category = cat === 'general' ? 'top' : cat;
      }

      const response = await axios.get(BASE_URL, { params });

      const articles: Article[] = (response.data.results || []).slice(0, 10).map((item: any) => ({
        title: item.title || 'No Title',
        description: item.description || 'No description available.',
        url: item.link || '#',
        urlToImage:
          item.image_url || null,
        publishedAt: item.pubDate || new Date().toISOString(),
        source: { name: item.source_id || 'News' },
        author: item.creator?.[0] || 'Unknown',
      }));

      localStorage.setItem(
        cacheKey,
        JSON.stringify({ data: articles, timestamp: Date.now() })
      );

      setState(prev => ({
        ...prev,
        articles: sortArticles(articles, prev.sortBy),
        loading: false,
        error: null,
      }));

      toast.success(`Loaded ${articles.length} ${cat} articles`, { autoClose: 2000 });
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to fetch news. Check your API key.';
      setState(prev => ({ ...prev, loading: false, error: msg }));
      toast.error(msg, { autoClose: 4000 });
    }
  }, []);

  // Re-sort when sortBy changes without re-fetching
  const setSortBy = useCallback((sortBy: SortOption) => {
    setState(prev => ({
      ...prev,
      sortBy,
      articles: sortArticles(prev.articles, sortBy),
    }));
  }, []);

  const setCategory = useCallback(
    (cat: string) => {
      setState(prev => ({ ...prev, category: cat }));
      fetchNews(cat);
    },
    [fetchNews]
  );

  useEffect(() => {
    fetchNews(state.category);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    ...state,
    fetchNews,
    setCategory,
    setSortBy,
  };
};
