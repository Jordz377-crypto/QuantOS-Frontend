'use client';

import { useState } from 'react';
import { useKnowledge, useSearch } from '@/hooks/useApi';
import { PageHeader } from '@/components/shared/PageHeader';
import { TopBar } from '@/components/layout/TopBar';
import { Badge } from '@/components/shared/Badge';
import { useNavStore } from '@/stores/useNavStore';
import { Input } from '@/components/ui/input';
import { Search, Book, Tag, X } from 'lucide-react';
import type { KnowledgeTopic } from '@/lib/api';

function SidebarOffset({ children }: { children: React.ReactNode }) {
  const { sidebarCollapsed } = useNavStore();
  return (
    <div
      className="transition-all duration-300"
      style={{ marginLeft: sidebarCollapsed ? '64px' : '224px' }}
    >
      {children}
    </div>
  );
}

export default function KnowledgePage() {
  const { data: topics, isLoading } = useKnowledge();
  const [searchQuery, setSearchQuery] = useState('');
  const { data: searchResults, isFetching: isSearching } = useSearch(searchQuery);
  const [selectedTopic, setSelectedTopic] = useState<KnowledgeTopic | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const allTags = topics?.flatMap((t) => t.tags) || [];
  const uniqueTags = Array.from(new Set(allTags));

  const filteredTopics = (searchQuery ? searchResults : topics)?.filter((topic) =>
    selectedTag ? topic.tags.includes(selectedTag) : true
  );

  const categories = Array.from(new Set(topics?.map((t) => t.category) || []));

  return (
    <div className="min-h-screen bg-dark-bg">
      <TopBar title="Knowledge Base" />
      <SidebarOffset>
        <div className="p-6">
          <PageHeader
            title="Knowledge Base"
            description="Trading knowledge and strategy documentation"
          />

          {selectedTopic ? (
            <div className="bg-surface border border-border rounded-md">
              <div className="flex items-center justify-between p-4 border-b border-border">
                <div className="flex items-center gap-3">
                  <Book size={16} className="text-text-muted" />
                  <div>
                    <h2 className="text-sm font-medium text-text-primary">{selectedTopic.title}</h2>
                    <p className="text-2xs text-text-muted">{selectedTopic.category}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedTopic(null)}
                  className="p-2 rounded hover:bg-surface-hover text-text-muted hover:text-text-primary"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="p-6">
                <div className="flex gap-2 mb-4">
                  {selectedTopic.tags.map((tag) => (
                    <Badge key={tag} variant="primary" size="sm">
                      {tag}
                    </Badge>
                  ))}
                </div>
                <div className="prose prose-sm prose-invert max-w-none">
                  <div className="text-xs text-text-secondary whitespace-pre-wrap">
                    {selectedTopic.content}
                  </div>
                </div>
                <div className="mt-4 text-2xs text-text-muted">
                  Last updated: {new Date(selectedTopic.updated_at).toLocaleString()}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-6">
              <div className="col-span-1">
                <div className="bg-surface border border-border rounded-md p-4 mb-4">
                  <div className="relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search topics..."
                      className="pl-9 bg-surface-hover border-border"
                    />
                  </div>
                </div>

                <div className="bg-surface border border-border rounded-md p-4">
                  <h3 className="text-xs text-text-muted uppercase mb-3">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {uniqueTags.slice(0, 20).map((tag) => (
                      <button
                        key={tag}
                        onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                        className={`px-2 py-1 text-2xs rounded border transition-colors ${
                          selectedTag === tag
                            ? 'bg-primary-muted border-primary text-primary'
                            : 'bg-surface-hover border-border text-text-muted hover:text-text-secondary'
                        }`}
                      >
                        <Tag size={10} className="inline mr-1" />
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="col-span-3">
                <div className="space-y-4">
                  {categories.map((category) => {
                    const categoryTopics = filteredTopics?.filter((t) => t.category === category) || [];
                    if (categoryTopics.length === 0) return null;

                    return (
                      <div key={category} className="bg-surface border border-border rounded-md p-4">
                        <h3 className="text-xs text-text-muted uppercase mb-3">{category}</h3>
                        {isLoading || isSearching ? (
                          <div className="space-y-2">
                            {[1, 2, 3].map((i) => (
                              <div key={i} className="h-16 bg-surface-hover animate-pulse rounded" />
                            ))}
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-3">
                            {categoryTopics.map((topic) => (
                              <button
                                key={topic.id}
                                onClick={() => setSelectedTopic(topic)}
                                className="text-left p-3 bg-surface-hover hover:bg-surface-hover/80 rounded border border-border transition-colors"
                              >
                                <h4 className="text-sm text-text-primary mb-1">{topic.title}</h4>
                                <div className="flex flex-wrap gap-1">
                                  {topic.tags.slice(0, 3).map((tag) => (
                                    <Badge key={tag} variant="secondary" size="sm">
                                      {tag}
                                    </Badge>
                                  ))}
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {filteredTopics?.length === 0 && (
                    <div className="py-12 text-center text-2xs text-text-muted bg-surface border border-border rounded-md">
                      {searchQuery ? 'No results found' : 'No topics available'}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </SidebarOffset>
    </div>
  );
}
