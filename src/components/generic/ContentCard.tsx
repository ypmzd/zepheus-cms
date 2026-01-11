import { Star } from "lucide-react";
import * as Icons from "lucide-react";
import type { BaseContent } from "../../types/base";
import { platformConfig } from "../../platform.config";

interface ContentCardProps {
  content: BaseContent & Record<string, any>;
  onClick?: () => void;
}

export function ContentCard({ content, onClick }: ContentCardProps) {
  return (
    <div
      onClick={onClick}
      className="group cursor-pointer overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm transition-all hover:shadow-lg"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {content.image ? (
          <img
            src={content.image}
            alt={content.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-muted">
            <span className="text-4xl">{platformConfig.branding.emoji}</span>
          </div>
        )}
        {platformConfig.features.ratings && (
          <div className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-background/90 px-2 py-1 text-sm font-medium backdrop-blur-sm">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            <span>{content.rating.toFixed(1)}</span>
          </div>
        )}
      </div>

      <div className="p-4">
        {/* Title */}
        <h3 className="mb-2 line-clamp-2 text-lg font-semibold group-hover:text-primary">
          {content.title}
        </h3>

        {/* Description */}
        <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">
          {content.description}
        </p>

        {/* Creator */}
        {platformConfig.features.social && (
          <div className="mb-3 flex items-center gap-2">
            <img
              src={
                content.creatorAvatar ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${content.creatorName}`
              }
              alt={content.creatorName}
              className="h-6 w-6 rounded-full"
            />
            <span className="text-sm text-muted-foreground">
              {content.creatorName}
            </span>
          </div>
        )}

        {/* Dynamic Fields from Config */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          {platformConfig.cardFields.map((field) => {
            const value = content[field.key];
            if (!value) return null;

            const IconComponent = field.icon
              ? (Icons as any)[field.icon]
              : null;
            const displayValue = field.formatter
              ? field.formatter(value)
              : value;

            return (
              <div key={field.key} className="flex items-center gap-1">
                {IconComponent && <IconComponent className="h-4 w-4" />}
                <span>{displayValue}</span>
              </div>
            );
          })}
        </div>

        {/* Category & Tags */}
        <div className="mt-3 flex flex-wrap gap-2">
          {content.category && (
            <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
              {platformConfig.categories.find((c) => c.value === content.category)
                ?.label || content.category}
            </span>
          )}
          {content.classification && platformConfig.classification && (
            <span className="inline-flex items-center rounded-full bg-secondary px-2 py-1 text-xs font-medium">
              {platformConfig.classification.options.find(
                (o) => o.value === content.classification
              )?.label || content.classification}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
