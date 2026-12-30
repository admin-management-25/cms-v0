
"use client";

import { useState, useEffect } from "react";
import axios from "../components/axios";
import { DataTable } from "../components/DataTable";
import CableNetLoader from "../components/Loader";

const AreaNames = () => {
  const [areaNames, setAreaNames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingAreaName, setEditingAreaName] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    coordinates: {
      latitude: "",
      longitude: "",
    },
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [itemsPerPage] = useState(10);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await axios.get("/api/area-names");
      setAreaNames(response.data);
    } catch (error) {
      setError("Failed to fetch area names");
      console.error("Error fetching area names:", error);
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
      const areaNameData = {
        name: formData.name,
        latitude: lat,
        longitude: lng,
      };

      let response;

      if (editingAreaName) {
        response = await axios.put(
          `/api/area-names/${editingAreaName._id}`,
          areaNameData
        );
      } else {
        response = await axios.post(
          "/api/area-names",
          areaNameData
        );
      }

      setSuccess(
        editingAreaName
          ? "Area name updated successfully"
          : "Area name created successfully"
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

  const handleEdit = (areaName) => {
    setEditingAreaName(areaName);

    setFormData({
      name: areaName.name || "",
      coordinates: {
        latitude: areaName.coordinates.latitude.toString(),
        longitude: areaName.coordinates.longitude.toString(),
      },
    });

    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (
      window.confirm("Are you sure you want to delete this area name?")
    ) {
      try {
        await axios.delete(`/api/area-names/${id}`);

        setSuccess("Area name deleted successfully");
        fetchData();
      } catch (error) {
        console.error("Error while deleting area name:", error);
        setError("Failed to delete area name");
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      coordinates: {
        latitude: "",
        longitude: "",
      },
    });

    setEditingAreaName(null);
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

  // Pagination & Search Logic
  const filteredAreaNames = areaNames.filter((areaName) => {
    const name = areaName.name || "";
    const searchLower = searchTerm.toLowerCase();

    return name.toLowerCase().includes(searchLower);
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const currentAreaNames = filteredAreaNames.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const totalPages = Math.ceil(
    filteredAreaNames.length / itemsPerPage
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
            📍 Area Name Management
          </h2>

          <div className="flex w-full items-center gap-4 sm:w-auto">

            {/* Search */}
            <div className="relative flex-1 sm:w-64 sm:flex-initial">
              <input
                type="text"
                placeholder="Search area names..."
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
              {showForm ? "Cancel" : "+ Add Area"}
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

        {/* Area Name Form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="app-panel mb-8 space-y-6 p-6"
          >

            {/* Area Name */}
            <div>
              <label className="app-label mb-2 block text-sm font-medium">
                Area Name *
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
                placeholder="Enter area name (e.g., Downtown, City Center)"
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

            {/* Form Actions */}
            <div className="flex flex-wrap gap-4">
              <button
                type="submit"
                className="app-button-primary rounded-lg px-6 py-2 shadow-sm transition-colors"
              >
                {editingAreaName
                  ? "Update Area Name"
                  : "Create Area Name"}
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

        {/* Area Names Table */}
        <DataTable
          data={currentAreaNames}
          onEdit={handleEdit}
          onDelete={handleDelete}
          columns={[
            {
              key: "name",
              header: "Area Name",
              render: (a) => (
                <div className="flex items-center gap-2">
                  <span className="text-xl">📍</span>
                  <span className="font-medium">{a.name}</span>
                </div>
              ),
            },
            {
              key: "coordinates",
              header: "Coordinates",
              render: (a) => (
                <div className="text-xs text-app-secondary">
                  <div>
                    Lat: {a.coordinates.latitude.toFixed(6)}
                  </div>
                  <div>
                    Lng: {a.coordinates.longitude.toFixed(6)}
                  </div>
                </div>
              ),
            },
            {
              key: "createdAt",
              header: "Created At",
              className: "hidden lg:table-cell",
              render: (a) =>
                new Date(a.createdAt).toLocaleDateString(),
            },
            {
              key: "updatedAt",
              header: "Last Updated",
              className: "hidden xl:table-cell",
              render: (a) =>
                new Date(a.updatedAt).toLocaleDateString(),
            },
          ]}
        />

        {/* Empty Search Result */}
        {currentAreaNames.length === 0 && (
          <div className="py-8 text-center text-app-secondary">
            No area names match your search or exist.
          </div>
        )}

        {/* Pagination */}
        {renderPagination()}
      </div>
    </div>
  );
};

export default AreaNames;
