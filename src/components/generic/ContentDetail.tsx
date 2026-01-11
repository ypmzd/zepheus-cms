import { Star, Heart, Share2, Printer, Plus, Minus, X } from "lucide-react";
import * as Icons from "lucide-react";
import { useState } from "react";
import type { BaseContent, ContentSection } from "../../types/base";
import { platformConfig } from "../../platform.config";

interface ContentDetailProps {
  content: BaseContent & Record<string, any>;
  sections?: ContentSection[];
  onClose: () => void;
}

export function ContentDetail({
  content,
  sections = [],
  onClose,
}: ContentDetailProps) {
  const [activeTab, setActiveTab] = useState(
    platformConfig.detailSections[0]?.id || "details"
  );
  const [scaleFactor, setScaleFactor] = useState(1);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-background">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex items-center justify-between p-4">
            <button
              onClick={onClose}
              className="flex items-center gap-2 text-sm font-medium hover:text-primary"
            >
              <X className="h-4 w-4" />
              Close
            </button>
            <div className="flex items-center gap-2">
              {platformConfig.features.social && (
                <button className="rounded-full p-2 hover:bg-muted">
                  <Heart className="h-5 w-5" />
                </button>
              )}
              <button className="rounded-full p-2 hover:bg-muted">
                <Share2 className="h-5 w-5" />
              </button>
              {platformConfig.features.print && (
                <button className="rounded-full p-2 hover:bg-muted">
                  <Printer className="h-5 w-5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Hero Image */}
        <div className="relative aspect-[16/9] overflow-hidden bg-muted">
          {content.image ? (
            <img
              src={content.image}
              alt={content.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <span className="text-8xl">{platformConfig.branding.emoji}</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Title & Description */}
          <div className="mb-6">
            <h1 className="mb-2 text-3xl font-bold">{content.title}</h1>
            <p className="mb-4 text-lg text-muted-foreground">
              {content.description}
            </p>

            {/* Creator */}
            {platformConfig.features.social && (
              <div className="mb-4 flex items-center gap-4">
                <img
                  src={
                    content.creatorAvatar ||
                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${content.creatorName}`
                  }
                  alt={content.creatorName}
                  className="h-10 w-10 rounded-full"
                />
                <div>
                  <p className="font-medium">{content.creatorName}</p>
                  <p className="text-sm text-muted-foreground">
                    {content.createdAt.toLocaleDateString()}
                  </p>
                </div>
              </div>
            )}

            {/* Rating */}
            {platformConfig.features.ratings && (
              <div className="mb-4 flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  <span className="font-semibold">
                    {content.rating.toFixed(1)}
                  </span>
                </div>
                <span className="text-sm text-muted-foreground">
                  ({content.reviewCount} reviews)
                </span>
              </div>
            )}

            {/* Metadata Fields */}
            <div className="flex flex-wrap gap-4 rounded-lg bg-muted p-4">
              {platformConfig.metadataFields.map((field) => {
                const value = content[field.key];
                if (!value) return null;

                const IconComponent = field.icon
                  ? (Icons as any)[field.icon]
                  : null;
                const displayValue = field.formatter
                  ? field.formatter(value)
                  : value;

                return (
                  <div key={field.key} className="flex items-center gap-2">
                    {IconComponent && (
                      <IconComponent className="h-5 w-5 text-primary" />
                    )}
                    <div>
                      <p className="text-xs text-muted-foreground">
                        {field.label}
                      </p>
                      <p className="font-medium">{displayValue}</p>
                    </div>
                  </div>
                );
              })}

              {/* Scale Controls (for content that supports it) */}
              {content.scalable && (
                <div className="flex items-center gap-2">
                  <div>
                    <p className="text-xs text-muted-foreground">Scale</p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setScaleFactor(Math.max(0.5, scaleFactor - 0.5))}
                        className="rounded-full p-1 hover:bg-background"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <p className="font-medium">{scaleFactor}x</p>
                      <button
                        onClick={() => setScaleFactor(scaleFactor + 0.5)}
                        className="rounded-full p-1 hover:bg-background"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Tags & Attributes */}
            <div className="mt-4 flex flex-wrap gap-2">
              {content.category && (
                <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                  {platformConfig.categories.find(
                    (c) => c.value === content.category
                  )?.label || content.category}
                </span>
              )}
              {content.classification && platformConfig.classification && (
                <span className="rounded-full bg-secondary px-3 py-1 text-sm font-medium">
                  {platformConfig.classification.options.find(
                    (o) => o.value === content.classification
                  )?.label || content.classification}
                </span>
              )}
              {content.attributes?.map((attr: string) => (
                <span
                  key={attr}
                  className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400"
                >
                  {platformConfig.attributes?.options.find(
                    (o) => o.value === attr
                  )?.label || attr}
                </span>
              ))}
            </div>
          </div>

          {/* Tabs */}
          {platformConfig.detailSections.length > 1 && (
            <div className="mb-6 border-b">
              <div className="flex gap-4">
                {platformConfig.detailSections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setActiveTab(section.id)}
                    className={`border-b-2 px-4 py-2 font-medium transition-colors ${
                      activeTab === section.id
                        ? "border-primary text-primary"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {section.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Section Content */}
          {sections.map((section) => {
            if (
              platformConfig.detailSections.length > 1 &&
              section.type !== activeTab
            )
              return null;

            const sectionConfig = platformConfig.detailSections.find(
              (s) => s.id === section.type
            );
            if (!sectionConfig) return null;

            return (
              <div key={section.id} className="space-y-3">
                {sectionConfig.type === "list" && (
                  <>
                    {section.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start gap-3 rounded-lg border p-3"
                      >
                        <input
                          type="checkbox"
                          className="mt-1 h-4 w-4 rounded"
                        />
                        <div className="flex-1">
                          <p className="font-medium">{item.text}</p>
                          {item.metadata?.notes && (
                            <p className="text-sm text-muted-foreground">
                              {item.metadata.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </>
                )}

                {sectionConfig.type === "steps" && (
                  <>
                    {section.items.map((item, index) => (
                      <div
                        key={item.id}
                        className="flex gap-4 rounded-lg border p-4"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="mb-1">{item.text}</p>
                          {item.metadata?.duration && (
                            <p className="text-sm text-muted-foreground">
                              ⏱️ {item.metadata.duration} min
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </>
                )}

                {sectionConfig.type === "text" && (
                  <div className="rounded-lg border p-4">
                    <p className="whitespace-pre-wrap">{section.items[0]?.text}</p>
                  </div>
                )}

                {sectionConfig.type === "grid" && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {section.items.map((item) => (
                      <div key={item.id} className="rounded-lg border p-3">
                        <p className="font-medium">{item.text}</p>
                        {item.metadata && (
                          <p className="text-sm text-muted-foreground">
                            {JSON.stringify(item.metadata)}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
