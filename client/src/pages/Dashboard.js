"use client";

import { useState, useEffect } from "react";
import axios from "../components/axios";
import { useNavigate } from "react-router-dom";
import NetworkAnalytics from "../components/NetworkAnalytics";
import CableNetLoader from "../components/Loader";
import useUserStore from "../store/adminStore";
import { 
  MapPin, 
  Settings, 
  Layers, 
  Plus, 
  Map, 
  TrendingUp,
  Clock,
  Activity,
  ChevronRight
} from "lucide-react";
import { DataTable } from "../components/DataTable";

const recentLocationColumns = [
  {
    key: "service",
    header: "Service",
    sortable: true,
    render: (item) => item.serviceName?.name || "N/A",
  },
  {
    key: "type",
    header: "Type",
    sortable: true,
    render: (item) => (
      <div className="flex items-center gap-2">
        <span>{item.serviceType?.icon}</span>
        <span>{item.serviceType?.name || "N/A"}</span>
      </div>
    ),
  },
  {
    key: "distance",
    header: "Distance",
    sortable: true,
    render: (item) => (
      <span className="inline-flex items-center gap-1 bg-gray-100 px-3 py-1 rounded-full text-xs font-medium">
        <Activity size={12} />
        {item.distanceFromCentralHub}m
      </span>
    ),
  },
  {
    key: "createdAt",
    header: "Created",
    sortable: true,
    render: (item) =>
      new Date(item.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
  },
];

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalLocations: 0,
    totalServices: 0,
    totalServiceTypes: 0,
  });
  const [recentLocations, setRecentLocations] = useState([]);
  const [services, setServices] = useState([]);
  const [serviceTypes, setServiceTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const user = useUserStore((state) => state.user);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, locationsRes, servicesRes, serviceTypesRes] =
        await Promise.all([
          axios.get("/api/locations/stats/dashboard"),
          axios.get("/api/locations"),
          axios.get("/api/services"),
          axios.get("/api/service-types"),
        ]);
      setStats(statsRes.data);
      setRecentLocations(locationsRes.data.slice(0, 5));
      setServices(servicesRes.data);
      setServiceTypes(serviceTypesRes.data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <CableNetLoader />;
  }

  // Stats cards configuration
  const statCards = [
    {
      title: "Total Locations",
      value: stats.totalLocations,
      icon: MapPin,
      gradient: "linear-gradient(135deg, #6c5ce7, #a29bfe)",
      bgGradient: "linear-gradient(135deg, rgba(108, 92, 231, 0.06), rgba(162, 155, 254, 0.06))",
      borderColor: "rgba(108, 92, 231, 0.12)",
      textColor: "#6c5ce7",
      iconBg: "rgba(108, 92, 231, 0.08)"
    },
    {
      title: "Total Services",
      value: stats.totalServices,
      icon: Settings,
      gradient: "linear-gradient(135deg, #00b894, #55efc4)",
      bgGradient: "linear-gradient(135deg, rgba(0, 184, 148, 0.06), rgba(85, 239, 196, 0.06))",
      borderColor: "rgba(0, 184, 148, 0.12)",
      textColor: "#00b894",
      iconBg: "rgba(0, 184, 148, 0.08)"
    },
    {
      title: "Service Types",
      value: stats.totalServiceTypes,
      icon: Layers,
      gradient: "linear-gradient(135deg, #fd79a8, #e17055)",
      bgGradient: "linear-gradient(135deg, rgba(253, 121, 168, 0.06), rgba(225, 112, 85, 0.06))",
      borderColor: "rgba(253, 121, 168, 0.12)",
      textColor: "#fd79a8",
      iconBg: "rgba(253, 121, 168, 0.08)"
    }
  ];

  // Quick actions configuration
  const quickActions = [
    {
      label: "Add Location",
      icon: Plus,
      onClick: () => navigate("/locations"),
      color: "#6c5ce7",
      bgColor: "rgba(108, 92, 231, 0.06)"
    },
    {
      label: "Create Service",
      icon: Settings,
      onClick: () => navigate("/services"),
      color: "#00b894",
      bgColor: "rgba(0, 184, 148, 0.06)"
    },
    {
      label: "Network Map",
      icon: Map,
      onClick: () => navigate("/network-map"),
      color: "#0984e3",
      bgColor: "rgba(9, 132, 227, 0.06)"
    },
    {
      label: "View Analytics",
      icon: TrendingUp,
      onClick: () => navigate("/analytics"),
      color: "#fd79a8",
      bgColor: "rgba(253, 121, 168, 0.06)"
    }
  ];

  return (
    <div className="relative h-full w-full" style={{ padding: "4px" }}>
      {/* Welcome Section - Improved spacing and typography */}
      <div style={{ marginBottom: "32px", paddingBottom: "8px" }}>
        <h1 style={{ 
          fontSize: "28px", 
          fontWeight: "700",
          color: "var(--text-primary)",
          letterSpacing: "-0.02em",
          margin: "0 0 8px 0",
          lineHeight: "1.2"
        }}>
          Welcome back{user?.username ? `, ${user.username}` : ''}! 👋
        </h1>
        <p style={{ 
          fontSize: "16px", 
          color: "var(--text-muted)",
          margin: 0,
          fontWeight: "400",
          lineHeight: "1.5"
        }}>
          Here's what's happening with your network today
        </p>
      </div>

      {/* Stats Cards - Transparent with subtle backgrounds */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "20px",
          marginBottom: "28px",
        }}
      >
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className="card"
              style={{
                background: card.bgGradient,
                border: `1px solid ${card.borderColor}`,
                padding: "24px",
                position: "relative",
                overflow: "hidden",
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                cursor: "default",
                borderRadius: "var(--radius-lg)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.boxShadow = "var(--shadow-md)";
                e.currentTarget.style.borderColor = card.textColor;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "var(--shadow-sm)";
                e.currentTarget.style.borderColor = card.borderColor;
              }}
            >
              {/* Decorative circle */}
              <div
                style={{
                  position: "absolute",
                  top: "-40px",
                  right: "-40px",
                  width: "120px",
                  height: "120px",
                  borderRadius: "50%",
                  background: card.gradient,
                  opacity: "0.04",
                }}
              />
              
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                <div>
                  <p style={{ 
                    margin: "0 0 8px 0", 
                    fontSize: "14px", 
                    fontWeight: "500",
                    color: "var(--text-secondary)",
                    letterSpacing: "0.01em",
                    textTransform: "uppercase"
                  }}>
                    {card.title}
                  </p>
                  <p style={{ 
                    margin: 0, 
                    fontSize: "34px", 
                    fontWeight: "700",
                    color: "var(--text-primary)",
                    letterSpacing: "-0.02em",
                    lineHeight: "1"
                  }}>
                    {card.value}
                  </p>
                </div>
                <div
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "14px",
                    background: card.iconBg,
                    border: `1px solid ${card.borderColor}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    transition: "all 0.3s ease",
                  }}
                >
                  <Icon size={22} color={card.textColor} strokeWidth={1.8} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions - Transparent Cards with better typography */}
      <div
        className="card"
        style={{
          background: "transparent",
          border: "1px solid var(--border-light)",
          padding: "24px",
          marginBottom: "28px",
          borderRadius: "var(--radius-lg)",
        }}
      >
        <div style={{ 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "space-between",
          marginBottom: "20px",
          paddingBottom: "4px"
        }}>
          <h3 style={{ 
            margin: 0, 
            fontSize: "18px", 
            fontWeight: "600",
            color: "var(--text-primary)",
            letterSpacing: "-0.01em"
          }}>
            Quick Actions ⚡
          </h3>
          <span style={{ 
            fontSize: "13px", 
            color: "var(--text-muted)",
            fontWeight: "500",
            letterSpacing: "0.01em"
          }}>
            {new Date().toLocaleDateString('en-US', { 
              weekday: 'short', 
              month: 'short', 
              day: 'numeric' 
            })}
          </span>
        </div>
        
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", 
          gap: "12px" 
        }}>
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <button
                key={index}
                onClick={action.onClick}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "14px 18px",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--border-light)",
                  background: "var(--bg-surface)",
                  color: "var(--text-primary)",
                  cursor: "pointer",
                  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                  fontWeight: "500",
                  fontSize: "14px",
                  fontFamily: "inherit",
                  width: "100%",
                  justifyContent: "center",
                  letterSpacing: "0.01em",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = action.bgColor;
                  e.currentTarget.style.borderColor = action.color;
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow = "var(--shadow-md)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "var(--bg-surface)";
                  e.currentTarget.style.borderColor = "var(--border-light)";
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "var(--shadow-sm)";
                }}
              >
                <Icon size={18} color={action.color} strokeWidth={1.8} />
                {action.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Network Analytics - Transparent */}
      <div style={{ marginBottom: "28px" }}>
        <NetworkAnalytics
          locations={recentLocations}
          serviceTypes={serviceTypes}
          services={services}
        />
      </div>

      {/* Recent Locations - Enhanced Table with better typography */}
      <div
  className="card"
  style={{
    background: "transparent",
    border: "1px solid var(--border-light)",
    padding: "24px",
    borderRadius: "var(--radius-lg)",
  }}
>
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: "20px",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
      <Clock size={20} color="var(--text-muted)" strokeWidth={1.8} />
      <h3
        style={{
          margin: 0,
          fontSize: "18px",
          fontWeight: "600",
          color: "var(--text-primary)",
        }}
      >
        Recent Locations
      </h3>
    </div>

    {recentLocations.length > 0 && (
      <button
        onClick={() => navigate("/locations")}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "4px",
          background: "transparent",
          border: "none",
          color: "var(--accent-solid)",
          cursor: "pointer",
          fontSize: "14px",
          fontWeight: "500",
        }}
      >
        View All
        <ChevronRight size={16} />
      </button>
    )}
  </div>

  {recentLocations.length > 0 ? (
    <DataTable
      columns={recentLocationColumns}
      data={recentLocations}
      onEdit={null}
      onDelete={null}
      onRowClick={(location) => navigate(`/locations/${location._id}`)}
    />
  ) : (
    <div
      style={{
        textAlign: "center",
        padding: "60px 20px",
      }}
    >
      <div style={{ fontSize: "48px", marginBottom: "16px" }}>📍</div>

      <p
        style={{
          fontSize: "16px",
          fontWeight: "500",
          marginBottom: "8px",
          color: "var(--text-primary)",
        }}
      >
        No locations created yet
      </p>

      <p
        style={{
          fontSize: "14px",
          color: "var(--text-muted)",
          marginBottom: "20px",
        }}
      >
        Start by adding your first location to the network
      </p>

      <button
        onClick={() => navigate("/locations")}
        className="btn btn-primary"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <Plus size={16} />
        Add Location
      </button>
    </div>
  )}
</div>
    </div>
  );
};

export default Dashboard;