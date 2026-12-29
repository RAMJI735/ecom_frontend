"use client";

import Pagination from "@/components/Pagination";
import { MapPin, Eye, Pencil, Trash2 } from "lucide-react";

function getBoundarySummary(boundary) {
  const ring = boundary?.coordinates?.[0];
  if (!Array.isArray(ring) || ring.length === 0) {
    return { vertices: 0, center: "—" };
  }

  // Exclude closing duplicate vertex if first === last
  const first = ring[0];
  const last = ring[ring.length - 1];
  const isClosed =
    ring.length > 1 && first[0] === last[0] && first[1] === last[1];
  const uniquePoints = isClosed ? ring.slice(0, -1) : ring;

  const avg = uniquePoints.reduce(
    (acc, [lng, lat]) => {
      acc.lat += Number(lat) || 0;
      acc.lng += Number(lng) || 0;
      return acc;
    },
    { lat: 0, lng: 0 }
  );

  const count = uniquePoints.length || 1;
  return {
    vertices: uniquePoints.length,
    center: `${(avg.lat / count).toFixed(4)}, ${(avg.lng / count).toFixed(4)}`,
  };
}

export default function MapTable({
  areas = [],
  loading = false,
  total = 0,
  page = 1,
  limit = 10,
  totalPages = 1,
  onPageChange,
  onLimitChange,
  onEdit,
  onDelete,
  onToggleStatus,
  onPreview,
  onAddNew,
}) {
  if (loading) {
    return (
      <div className="card bg-base-100 border border-base-300 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table table-zebra w-full">
            <thead>
              <tr className="bg-base-200/50">
                <th>Area Name</th>
                <th>Description</th>
                <th>Boundary</th>
                <th className="w-32">Status</th>
                <th className="w-36">Created</th>
                <th className="w-36 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4, 5].map((idx) => (
                <tr key={idx} className="animate-pulse">
                  <td>
                    <div className="h-4 bg-base-300 rounded w-36 mb-2"></div>
                    <div className="h-3 bg-base-300/60 rounded w-20"></div>
                  </td>
                  <td>
                    <div className="h-3 bg-base-300 rounded w-48"></div>
                  </td>
                  <td>
                    <div className="h-4 bg-base-300 rounded w-32 mb-1"></div>
                    <div className="h-3 bg-base-300/60 rounded w-24"></div>
                  </td>
                  <td>
                    <div className="h-6 bg-base-300 rounded-full w-20"></div>
                  </td>
                  <td>
                    <div className="h-3 bg-base-300 rounded w-24"></div>
                  </td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <div className="w-8 h-8 bg-base-300 rounded-lg"></div>
                      <div className="w-8 h-8 bg-base-300 rounded-lg"></div>
                      <div className="w-8 h-8 bg-base-300 rounded-lg"></div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (total === 0 && areas.length === 0) {
    return (
      <div className="card bg-base-100 border border-base-300 shadow-sm p-12 text-center">
        <div className="max-w-md mx-auto flex flex-col items-center">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
            <MapPin size={30} />
          </div>
          <h3 className="text-lg font-bold text-base-content">
            No Service Areas Found
          </h3>
          <p className="text-sm text-base-content/60 mt-1 mb-6">
            Define polygon service zones on the map to control where orders and
            technician services are available.
          </p>
          <button onClick={onAddNew} className="btn btn-primary btn-sm gap-2">
            <span>+</span> Add Service Area
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card bg-base-100 border border-base-300 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="table table-zebra w-full">
          <thead>
            <tr className="bg-base-200/50 text-base-content/80 text-xs uppercase tracking-wider font-semibold">
              <th>Area Details</th>
              <th>Description</th>
              <th>Polygon Coordinates</th>
              <th className="w-32">Status</th>
              <th className="w-36">Created</th>
              <th className="w-36 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-base-200">
            {areas.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="text-center py-12 text-base-content/60"
                >
                  <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                    <MapPin size={24} className="mb-2 opacity-60" />
                    <span className="font-semibold text-sm text-base-content">
                      No Service Areas On This Page
                    </span>
                    <span className="text-xs text-base-content/60 mt-0.5">
                      Try navigating to previous pages or resetting filters.
                    </span>
                  </div>
                </td>
              </tr>
            ) : (
              areas.map((area) => {
                const id = area._id || area.id;
                const isActive = area.isActive !== false;
                const summary = getBoundarySummary(area.boundary);
                const createdDate = area.createdAt
                  ? new Date(area.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  : "Recent";

                return (
                  <tr key={id} className="hover:bg-base-200/30 transition">
                    {/* Name */}
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                          <MapPin size={18} />
                        </div>
                        <div className="min-w-0">
                          <div
                            onClick={() => onEdit?.(area)}
                            className="font-semibold text-base-content hover:text-primary transition cursor-pointer truncate"
                          >
                            {area.name || "Untitled Area"}
                          </div>
                          <div className="text-[11px] font-mono text-base-content/50 truncate">
                            {id}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Description */}
                    <td>
                      <p className="text-sm text-base-content/75 max-w-xs truncate">
                        {area.description || "—"}
                      </p>
                    </td>

                    {/* Boundary */}
                    <td>
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="badge badge-ghost badge-xs font-medium">
                            {area.boundary?.type || "Polygon"}
                          </span>
                          <span className="text-xs font-medium text-base-content">
                            {summary.vertices} pts
                          </span>
                        </div>
                        <div className="text-[11px] font-mono text-base-content/60">
                          Center: {summary.center}
                        </div>
                      </div>
                    </td>

                    {/* Status */}
                    <td>
                      <button
                        type="button"
                        onClick={() => onToggleStatus?.(area)}
                        title="Click to toggle status"
                        className={`badge badge-sm gap-1.5 cursor-pointer font-medium py-2.5 px-3 ${
                          isActive
                            ? "badge-success/15 text-success border border-success/30"
                            : "badge-ghost text-base-content/60 border border-base-300"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isActive ? "bg-success" : "bg-base-content/40"
                          }`}
                        ></span>
                        {isActive ? "Active" : "Inactive"}
                      </button>
                    </td>

                    {/* Created */}
                    <td className="text-xs text-base-content/70 whitespace-nowrap">
                      {createdDate}
                    </td>

                    {/* Actions */}
                    <td>
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onPreview?.(area)}
                          title="Preview polygon on map"
                          className="btn btn-ghost btn-xs btn-square text-info hover:bg-info/10"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit?.(area)}
                          title="Edit service area"
                          className="btn btn-ghost btn-xs btn-square text-primary hover:bg-primary/10"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete?.(area)}
                          title="Delete service area"
                          className="btn btn-ghost btn-xs btn-square text-error hover:bg-error/10"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={page}
        total={total}
        limit={limit}
        totalPages={totalPages}
        onPageChange={onPageChange}
        onLimitChange={onLimitChange}
        itemLabel="service areas"
      />
    </div>
  );
}
