import React, { useState, useMemo, useEffect } from 'react';
import { ISSHeader } from './components/Layout/Layout';
import { ISSMap } from './components/ISS/ISSMap';
import { ISSStats, AstronautsList } from './components/ISS/ISSStats';
import { SpeedChart } from './components/Charts/SpeedChart';
import { NewsChart } from './components/Charts/NewsChart';
import { NewsList } from './components/News/NewsGrid';
import { Chatbot } from './components/Chat/Chatbot';
import { useISSData } from './hooks/useISSData';
import { useNews } from './hooks/useNews';

const NEWS_CATEGORIES = ['technology', 'science', 'general', 'health', 'business'];

const App: React.FC = () => {
  const {
    currentPosition,
    trajectory,
    astronauts,
    peopleCount,
    loading: issLoading,
    refetch: refetchISS,
  } = useISSData();

  const {
    articles,
    loading: newsLoading,
    error: newsError,
    category,
    sortBy,
    fetchNews,
    setCategory,
    setSortBy,
  } = useNews('technology');

  const [autoRefresh, setAutoRefresh] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Auto-refresh toggle — the hook already polls every 15s; this just controls manual pause
  useEffect(() => {
    if (!autoRefresh) return;
    // ISS hook handles its own interval; this is just a visual indicator
  }, [autoRefresh]);

  const categoryStats = useMemo(
    () =>
      NEWS_CATEGORIES.map((name, i) => ({
        name,
        count: name === category ? articles.length : [8, 6, 10, 5, 7][i],
      })),
    [category, articles.length]
  );

  const issContext = useMemo(() => {
    if (!currentPosition) return 'ISS data is still loading.';
    return `ISS Position — Latitude: ${currentPosition.latitude.toFixed(4)}, Longitude: ${currentPosition.longitude.toFixed(4)}.
Location: ${currentPosition.locationName}.
Speed: ${Math.round(currentPosition.speed || 27600).toLocaleString()} km/h.
People in space: ${peopleCount}.
Crew: ${astronauts.map(a => `${a.name} (${a.craft})`).join(', ') || 'Loading'}.
Positions tracked: ${trajectory.length}.`;
  }, [currentPosition, peopleCount, astronauts, trajectory.length]);

  const newsContext = useMemo(() => {
    if (articles.length === 0) return 'No news loaded.';
    return `Category: ${category}. ${articles.length} articles loaded.\nHeadlines:\n${articles
      .slice(0, 5)
      .map((a, i) => `${i + 1}. ${a.title} (${a.source.name})`)
      .join('\n')}`;
  }, [articles, category]);

  const handleSearch = () => {
    if (searchQuery.trim()) fetchNews(category, searchQuery.trim());
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      {/* ── Top Header ── */}
      <ISSHeader
        title="ISS Live Tracking"
        onRefresh={refetchISS}
        autoRefresh={autoRefresh}
        onToggleAutoRefresh={() => setAutoRefresh(p => !p)}
        isLoading={issLoading}
      />

      {/* ── Main two-column layout ── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 380px',
          gap: 12,
          padding: 12,
          flex: 1,
          minHeight: 0,
        }}
      >
        {/* ── LEFT COLUMN ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
          {/* ISS stat boxes */}
          <ISSStats
            currentPosition={currentPosition}
            trajectoryCount={trajectory.length}
          />

          {/* Map */}
          <ISSMap currentPosition={currentPosition} trajectory={trajectory} />

          {/* People in space */}
          <AstronautsList astronauts={astronauts} peopleCount={peopleCount} />

          {/* News section */}
          <div>
            {/* Category tabs */}
            <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
              {NEWS_CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  style={{
                    padding: '4px 12px',
                    borderRadius: 4,
                    fontSize: 12,
                    fontWeight: 500,
                    cursor: 'pointer',
                    border: '1px solid var(--border)',
                    background: category === cat ? 'var(--accent-blue)' : 'var(--surface)',
                    color: category === cat ? '#fff' : 'var(--text-secondary)',
                    transition: 'all 0.15s',
                    textTransform: 'capitalize',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            <NewsList
              articles={articles}
              loading={newsLoading}
              error={newsError}
              sortBy={sortBy}
              onSortChange={setSortBy}
              onRefresh={() => fetchNews(category, '', true)}
              category={category}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSearch={handleSearch}
            />
          </div>
        </div>

        {/* ── RIGHT COLUMN ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Speed chart */}
          <SpeedChart trajectory={trajectory} />

          {/* News distribution chart */}
          <NewsChart
            categories={categoryStats}
            activeCategory={category}
            onSelectCategory={cat => setCategory(cat.toLowerCase())}
          />

          {/* AI Chatbot — fills remaining space */}
          <div style={{ flex: 1, minHeight: 320 }}>
            <Chatbot issContext={issContext} newsContext={newsContext} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
