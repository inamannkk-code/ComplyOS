'use client';

import React, { useState } from 'react';
import { WidgetDefinition, WIDGETS_REGISTRY } from './widget-registry';

interface LayoutItem {
  id: string;
  w: number;
  h: number;
}

interface DashboardGridProps {
  userRole: string;
  initialLayout: LayoutItem[] | null;
  onSaveLayout: (layout: LayoutItem[]) => void;
  renderWidget: (id: string) => React.ReactNode;
}

export function DashboardGrid({
  userRole,
  initialLayout,
  onSaveLayout,
  renderWidget,
}: DashboardGridProps) {
  const isAllowed = (widget: WidgetDefinition) => {
    if (widget.allowedRoles.includes('*')) return true;
    return widget.allowedRoles.includes(userRole);
  };

  const allowedWidgetIds = Object.values(WIDGETS_REGISTRY)
    .filter(isAllowed)
    .map((w) => w.id);

  const getDefaultLayout = (): LayoutItem[] => {
    return Object.values(WIDGETS_REGISTRY)
      .filter(isAllowed)
      .map((w) => ({
        id: w.id,
        w: w.defaultW,
        h: w.defaultH,
      }));
  };

  const [layout, setLayout] = useState<LayoutItem[]>(() => {
    if (initialLayout && initialLayout.length > 0) {
      return initialLayout.filter((item) => allowedWidgetIds.includes(item.id));
    }
    return getDefaultLayout();
  });

  const [isEditing, setIsEditing] = useState(false);

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const nextLayout = [...layout];
    const temp = nextLayout[index];
    nextLayout[index] = nextLayout[index - 1];
    nextLayout[index - 1] = temp;
    setLayout(nextLayout);
  };

  const handleMoveDown = (index: number) => {
    if (index === layout.length - 1) return;
    const nextLayout = [...layout];
    const temp = nextLayout[index];
    nextLayout[index] = nextLayout[index + 1];
    nextLayout[index + 1] = temp;
    setLayout(nextLayout);
  };

  const handleSave = () => {
    onSaveLayout(layout);
    setIsEditing(false);
  };

  const handleReset = () => {
    const defaults = getDefaultLayout();
    setLayout(defaults);
    onSaveLayout(defaults);
    setIsEditing(false);
  };

  const getColSpanClass = (w: number) => {
    if (w >= 12) return 'col-span-12';
    if (w >= 8) return 'col-span-12 md:col-span-8';
    if (w >= 6) return 'col-span-12 md:col-span-6';
    if (w >= 4) return 'col-span-12 md:col-span-4';
    return 'col-span-12 md:col-span-3';
  };

  const getRowSpanClass = (h: number) => {
    if (h >= 4) return 'row-span-4';
    if (h >= 3) return 'row-span-3';
    if (h >= 2) return 'row-span-2';
    return 'row-span-1';
  };

  return (
    <div className="space-y-md">
      <div className="flex justify-between items-center bg-white p-sm rounded-md border border-border">
        <div className="text-sm font-medium text-slate-600">
          Dashboard Role View: <span className="text-primary font-semibold">{userRole}</span>
        </div>
        <div className="flex gap-sm">
          {isEditing ? (
            <>
              <button
                onClick={handleSave}
                className="px-sm py-xs bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-sm"
              >
                Save Layout
              </button>
              <button
                onClick={handleReset}
                className="px-sm py-xs bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-sm"
              >
                Reset Default
              </button>
              <button
                onClick={() => setIsEditing(false)}
                className="px-sm py-xs bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-sm"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="px-sm py-xs bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-sm border border-border"
            >
              Reorder Widgets
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-md auto-rows-[minmax(120px,_auto)]">
        {layout.map((item, index) => {
          const colClass = getColSpanClass(item.w);
          const rowClass = getRowSpanClass(item.h);
          const definition = WIDGETS_REGISTRY[item.id];
          if (!definition) return null;

          return (
            <div
              key={item.id}
              className={`${colClass} ${rowClass} relative bg-white border border-border rounded-md shadow-sm flex flex-col`}
            >
              {isEditing && (
                <div className="absolute top-sm right-sm z-20 flex gap-xs bg-white/90 backdrop-blur-xs p-xs rounded-sm border border-border shadow-xs">
                  <button
                    onClick={() => handleMoveUp(index)}
                    disabled={index === 0}
                    className="p-xs text-slate-500 hover:text-primary disabled:opacity-30 disabled:hover:text-slate-500"
                    title="Move Up"
                  >
                    ↑
                  </button>
                  <button
                    onClick={() => handleMoveDown(index)}
                    disabled={index === layout.length - 1}
                    className="p-xs text-slate-500 hover:text-primary disabled:opacity-30 disabled:hover:text-slate-500"
                    title="Move Down"
                  >
                    ↓
                  </button>
                </div>
              )}
              <div className="flex-grow flex flex-col p-md">{renderWidget(item.id)}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
