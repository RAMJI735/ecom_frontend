"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import toast from "react-hot-toast";
import { X, Map, Save } from "lucide-react";

const LeafletMap = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[350px] rounded-xl border border-base-300 bg-base-200 animate-pulse flex items-center justify-center text-sm text-base-content/60">
      Loading map...
    </div>
  ),
});

const AddModal = ({
  Open,
  Setopen,
  onSave,
  areaToEdit = null,
  loading = false,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    isActive: true,
  });
  const [polygon, setPolygon] = useState(null);

  useEffect(() => {
    if (!Open) return;

    if (areaToEdit) {
      setFormData({
        name: areaToEdit.name || "",
        description: areaToEdit.description || "",
        isActive: areaToEdit.isActive ?? true,
      });
      setPolygon(areaToEdit.boundary || null);
    } else {
      setFormData({
        name: "",
        description: "",
        isActive: true,
      });
      setPolygon(null);
    }
  }, [Open, areaToEdit]);

  if (!Open) return null;

  const isEditing = Boolean(areaToEdit?._id || areaToEdit?.id);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedName = formData.name.trim();
    if (!trimmedName) {
      toast.error("Please enter a service area name");
      return;
    }

    if (!polygon) {
      toast.error("Please draw a polygon boundary on the map!");
      return;
    }

    const payload = {
      name: trimmedName,
      description: formData.description.trim(),
      isActive: formData.isActive,
      boundary: polygon,
    };

    if (onSave) {
      await onSave(payload, areaToEdit?._id || areaToEdit?.id);
    }
  };

  const vertexCount = polygon?.coordinates?.[0]?.length
    ? Math.max(0, polygon.coordinates[0].length - 1)
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-base-100 border border-base-300 shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-base-200 bg-base-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-primary/10 p-2 text-primary">
              <Map size={22} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-base-content">
                {isEditing ? "Edit Service Area" : "Add Service Area"}
              </h2>
              <p className="text-sm text-base-content/60">
                {isEditing
                  ? "Update coverage boundary and area details"
                  : "Create new service coverage area"}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => Setopen(false)}
            className="btn btn-ghost btn-sm btn-square"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-base-content">
                Area Name *
              </label>
              <input
                type="text"
                required
                placeholder="Enter service area name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="input input-bordered w-full focus:input-primary"
              />
            </div>

            <div className="form-control">
              <label className="label cursor-pointer justify-start gap-3 border border-base-300 rounded-lg px-3 py-2.5">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) =>
                    setFormData({ ...formData, isActive: e.target.checked })
                  }
                  className="toggle toggle-success toggle-sm"
                />
                <span className="label-text font-medium">
                  {formData.isActive ? "Active Area" : "Inactive"}
                </span>
              </label>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-base-content">
              Description
            </label>
            <textarea
              rows={2}
              placeholder="Enter description..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="textarea textarea-bordered w-full focus:textarea-primary"
            />
          </div>

          {/* Polygon Map */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <label className="text-sm font-semibold text-base-content">
                Select Service Boundary *
              </label>
              <span className="text-xs text-primary font-medium">
                {isEditing
                  ? "Use edit/draw tools on map to update polygon"
                  : "Draw polygon on map"}
              </span>
            </div>

            <LeafletMap
              key={areaToEdit?._id || areaToEdit?.id || "new-area"}
              initialPolygon={areaToEdit?.boundary || null}
              onPolygonChange={setPolygon}
            />

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-base-content/60">
                Use the polygon tool on the top-right of the map to draw or edit
                your service coverage area.
              </p>

              {polygon ? (
                <p className="text-xs font-semibold text-success">
                  ✓ Polygon selected ({vertexCount} vertices)
                </p>
              ) : (
                <p className="text-xs font-medium text-warning">
                  No boundary drawn yet
                </p>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 border-t border-base-200 pt-4">
            <button
              type="button"
              disabled={loading}
              onClick={() => Setopen(false)}
              className="btn btn-ghost"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary gap-2"
            >
              {loading ? (
                <span className="loading loading-spinner loading-sm"></span>
              ) : (
                <Save size={16} />
              )}
              {loading ? "Saving..." : isEditing ? "Update Area" : "Save Area"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddModal;
