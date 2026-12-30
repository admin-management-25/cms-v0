import React from "react";
import { useState } from "react";
import {
  Edit3,
  Trash2,
  ChevronDown,
  ChevronUp,
  Zap,
  Wifi,
  MapPin,
} from "lucide-react";

export function DataTable({ columns, data, onEdit, onDelete, onRowClick }) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

  // Handle sorting
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  // Sort data
  const sortedData = sortConfig.key
    ? [...data].sort((a, b) => {
        const aValue =
          columns.find((col) => col.key === sortConfig.key)?.render?.(a) ||
          a[sortConfig.key];
        const bValue =
          columns.find((col) => col.key === sortConfig.key)?.render?.(b) ||
          b[sortConfig.key];

        if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      })
    : data;

  // Get random icon for empty state
  const getRandomIcon = () => {
    const icons = [Zap, Wifi, MapPin];
    return icons[Math.floor(Math.random() * icons.length)];
  };

  return (
    <div className="app-card overflow-hidden rounded-2xl p-0">
      {/* Table */}
      <div className="app-table-wrap">
        <table className="app-table">
          <thead className="app-table-head">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`cursor-pointer px-5 py-5 text-left text-sm font-bold uppercase tracking-wider transition-colors duration-200 sm:text-base ${
                    col.className || ""
                  }`}
                  onClick={() => col.sortable !== false && handleSort(col.key)}
                >
                  <div className="flex items-center gap-2">
                    {col.icon && (
                      <col.icon size={17} className="text-app-accent" />
                    )}

                    {col.header}

                    {col.sortable !== false && (
                      <div className="ml-1 flex flex-col">
                        <ChevronUp
                          size={13}
                          className={`transition-colors ${
                            sortConfig.key === col.key &&
                            sortConfig.direction === "asc"
                              ? "text-app-accent"
                              : "text-app-muted"
                          }`}
                        />

                        <ChevronDown
                          size={13}
                          className={`-mt-1 transition-colors ${
                            sortConfig.key === col.key &&
                            sortConfig.direction === "desc"
                              ? "text-app-accent"
                              : "text-app-muted"
                          }`}
                        />
                      </div>
                    )}
                  </div>
                </th>
              ))}

              {(onEdit || onDelete) && (
                <th className="px-5 py-5 text-left text-sm font-bold uppercase tracking-wider sm:text-base">
                  <div className="flex items-center gap-2">
                    <Zap size={17} className="text-app-accent" />
                    Actions
                  </div>
                </th>
              )}
            </tr>
          </thead>

          <tbody>
            {sortedData.length > 0 ? (
              sortedData.map((item, index) => (
                <tr
                  key={item._id || index}
                  onClick={() => onRowClick?.(item)}
                  className={`app-table-row ${
                    onRowClick ? "cursor-pointer" : ""
                  }`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`app-table-cell ${col.className || ""}`}
                    >
                      <div className="flex items-center gap-3">
                        {col.icon && (
                          <div className="app-icon-chip rounded-lg p-2">
                            <col.icon size={16} />
                          </div>
                        )}

                        <span className="font-semibold leading-relaxed">
                          {col.render ? col.render(item) : item[col.key]}
                        </span>
                      </div>
                    </td>
                  ))}

                  {(onEdit || onDelete) && (
                    <td className="app-table-cell">
                      <div className="flex items-center gap-3">
                        {onEdit && (
                          <button
                            type="button"
                            className="app-button-secondary rounded-lg p-3 transition-colors"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEdit(item);
                            }}
                            title="Edit"
                            aria-label="Edit"
                          >
                            <Edit3 size={17} />
                          </button>
                        )}

                        {onDelete && (
                          <button
                            type="button"
                            className="app-danger-button rounded-lg p-3 transition-colors"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDelete(item._id);
                            }}
                            title="Delete"
                            aria-label="Delete"
                          >
                            <Trash2 size={17} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length + (onEdit || onDelete ? 1 : 0)}
                  className="app-table-empty"
                >
                  <div className="flex flex-col items-center justify-center py-8">
                    <div className="app-icon-chip mb-6 flex h-20 w-20 items-center justify-center rounded-2xl">
                      {React.createElement(getRandomIcon(), {
                        size: 34,
                      })}
                    </div>

                    <p className="mb-2 text-xl font-bold text-app-primary">
                      No data available
                    </p>

                    <p className="max-w-md text-base text-app-secondary">
                      Your network data will appear here once you start adding
                      locations and services.
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
