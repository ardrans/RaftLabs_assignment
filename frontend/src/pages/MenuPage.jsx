import React, { useState, useMemo } from 'react';
import { useMenu } from '../hooks/useMenu';
import MenuCard from '../components/MenuCard';

export default function MenuPage() {
  const { menuItems, loading, error } = useMenu();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(() => {
    if (!menuItems || menuItems.length === 0) return ['All'];
    const cats = Array.from(new Set(menuItems.map(item => item.category)));
    return ['All', ...cats];
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return menuItems;
    return menuItems.filter(item => item.category === selectedCategory);
  }, [menuItems, selectedCategory]);

  return (
    <div className="page container">
      {/* Hero Banner */}
      <header className="hero-banner card mb-8 p-8 text-center glass relative overflow-hidden">
        <div className="hero-content relative z-10 max-w-2xl mx-auto">
          <span className="badge badge-accent mb-3 inline-block">🚀 Lightning-Fast Delivery</span>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-3 tracking-tight">
            Delicious Food, Delivered Fresh To Your Door
          </h1>
          <p className="text-text-muted text-base sm:text-lg">
            Choose from our chef-crafted menu items below and track your order in real-time.
          </p>
        </div>
      </header>

      {/* Category Filter Tabs */}
      <section className="category-section mb-8">
        <div className="category-tabs flex items-center gap-3 overflow-x-auto pb-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`btn btn-sm ${selectedCategory === cat ? 'btn-primary' : 'btn-ghost'}`}
              id={`filter-${cat.toLowerCase()}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Menu Grid / Skeleton / Error */}
      <main>
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" data-testid="menu-loading-skeleton">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="card p-4 flex flex-col gap-4">
                <div className="skeleton h-48 w-full rounded-lg" />
                <div className="skeleton h-6 w-3/4" />
                <div className="skeleton h-4 w-full" />
                <div className="flex justify-between items-center mt-2">
                  <div className="skeleton h-6 w-16" />
                  <div className="skeleton h-8 w-24 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="card p-8 text-center max-w-md mx-auto my-12 border-error/30" data-testid="menu-error-state">
            <div className="text-4xl mb-3">⚠️</div>
            <h3 className="text-lg font-bold text-error mb-2">Failed to Load Menu</h3>
            <p className="text-sm text-text-muted mb-4">{error}</p>
            <button className="btn btn-primary btn-sm" onClick={() => window.location.reload()}>
              Retry
            </button>
          </div>
        )}

        {!loading && !error && filteredItems.length === 0 && (
          <div className="card p-12 text-center max-w-md mx-auto my-8">
            <p className="text-text-muted font-medium">No items found in this category.</p>
          </div>
        )}

        {!loading && !error && filteredItems.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" data-testid="menu-grid">
            {filteredItems.map(item => (
              <MenuCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
