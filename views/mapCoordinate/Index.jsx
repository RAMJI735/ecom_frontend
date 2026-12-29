"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import toast from "react-hot-toast";
import { Map, Plus, RefreshCw, Search, X } from "lucide-react";
import { mapService } from "@service/map/mapService";
import AddModal from "./AddModal";
import MapTable from "./MapTable";

const LeafletMap = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[380px] rounded-xl border border-base-300 bg-base-200 animate-pulse flex items-center justify-center text-sm text-base-content/60">
      Loading map preview...
    </div>
  ),
});

export const MapCoordinate = () => {
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalLoading, setModalLoading] = useState(false);

  const [open, setOpen] = useState(false);
  const [areaToEdit, setAreaToEdit] = useState(null);
  const [areaToDelete, setAreaToDelete] = useState(null);
  const [areaToPreview, setAreaToPreview] = useState(null);

  // Pagination states
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Overview stats
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchOverviewStats = useCallback(async () => {
    try {
      const res = await mapService.read({ all: true });
      const list = Array.isArray(res) ? res : res?.data || [];
      setStats({
        total: list.length,
        active: list.filter((a) => a.isActive !== false).length,
        inactive: list.filter((a) => a.isActive === false).length,
      });
    } catch (err) {
      console.error("Failed to fetch service area stats:", err);
    }
  }, []);

  const fetchAreas = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit,
        search: debouncedSearch.trim() || undefined,
        status: statusFilter !== "all" ? statusFilter : undefined,
      };

      const res = await mapService.read(params);
      if (res?.success) {
        const list = res.data || [];
        setAreas(list);
        setTotal(res.total !== undefined ? Number(res.total) : list.length);
        setTotalPages(
          res.totalPages !== undefined ? Number(res.totalPages) : 1
        );
      } else {
        setAreas([]);
        setTotal(0);
        setTotalPages(1);
      }
    } catch (err) {
      console.error("Failed to fetch service areas:", err);
      toast.error(
        err.response?.data?.message || "Failed to load service areas"
      );
      setAreas([]);
      setTotal(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, statusFilter]);

  useEffect(() => {
    fetchOverviewStats();
  }, [fetchOverviewStats]);

  useEffect(() => {
    fetchAreas();
  }, [fetchAreas]);

  const handleSave = async (payload, id) => {
    setModalLoading(true);
    try {
      if (id) {
        await mapService.update(id, payload);
        toast.success("Service area updated successfully!");
      } else {
        await mapService.create(payload);
        toast.success("Service area created successfully!");
      }

      setOpen(false);
      setAreaToEdit(null);
      await Promise.all([fetchAreas(), fetchOverviewStats()]);
    } catch (err) {
      console.error("Save service area error:", err);
      toast.error(
        err.response?.data?.message ||
          "Failed to save service area. Check backend connection."
      );
    } finally {
      setModalLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!areaToDelete) return;
    const id = areaToDelete._id || areaToDelete.id;

    try {
      await mapService.delete(id);
      toast.success("Service area deleted successfully!");
      setAreaToDelete(null);

      if (areas.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
        await fetchOverviewStats();
      } else {
        await Promise.all([fetchAreas(), fetchOverviewStats()]);
      }
    } catch (err) {
      console.error("Delete service area error:", err);
      toast.error(
        err.response?.data?.message || "Failed to delete service area"
      );
      setAreaToDelete(null);
    }
  };

  const handleToggleStatus = async (area) => {
    const id = area._id || area.id;
    const nextActive = area.isActive === false;

    try {
      await mapService.update(id, { isActive: nextActive });
      setAreas((prev) =>
        prev.map((item) =>
          (item._id || item.id) === id ? { ...item, isActive: nextActive } : item
        )
      );
      toast.success(
        `Service area marked as ${nextActive ? "Active" : "Inactive"}`
      );
      fetchOverviewStats();
    } catch (err) {
      console.error("Toggle status error:", err);
      toast.error(
        err.response?.data?.message || "Failed to update area status"
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-base-content flex items-center gap-2">
            <Map className="w-6 h-6 text-primary" />
            <span>Service Areas & Map Coordinates</span>
          </h1>
          <p className="text-sm text-base-content/60 mt-0.5">
            Manage geographical polygon boundaries for service availability.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setAreaToEdit(null);
            setOpen(true);
          }}
          className="btn btn-primary gap-2 shadow-sm shrink-0"
        >
          <Plus size={18} />
          <span>Add Service Area</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card bg-base-100 border border-base-300 shadow-xs p-4 flex flex-row items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <Map size={22} />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-base-content">
              {stats.total}
            </div>
            <div className="text-xs text-base-content/60">Total Zones</div>
          </div>
        </div>

        <div className="card bg-base-100 border border-base-300 shadow-xs p-4 flex flex-row items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-success/10 text-success flex items-center justify-center text-xl font-bold">
            ✓
          </div>
          <div>
            <div className="text-2xl font-extrabold text-success">
              {stats.active}
            </div>
            <div className="text-xs text-base-content/60">Active Zones</div>
          </div>
        </div>

        <div className="card bg-base-100 border border-base-300 shadow-xs p-4 flex flex-row items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-base-200 text-base-content/60 flex items-center justify-center text-xl font-bold">
            ⏸
          </div>
          <div>
            <div className="text-2xl font-extrabold text-base-content/70">
              {stats.inactive}
            </div>
            <div className="text-xs text-base-content/60">Inactive Zones</div>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="card bg-base-100 border border-base-300 shadow-xs p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-base-content/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search service area name or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input input-bordered input-sm w-full pl-9 focus:input-primary"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-base-content/60 whitespace-nowrap font-medium">
              Status:
            </span>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="select select-bordered select-sm focus:select-primary"
            >
              <option value="all">All Areas</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>

            <button
              type="button"
              onClick={() => {
                fetchOverviewStats();
                fetchAreas();
              }}
              title="Refresh list"
              className="btn btn-sm btn-square btn-ghost border border-base-300"
            >
              <RefreshCw size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Map Coordinates Table */}
      <MapTable
        areas={areas}
        loading={loading}
        total={total}
        page={page}
        limit={limit}
        totalPages={totalPages}
        onPageChange={setPage}
        onLimitChange={(l) => {
          setLimit(l);
          setPage(1);
        }}
        onEdit={(area) => {
          setAreaToEdit(area);
          setOpen(true);
        }}
        onDelete={(area) => setAreaToDelete(area)}
        onToggleStatus={handleToggleStatus}
        onPreview={(area) => setAreaToPreview(area)}
        onAddNew={() => {
          setAreaToEdit(null);
          setOpen(true);
        }}
      />

      {/* Add / Edit Service Area Modal */}
      <AddModal
        Open={open}
        Setopen={(val) => {
          setOpen(val);
          if (!val) setAreaToEdit(null);
        }}
        onSave={handleSave}
        areaToEdit={areaToEdit}
        loading={modalLoading}
      />

      {/* Preview Polygon Modal */}
      {areaToPreview && (
        <div className="modal modal-open z-50">
          <div className="modal-box max-w-3xl bg-base-100 border border-base-300 p-0 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-base-200">
              <div>
                <h3 className="font-bold text-lg text-base-content">
                  {areaToPreview.name}
                </h3>
                {areaToPreview.description && (
                  <p className="text-xs text-base-content/60 mt-0.5">
                    {areaToPreview.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setAreaToPreview(null)}
                className="btn btn-sm btn-ghost btn-square"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-4">
              <LeafletMap
                key={`preview-${areaToPreview._id || areaToPreview.id}`}
                initialPolygon={areaToPreview.boundary}
                readOnly
                height="400px"
              />
            </div>
          </div>
          <div
            className="modal-backdrop bg-black/40 backdrop-blur-sm"
            onClick={() => setAreaToPreview(null)}
          ></div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {areaToDelete && (
        <div className="modal modal-open z-50">
          <div className="modal-box p-6 bg-base-100 border border-base-300 max-w-sm text-center">
            <div className="w-14 h-14 rounded-full bg-error/10 text-error flex items-center justify-center text-2xl mx-auto mb-4">
              ⚠️
            </div>
            <h3 className="font-bold text-lg text-base-content">
              Delete Service Area?
            </h3>
            <p className="text-sm text-base-content/60 mt-2">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-base-content">
                &ldquo;{areaToDelete.name}&rdquo;
              </span>
              ? This action cannot be undone.
            </p>
            <div className="modal-action justify-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setAreaToDelete(null)}
                className="btn btn-sm btn-ghost"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="btn btn-sm btn-error shadow-sm"
              >
                Yes, Delete
              </button>
            </div>
          </div>
          <div
            className="modal-backdrop bg-black/40 backdrop-blur-sm"
            onClick={() => setAreaToDelete(null)}
          ></div>
        </div>
      )}
    </div>
  );
};

export default MapCoordinate;
