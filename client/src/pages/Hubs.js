
"use client";

import { useState, useEffect } from "react";
import axios from "../components/axios";
import { DataTable } from "../components/DataTable";
import useUserStore from "../store/adminStore";
import CableNetLoader from "../components/Loader";

const Hubs = () => {
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingHub, setEditingHub] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    image: "",
    image2: "",
    notes: "",
    coordinates: {
      latitude: "",
      longitude: "",
    },
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile2, setImageFile2] = useState(null);
  const [imagePreview2, setImagePreview2] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [itemsPerPage] = useState(10);
  const { user } = useUserStore();

  // Cloudinary Upload Function
  const uploadToCloudinary = async (file) => {
    const formData = new FormData();

    formData.append("file", file);
    formData.append("upload_preset", "react_upload_preset");
    formData.append("cloud_name", "dgixdcqvh");

    const res = await fetch(
      "https://api.cloudinary.com/v1_1/dgixdcqvh/image/upload",
      {
        method: "POST",
        body: formData,
      }
    );

    const data = await res.json();

    if (data.secure_url) return data.secure_url;

    throw new Error(data.error?.message || "Upload failed");
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await axios.get("/api/hubs");
      setHubs(response.data);
    } catch (error) {
      setError("Failed to fetch hubs");
      console.error("Error fetching hubs:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const lat = parseFloat(formData.coordinates.latitude);
    const lng = parseFloat(formData.coordinates.longitude);

    if (
      isNaN(lat) ||
      isNaN(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      setError(
        "Please enter valid coordinates (Latitude: -90 to 90, Longitude: -180 to 180)"
      );
      return;
    }

    try {
      let image1Url = formData.image;
      let image2Url = formData.image2;

      // Upload new images if selected
      if (imageFile) {
        image1Url = await uploadToCloudinary(imageFile);
      }

      if (imageFile2) {
        image2Url = await uploadToCloudinary(imageFile2);
      }

      const hubData = {
        name: formData.name,
        notes: formData.notes,
        latitude: lat,
        longitude: lng,
        ...(image1Url !== undefined && { image: image1Url }),
        ...(image2Url !== undefined && { image2: image2Url }),
      };

      let response;

      if (editingHub) {
        response = await axios.put(
          `/api/hubs/${editingHub._id}`,
          hubData
        );
      } else {
        response = await axios.post("/api/hubs", hubData);
      }

      setSuccess(
        editingHub
          ? "Hub updated successfully"
          : "Hub created successfully"
      );

      fetchData();
      resetForm();
    } catch (err) {
      console.error("Submission error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Operation failed"
      );
    }
  };

  const handleEdit = (hub) => {
    setEditingHub(hub);

    setFormData({
      name: hub.name || "",
      image: hub.image || "",
      image2: hub.image2 || "",
      notes: hub.notes || "",
      coordinates: {
        latitude: hub.coordinates.latitude.toString(),
        longitude: hub.coordinates.longitude.toString(),
      },
    });

    setImageFile(null);
    setImageFile2(null);
    setImagePreview(null);
    setImagePreview2(null);

    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this hub?")) {
      try {
        await axios.delete(`/api/hubs/${id}/${user.id}`);

        setSuccess("Hub deleted successfully");
        fetchData();
      } catch (error) {
        console.error("Error while deleting hub:", error);
        setError("Failed to delete hub");
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      image: "",
      image2: "",
      notes: "",
      coordinates: {
        latitude: "",
        longitude: "",
      },
    });

    setImageFile(null);
    setImageFile2(null);
    setImagePreview(null);
    setImagePreview2(null);

    setEditingHub(null);
    setShowForm(false);
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData({
            ...formData,
            coordinates: {
              latitude: position.coords.latitude.toString(),
              longitude: position.coords.longitude.toString(),
            },
          });

          setSuccess("Current location detected!");
        },
        () => {
          setError(
            "Unable to get current location. Please enter coordinates manually."
          );
        }
      );
    } else {
      setError("Geolocation is not supported by this browser.");
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("Image size must be less than 5MB");
        return;
      }

      if (!file.type.startsWith("image/")) {
        setError("Only image files are allowed");
        return;
      }

      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setError("");
    }
  };

  const handleImageChange2 = (e) => {
    const file = e.target.files[0];

    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("Image size must be less than 5MB");
        return;
      }

      if (!file.type.startsWith("image/")) {
        setError("Only image files are allowed");
        return;
      }

      setImageFile2(file);
      setImagePreview2(URL.createObjectURL(file));
      setError("");
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const removeImage2 = () => {
    setImageFile2(null);
    setImagePreview2(null);
  };

  // Pagination & Search Logic
  const filteredHubs = hubs.filter((hub) => {
    const name = hub.name || "";
    const notes = hub.notes || "";
    const searchLower = searchTerm.toLowerCase();

    return (
      name.toLowerCase().includes(searchLower) ||
      notes.toLowerCase().includes(searchLower)
    );
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const currentHubs = filteredHubs.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const totalPages = Math.ceil(
    filteredHubs.length / itemsPerPage
  );

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    return (
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="app-button-secondary rounded-lg px-4 py-2 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        >
          Previous
        </button>

        {[...Array(totalPages)].map((_, i) => (
          <button
            key={i + 1}
            onClick={() => handlePageChange(i + 1)}
            className={`rounded-lg px-4 py-2 font-medium transition-colors ${
              i + 1 === currentPage
                ? "app-button-primary"
                : "app-button-secondary"
            }`}
          >
            {i + 1}
          </button>
        ))}

        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="app-button-secondary rounded-lg px-4 py-2 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next
        </button>
      </div>
    );
  };

  if (loading) {
    return <CableNetLoader />;
  }

  return (
    <div className="app-page min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="app-card p-6 lg:p-8">

        {/* Page Header */}
        <div className="mb-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <h2 className="text-3xl font-bold tracking-wide text-app-primary">
            🏢 Hub Management
          </h2>

          <div className="flex w-full items-center gap-4 sm:w-auto">

            {/* Search */}
            <div className="relative flex-1 sm:w-64 sm:flex-initial">
              <input
                type="text"
                placeholder="Search hubs..."
                className="app-input pl-10"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />

              <svg
                className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-app-muted"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                  clipRule="evenodd"
                />
              </svg>
            </div>

            <button
              onClick={() => setShowForm(!showForm)}
              className="app-button-primary whitespace-nowrap"
            >
              {showForm ? "Cancel" : "+ Add Hub"}
            </button>
          </div>
        </div>

        {/* Notifications */}
        {error && (
          <div className="app-alert-error mb-4 rounded-lg p-4">
            {error}
          </div>
        )}

        {success && (
          <div className="app-alert-success mb-4 rounded-lg p-4">
            {success}
          </div>
        )}

        {/* Hub Form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="app-panel mb-8 space-y-6 p-6"
          >

            {/* Hub Name */}
            <div>
              <label className="app-label mb-2 block text-sm font-medium">
                Hub Name *
              </label>

              <input
                type="text"
                className="app-input"
                value={formData.name}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    name: e.target.value,
                  })
                }
                placeholder="Enter hub name (e.g., Central Hub - Downtown)"
                required
              />
            </div>

            {/* Coordinates */}
            <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-3">
              <div>
                <label className="app-label mb-2 block text-sm font-medium">
                  Latitude *
                </label>

                <input
                  type="number"
                  step="any"
                  className="app-input"
                  value={formData.coordinates.latitude}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      coordinates: {
                        ...formData.coordinates,
                        latitude: e.target.value,
                      },
                    })
                  }
                  placeholder="10.981010"
                  required
                />
              </div>

              <div>
                <label className="app-label mb-2 block text-sm font-medium">
                  Longitude *
                </label>

                <input
                  type="number"
                  step="any"
                  className="app-input"
                  value={formData.coordinates.longitude}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      coordinates: {
                        ...formData.coordinates,
                        longitude: e.target.value,
                      },
                    })
                  }
                  placeholder="76.9668453"
                  required
                />
              </div>

              <button
                type="button"
                className="app-button-secondary w-full rounded-lg px-4 py-3 text-sm transition-colors"
                onClick={getCurrentLocation}
              >
                📍 Get Current Location
              </button>
            </div>

            {/* Image 1 */}
            <div>
              <label className="app-label mb-2 block text-sm font-medium">
                Upload Image (Optional, max 5MB)
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="app-input"
              />

              {(imagePreview || formData.image) && (
                <div className="mt-3 flex items-center gap-4">
                  <img
                    src={imagePreview || formData.image}
                    alt="Preview"
                    className="app-image-preview h-20 w-20 rounded-lg object-cover"
                  />

                  <button
                    type="button"
                    onClick={removeImage}
                    className="app-danger-button rounded-lg px-3 py-2 transition-colors"
                  >
                    Remove Image
                  </button>
                </div>
              )}
            </div>

            {/* Image 2 */}
            <div>
              <label className="app-label mb-2 block text-sm font-medium">
                Upload Second Image (Optional, max 5MB)
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange2}
                className="app-input"
              />

              {(imagePreview2 || formData.image2) && (
                <div className="mt-3 flex items-center gap-4">
                  <img
                    src={imagePreview2 || formData.image2}
                    alt="Preview 2"
                    className="app-image-preview h-20 w-20 rounded-lg object-cover"
                  />

                  <button
                    type="button"
                    onClick={removeImage2}
                    className="app-danger-button rounded-lg px-3 py-2 transition-colors"
                  >
                    Remove Image
                  </button>
                </div>
              )}
            </div>

            {/* Notes */}
            <div>
              <label className="app-label mb-2 block text-sm font-medium">
                Notes (Optional)
              </label>

              <textarea
                className="app-input resize-y"
                value={formData.notes}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    notes: e.target.value,
                  })
                }
                placeholder="Additional notes about this hub..."
                rows="3"
              />
            </div>

            {/* Form Actions */}
            <div className="flex flex-wrap gap-4">
              <button
                type="submit"
                className="app-button-primary rounded-lg px-6 py-2 shadow-sm transition-colors"
              >
                {editingHub ? "Update Hub" : "Create Hub"}
              </button>

              <button
                type="button"
                className="app-button-secondary rounded-lg px-6 py-2 shadow-sm transition-colors"
                onClick={resetForm}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Hubs Table */}
        <DataTable
          data={currentHubs}
          onEdit={handleEdit}
          onDelete={handleDelete}
          columns={[
            {
              key: "name",
              header: "Hub Name",
              render: (h) => (
                <div className="flex items-center gap-2">
                  <span className="text-xl">🏢</span>
                  <span className="font-medium">{h.name}</span>
                </div>
              ),
            },
            {
              key: "coordinates",
              header: "Coordinates",
              render: (h) => (
                <div className="text-xs text-app-secondary">
                  <div>
                    Lat: {h.coordinates.latitude.toFixed(6)}
                  </div>
                  <div>
                    Lng: {h.coordinates.longitude.toFixed(6)}
                  </div>
                </div>
              ),
            },
            {
              key: "notes",
              header: "Notes",
              className: "hidden max-w-[200px] truncate md:table-cell",
              render: (h) => h.notes || "No notes",
            },
            {
              key: "createdAt",
              header: "Created At",
              className: "hidden lg:table-cell",
              render: (h) =>
                new Date(h.createdAt).toLocaleDateString(),
            },
            {
              key: "image",
              header: "Images",
              className: "hidden md:table-cell",
              render: (h) => (
                <div className="flex gap-2">
                  {h.image && (
                    <img
                      src={h.image}
                      alt="Hub image 1"
                      className="app-image-preview h-8 w-8 rounded object-cover"
                    />
                  )}

                  {h.image2 && (
                    <img
                      src={h.image2}
                      alt="Hub image 2"
                      className="app-image-preview h-8 w-8 rounded object-cover"
                    />
                  )}

                  {!h.image && !h.image2 && (
                    <span className="text-app-muted">-</span>
                  )}
                </div>
              ),
            },
          ]}
        />

        {/* Empty Search Result */}
        {currentHubs.length === 0 && (
          <div className="py-8 text-center text-app-secondary">
            No hubs match your search or exist.
          </div>
        )}

        {/* Pagination */}
        {renderPagination()}
      </div>
    </div>
  );
};

export default Hubs;
