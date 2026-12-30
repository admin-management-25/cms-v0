"use client";

import { useState, useEffect } from "react";
import axios from "../components/axios";
import { DataTable } from "../components/DataTable";
import CableNetLoader from "../components/Loader";

const ServiceTypes = () => {
  const [serviceTypes, setServiceTypes] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingServiceType, setEditingServiceType] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    colorForMarking: "#3498db",
    icon: "",
    service: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [serviceTypesRes, servicesRes] = await Promise.all([
        axios.get("/api/service-types"),
        axios.get("/api/services"),
      ]);
      setServiceTypes(serviceTypesRes.data);
      setServices(servicesRes.data);
    } catch (error) {
      setError("Failed to fetch data");
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      if (editingServiceType) {
        await axios.put(
          `/api/service-types/${editingServiceType._id}`,
          formData
        );
        setSuccess("Service type updated successfully");
      } else {
        await axios.post("/api/service-types", formData);
        setSuccess("Service type created successfully");
      }

      fetchData();
      resetForm();
    } catch (error) {
      setError(error.response?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (serviceType) => {
    setEditingServiceType(serviceType);
    setFormData({
      name: serviceType.name,
      colorForMarking: serviceType.colorForMarking,
      icon: serviceType.icon,
      service: serviceType.service._id,
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this service type?")) {
      try {
        await axios.delete(`/api/service-types/${id}`);
        setSuccess("Service type deleted successfully");
        fetchData();
      } catch (error) {
        setError("Failed to delete service type");
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      colorForMarking: "#3498db",
      icon: "",
      service: "",
    });
    setEditingServiceType(null);
    setShowForm(false);
  };

  const iconOptions = [
    "📡",
    "🔌",
    "📶",
    "🌐",
    "⚡",
    "🔧",
    "📊",
    "🎯",
    "🔗",
    "📋",
    "🏢",
    "🏠",
    "🏭",
    "🏪",
    "🏫",
    "🏥",
    "🏦",
    "🏨",
    "🏩",
    "🏰",
    // Original icons
    "📡",
    "🔌",
    "📶",
    "🌐",
    "⚡",
    "🔧",
    "📊",
    "🎯",
    "🔗",
    "📋",
    "🏢",
    "🏠",
    "🏭",
    "🏪",
    "🏫",
    "🏥",
    "🏦",
    "🏨",
    "🏩",
    "🏰",

    // Network & Technology
    "🖥️",
    "💻",
    "📱",
    "🖨️",
    "⌨️",
    "🖱️",
    "📞",
    "📠",
    "📹",
    "📼",
    "💾",
    "💿",
    "📀",
    "🧮",
    "📟",
    "📺",
    "📻",
    "🎙️",
    "🎚️",
    "🎛️",

    // Infrastructure & Utilities
    "🗼",
    "🏗️",
    "🚧",
    "⚓",
    "⛽",
    "🏮",
    "🗿",
    "🏟️",
    "🎪",
    "🎭",
    "🛤️",
    "🛣️",
    "🚦",
    "🚥",
    "🗺️",
    "🧭",
    "⛰️",
    "🏔️",
    "🌋",
    "🏕️",

    // Business & Commerce
    "💼",
    "💰",
    "💵",
    "💳",
    "🧾",
    "📈",
    "📉",
    "📅",
    "📆",
    "🕐",
    "🕑",
    "🕒",
    "🕓",
    "🕔",
    "🕕",
    "🕖",
    "🕗",
    "🕘",
    "🕙",
    "🕚",

    // Transportation
    "🚗",
    "🚕",
    "🚙",
    "🚌",
    "🚎",
    "🏎️",
    "🚓",
    "🚑",
    "🚒",
    "🚐",
    "🚚",
    "🚛",
    "🚜",
    "🛴",
    "🚲",
    "🛵",
    "🏍️",
    "🚁",
    "✈️",
    "🛩️",

    // Colored Circles (Heatmap style)
    "🔴",
    "🟠",
    "🟡",
    "🟢",
    "🔵",
    "🟣",
    "🟤",
    "⚫",
    "⚪",
    "🟥",
    "🟧",
    "🟨",
    "🟩",
    "🟦",
    "🟪",
    "🟫",
    "⬛",
    "⬜",
    "◼️",
    "◻️",
    // Gradient colored circles
    "🟥",
    "🟧",
    "🟨",
    "🟩",
    "🟦",
    "🟪",
    "🟫",
    "🔴",
    "🟠",
    "🟡",
    "🟢",
    "🔵",
    "🟣",
    "🟤",
    "❤️",
    "🧡",
    "💛",
    "💚",
    "💙",
    "💜",
    "🤎",

    // Shapes & Symbols
    "⭐",
    "🌟",
    "🌀",
    "🌈",
    "🌊",
    "🔥",
    "💧",
    "🌙",
    "☀️",
    "☁️",
    "⛈️",
    "🌩️",
    "🌪️",
    "❄️",
    "💨",
    "🌫️",
    "☄️",
    "💫",
    "✨",
    "🎇",

    // Indicators & Status
    "✅",
    "❌",
    "⚠️",
    "🚨",
    "🔔",
    "📢",
    "📍",
    "🛑",
    "⭕",
    "❓",
    "❗",
    "🔴",
    "🟢",
    "🟡",
    "🔵",
    "🟣",
    "⚫",
    "⚪",
    "🔶",
    "🔷",

    // Professional & Office
    "📁",
    "📂",
    "📃",
    "📄",
    "📑",
    "📊",
    "📈",
    "📉",
    "🗃️",
    "🗄️",
    "🗂️",
    "📌",
    "📍",
    "📎",
    "🖇️",
    "✂️",
    "📏",
    "📐",
    "🧰",
    "🔨",

    // Specialized Location Markers
    "🗽",
    "🏛️",
    "💒",
    "🕍",
    "🕌",
    "⛪",
    "🛕",
    "📿",
    "⚱️",
    "⚰️",
    "🪦",
    "🪔",
    "💡",
    "🔦",
    "🕯️",
    "⛺",
    "🛖",
    "🌠",
    "🎆",
    "🎑",

    // Weather & Environment
    "🌡️",
    "🧪",
    "🔬",
    "🔭",
    "📡",
    "🛰️",
    "🧲",
    "🔋",
    "🪫",
    "🔌",
    "💡",
    "🔦",
    "🕯️",
    "🪔",
    "🧭",
    "🌡️",
    "💧",
    "💨",
    "🔥",
    "❄️",

    // Additional colored variants
    "1️⃣",
    "2️⃣",
    "3️⃣",
    "4️⃣",
    "5️⃣",
    "6️⃣",
    "7️⃣",
    "8️⃣",
    "9️⃣",
    "🔟",
    "🔠",
    "🔡",
    "🔢",
    "🔣",
    "🔤",
    "🅰️",
    "🅱️",
    "🆎",
    "🆑",
    "🆒",
  ];

  
  if (loading) {
    return <CableNetLoader />;
  }

  return (
    <div className="app-page min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="app-card rounded-2xl p-6 shadow-lg lg:p-8">

        {/* Header */}
        <div className="mb-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <h2 className="text-2xl font-bold tracking-wide text-app-primary sm:text-3xl">
            Service Type Management
          </h2>

          <button
            className="app-button-primary"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "Cancel" : "Add New Service Type"}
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

        {/* Service Type Form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="app-panel mb-6 space-y-6 rounded-xl p-5 sm:p-6"
          >
            {/* Service Type Name */}
            <div className="form-group">
              <label className="app-label mb-2 block">
                Service Type Name
              </label>

              <input
                type="text"
                className="app-input w-full"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="e.g., AC Node, Injector, Tenda, Railwire"
                required
              />
            </div>

            {/* Service Selection */}
            <div className="form-group">
              <label className="app-label mb-2 block">
                Service
              </label>

              <select
                className="app-input w-full"
                value={formData.service}
                onChange={(e) =>
                  setFormData({ ...formData, service: e.target.value })
                }
                required
              >
                <option value="">Select a service</option>

                {services.map((service) => (
                  <option key={service._id} value={service._id}>
                    {service.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Color Selection */}
            <div className="form-group">
              <label className="app-label mb-3 block">
                Color for Marking
              </label>

              <div className="flex flex-col gap-5">

                {/* Color Preview and Input */}
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    className="h-12 w-12 shrink-0 rounded-lg border-2 border-app-light shadow-sm transition-transform hover:scale-105"
                    style={{
                      backgroundColor: formData.colorForMarking,
                    }}
                    onClick={() =>
                      document.getElementById("colorPicker").click()
                    }
                    title="Choose custom color"
                  />

                  <input
                    id="colorPicker"
                    type="color"
                    value={formData.colorForMarking}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        colorForMarking: e.target.value,
                      })
                    }
                    className="sr-only"
                  />

                  <div className="min-w-0 flex-1">
                    <input
                      type="text"
                      className="app-input w-full"
                      value={formData.colorForMarking}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          colorForMarking: e.target.value,
                        })
                      }
                      placeholder="#3498db"
                      pattern="^#[0-9A-Fa-f]{6}$"
                    />
                  </div>
                </div>

                {/* Color Palette Grid */}
                <div>
                  <label className="app-label mb-3 block">
                    Color Palette
                  </label>

                  <div className="grid grid-cols-5 gap-3 sm:grid-cols-8 lg:grid-cols-10">
                    {[
                      "#FF0000",
                      "#FF6B6B",
                      "#FFA500",
                      "#FFD93D",
                      "#6BCF7F",
                      "#4ECDC4",
                      "#45B7D1",
                      "#4D96FF",
                      "#9B59B6",
                      "#34495E",
                      "#E74C3C",
                      "#EC7063",
                      "#E67E22",
                      "#F1C40F",
                      "#2ECC71",
                      "#1ABC9C",
                      "#3498DB",
                      "#9B59B6",
                      "#8E44AD",
                      "#2C3E50",
                      "#FF4757",
                      "#FF6348",
                      "#FFA502",
                      "#FFFA65",
                      "#7BED9F",
                      "#70A1FF",
                      "#5352ED",
                      "#3742FA",
                      "#2F3542",
                      "#747D8C",
                    ].map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            colorForMarking: color,
                          })
                        }
                        className={`h-9 w-full rounded-lg border-2 transition-all duration-200 hover:scale-105 ${
                          formData.colorForMarking.toUpperCase() === color
                            ? "border-[var(--app-accent)] ring-2 ring-[var(--app-accent-soft)]"
                            : "border-app-light"
                        }`}
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>

                {/* Popular Colors */}
                <div>
                  <label className="app-label mb-3 block">
                    Popular Colors
                  </label>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                    {[
                      { name: "Red", value: "#FF0000" },
                      { name: "Green", value: "#00FF00" },
                      { name: "Blue", value: "#0000FF" },
                      { name: "Yellow", value: "#FFFF00" },
                      { name: "Purple", value: "#800080" },
                      { name: "Orange", value: "#FFA500" },
                      { name: "Teal", value: "#008080" },
                      { name: "Pink", value: "#FFC0CB" },
                      { name: "Brown", value: "#A52A2A" },
                      { name: "Gray", value: "#808080" },
                    ].map((color) => (
                      <button
                        key={color.value}
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            colorForMarking: color.value,
                          })
                        }
                        className={`flex items-center gap-3 rounded-lg border p-3 transition-all duration-200 hover:bg-[var(--app-surface-alt)] ${
                          formData.colorForMarking.toUpperCase() === color.value
                            ? "border-[var(--app-accent)] bg-[var(--app-accent-soft)]"
                            : "border-app-light"
                        }`}
                      >
                        <div
                          className="h-7 w-7 shrink-0 rounded-md border border-app-light"
                          style={{ backgroundColor: color.value }}
                        />

                        <span className="text-sm font-medium text-app-secondary">
                          {color.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Icon Selection */}
            <div className="form-group">
              <label className="app-label mb-3 block">
                Icon
              </label>

              <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10">
                {iconOptions.map((icon, index) => (
                  <button
                    key={`${icon}-${index}`}
                    type="button"
                    onClick={() => setFormData({ ...formData, icon })}
                    className={`app-icon-option ${
                      formData.icon === icon ? "selected" : ""
                    }`}
                    title={`Select ${icon}`}
                  >
                    {icon}
                  </button>
                ))}
              </div>

              {/* Selected Icon Input */}
              <div className="mt-4">
                <label className="app-label mb-2 block">
                  Selected Icon
                </label>

                <div className="flex items-center gap-3">
                  {formData.icon && (
                    <div className="app-icon-chip h-11 w-11 rounded-lg text-2xl">
                      {formData.icon}
                    </div>
                  )}

                  <input
                    type="text"
                    className="app-input min-w-0 flex-1"
                    value={formData.icon}
                    onChange={(e) =>
                      setFormData({ ...formData, icon: e.target.value })
                    }
                    placeholder="Select an icon above or enter custom"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex flex-wrap items-center gap-3 border-t border-app-light pt-5">
              <button
                type="submit"
                className="app-button-primary"
              >
                {editingServiceType
                  ? "Update Service Type"
                  : "Create Service Type"}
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

        {/* Service Types Table */}
        <DataTable
          data={serviceTypes}
          onEdit={handleEdit}
          onDelete={handleDelete}
          columns={[
            {
              key: "name",
              header: "Name",
            },
            {
              key: "service",
              header: "Service",
              render: (s) => s.service?.name || "N/A",
            },
            {
              key: "colorForMarking",
              header: "Color",
              render: (s) => (
                <div className="flex items-center gap-2">
                  <div
                    className="h-5 w-5 shrink-0 rounded border border-app-light"
                    style={{
                      backgroundColor: s.colorForMarking,
                    }}
                  />

                  <span className="text-sm text-app-secondary">
                    {s.colorForMarking}
                  </span>
                </div>
              ),
            },
            {
              key: "icon",
              header: "Icon",
              render: (s) => (
                <span className="text-xl">{s.icon}</span>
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
        {serviceTypes.length === 0 && (
          <div className="app-empty-state">
            <p className="font-medium text-app-primary">
              No service types found
            </p>

            <p className="mt-1 text-sm text-app-secondary">
              Create your first service type to get started.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ServiceTypes;

