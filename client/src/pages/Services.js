
"use client";

import { useState, useEffect } from "react";
import axios from "../components/axios";
import { DataTable } from "../components/DataTable";
import CableNetLoader from "../components/Loader";

const Services = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    image: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await axios.get("/api/services");
      setServices(response.data);
    } catch (error) {
      setError("Failed to fetch services");
      console.error("Error fetching services:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      if (editingService) {
        await axios.put(`/api/services/${editingService._id}`, formData);
        setSuccess("Service updated successfully");
      } else {
        await axios.post("/api/services", formData);
        setSuccess("Service created successfully");
      }

      fetchServices();
      resetForm();
    } catch (error) {
      setError(error.response?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (service) => {
    setEditingService(service);
    setFormData({
      name: service.name,
      image: service.image || "",
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this service?")) {
      try {
        await axios.delete(`/api/services/${id}`);
        setSuccess("Service deleted successfully");
        fetchServices();
      } catch (error) {
        setError("Failed to delete service");
      }
    }
  };

  const resetForm = () => {
    setFormData({ name: "", image: "" });
    setEditingService(null);
    setShowForm(false);
  };

  if (loading) {
    return <CableNetLoader />;
  }

  return (
    <div className="app-page min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="app-card rounded-2xl p-6 shadow-lg lg:p-8">

        {/* Header */}
        <div className="mb-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <h2 className="text-2xl font-bold tracking-wide text-app-primary sm:text-3xl">
            Service Management
          </h2>

          <button
            className="app-button-primary"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "Cancel" : "Add New Service"}
          </button>
        </div>

        {/* Notifications */}
        {error && (
          <div className="app-alert-error mb-4 rounded-lg px-4 py-3">
            {error}
          </div>
        )}

        {success && (
          <div className="app-alert-success mb-4 rounded-lg px-4 py-3">
            {success}
          </div>
        )}

        {/* Service Form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="app-panel mb-6 space-y-5 rounded-xl p-5 sm:p-6"
          >
            <div className="form-group">
              <label className="app-label mb-2 block">
                Service Name
              </label>

              <input
                type="text"
                className="app-input w-full"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="e.g., Cable TV, WiFi Services"
                required
              />
            </div>

            <div className="form-group">
              <label className="app-label mb-2 block">
                Image URL (Optional)
              </label>

              <input
                type="url"
                className="app-input w-full"
                value={formData.image}
                onChange={(e) =>
                  setFormData({ ...formData, image: e.target.value })
                }
                placeholder="https://example.com/image.jpg"
              />
            </div>

            {/* Form Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                className="app-button-primary"
              >
                {editingService ? "Update Service" : "Create Service"}
              </button>

              <button
                type="button"
                className="app-button-secondary"
                onClick={resetForm}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Services Table */}
        <DataTable
          data={services}
          onEdit={handleEdit}
          onDelete={handleDelete}
          columns={[
            {
              key: "name",
              header: "Name",
            },
            {
              key: "image",
              header: "Image",
              render: (s) =>
                s.image ? (
                  <img
                    src={s.image}
                    alt={s.name}
                    className="h-12 w-12 rounded-lg border border-app-light bg-app-surface-alt object-cover"
                  />
                ) : (
                  <span className="text-sm text-app-muted">
                    No image
                  </span>
                ),
            },
            {
              key: "createdAt",
              header: "Created At",
              render: (s) => new Date(s.createdAt).toLocaleDateString(),
            },
          ]}
        />

        {/* Empty State */}
        {services.length === 0 && (
          <div className="app-empty-state">
            <p className="text-app-primary font-medium">
              No services found
            </p>
            <p className="mt-1 text-sm text-app-secondary">
              Create your first service to get started.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Services;
