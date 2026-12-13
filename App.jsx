
import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";

import {
  LayoutDashboard, Activity, Bell, MapPin, Info, Mountain,
  CloudRain, ShieldAlert, Droplets, RefreshCw, Menu, X,
  ArrowUpRight, Radio, Waves
} from "lucide-react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./style.css";

const API = "http://127.0.0.1:8000";

const locations = [
  { name: "Joshimath", lat: 30.56, lng: 79.56 },
  { name: "Chamoli", lat: 30.40, lng: 79.32 },
  { name: "Uttarkashi", lat: 30.73, lng: 78.45 },
  { name: "Rudraprayag", lat: 30.28, lng: 78.98 },
  { name: "Badrinath", lat: 30.74, lng: 79.49 }
];

const mapIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34]
});

function useProjectData() {
  const [dashboard, setDashboard] = useState(null);
  const [sensors, setSensors] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const responses = await Promise.all([
        fetch(`${API}/api/dashboard`),
        fetch(`${API}/api/sensors`),
        fetch(`${API}/api/alerts`)
      ]);

      if (responses.some(r => !r.ok)) {
        throw new Error("Backend unavailable");
      }

      const [d, s, a] = await Promise.all(
        responses.map(r => r.json())
      );

      setDashboard(d);
      setSensors(s);
      setAlerts(a);
    } catch {
      setError("Unable to connect to backend. Please start the backend server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  return { dashboard, sensors, alerts, loading, error, loadData };
}

function Sidebar({ closeMenu }) {
  const links = [
    { name: "Overview", path: "/", icon: LayoutDashboard },
    { name: "Sensor Monitoring", path: "/sensors", icon: Activity },
    { name: "Flood Alerts", path: "/alerts", icon: Bell },
    { name: "Location Map", path: "/locations", icon: MapPin },
    { name: "About System", path: "/about", icon: Info }
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon"><Mountain size={25} /></div>
        <div>
          <h2>HILLGUARD<span> AI</span></h2>
          <small>ENVIRONMENTAL INTELLIGENCE</small>
        </div>
      </div>

      <div className="sidebar-section">
        <p className="nav-label">WORKSPACE</p>
        <nav>
          {links.map(link => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/"}
                onClick={closeMenu}
              >
                <Icon size={19} />
                <span>{link.name}</span>
                <ArrowUpRight className="nav-arrow" size={15} />
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-note">
        <ShieldAlert size={20} color="#f05252" />
        <h4>Monitoring matters.</h4>
        <p>Explore environmental conditions in vulnerable mountain regions.</p>
      </div>

      <div className="sidebar-bottom">
        <span className="live-dot"></span>
        DEMONSTRATION MODE
      </div>
    </aside>
  );
}

function Header({ menuOpen, setMenuOpen }) {
  return (
    <header className="topbar">
      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? <X /> : <Menu />}
      </button>
      <div className="header-title">
        HILLGUARD AI <small>/ Mountain Risk Intelligence</small>
      </div>
      <div className="header-right">
        <span className="demo-tag">ACADEMIC DEMO</span>
        <div className="profile-circle">HG</div>
      </div>
    </header>
  );
}

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

function Loading({ data }) {
  if (data.loading) {
    return <div className="message-card">Loading monitoring data...</div>;
  }

  if (data.error) {
    return (
      <div className="message-card error-message">
        {data.error}
        <button className="primary-btn" onClick={data.loadData}>
          <RefreshCw size={15} /> Try again
        </button>
      </div>
    );
  }

  return null;
}

function StatCard({ icon: Icon, label, value, detail, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}><Icon size={22} /></div>
      <div className="stat-info">
        <span>{label}</span>
        <h2>{value}</h2>
        <small>{detail}</small>
      </div>
    </div>
  );
}

function Overview() {
  const data = useProjectData();

  if (data.loading || data.error) return <Loading data={data} />;

  const stats = [
    { label: "Monitoring Locations", value: data.dashboard.total_villages, detail: "Sample locations", icon: MapPin, color: "blue" },
    { label: "High Risk", value: data.dashboard.high_risk, detail: "Illustrative category", icon: ShieldAlert, color: "red" },
    { label: "Medium Risk", value: data.dashboard.medium_risk, detail: "Illustrative category", icon: Activity, color: "orange" },
    { label: "Low Risk", value: data.dashboard.low_risk, detail: "Illustrative category", icon: Droplets, color: "green" }
  ];

  return (
    <div className="page">
      <PageHeading
        eyebrow="MONITORING CENTER"
        title="Good to see you."
        description="Here's an overview of the demonstration monitoring network."
        action={
          <button className="primary-btn" onClick={data.loadData}>
            <RefreshCw size={16} /> Refresh data
          </button>
        }
      />

      <div className="welcome-banner">
        <div className="welcome-content">
          <span className="banner-label">HILLGUARD INTELLIGENCE</span>
          <h2>Understanding risk.<br />Protecting mountain communities.</h2>
          <p>Explore sample rainfall, soil moisture and location information across Uttarakhand.</p>
        </div>
        <div className="mountain-art"><Mountain size={125} strokeWidth={0.8} /></div>
      </div>

      <div className="section-title">
        <div>
          <h2>Network overview</h2>
          <p>Summary of sample monitoring records</p>
        </div>
        <span className="sample-label">SIMULATED DATA</span>
      </div>

      <div className="stats-grid">
        {stats.map(item => <StatCard key={item.label} {...item} />)}
      </div>

      <div className="dashboard-grid">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3><CloudRain size={19} /> Rainfall observations</h3>
              <p>Illustrative sample readings</p>
            </div>
            <span className="sample-label">SAMPLE</span>
          </div>

          <div className="rainfall-bars">
            {data.dashboard.rainfall.map((value, index) => (
              <div className="bar-item" key={index}>
                <span>{value} mm</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ height: `${value}%` }} />
                </div>
                <small>Day {index + 1}</small>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3><Radio size={19} /> Network snapshot</h3>
              <p>Sample sensor information</p>
            </div>
          </div>

          {data.sensors.map(sensor => (
            <div className="activity-row" key={sensor.id}>
              <div className="activity-icon"><Waves size={18} /></div>
              <div className="activity-info">
                <strong>{sensor.name}</strong>
                <small>Rainfall: {sensor.rainfall} mm</small>
              </div>
              <span className="online-label">{sensor.status}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="data-disclaimer">
        All values are simulated for an academic demonstration, not live measurements.
      </p>
    </div>
  );
}

function Sensors() {
  const data = useProjectData();
  if (data.loading || data.error) return <Loading data={data} />;

  return (
    <div className="page">
      <PageHeading
        eyebrow="FIELD NETWORK"
        title="Sensor monitoring"
        description="Review illustrative environmental readings from selected locations."
      />

      <div className="stats-grid">
        <StatCard icon={Radio} label="Sample sensors" value={data.sensors.length} detail="Records displayed" color="blue" />
        <StatCard icon={CloudRain} label="Rainfall" value="Sample" detail="Millimetre readings" color="blue" />
        <StatCard icon={Droplets} label="Soil moisture" value="Sample" detail="Percentage readings" color="green" />
        <StatCard icon={Activity} label="Data type" value="Demo" detail="Simulated readings" color="orange" />
      </div>

      <div className="panel">
        <div className="panel-heading">
          <div>
            <h3>Environmental readings</h3>
            <p>Location-wise sample sensor records</p>
          </div>
          <span className="sample-label">DEMO RECORDS</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Location</th>
                <th>Rainfall</th>
                <th>Soil moisture</th>
                <th>Connection</th>
              </tr>
            </thead>
            <tbody>
              {data.sensors.map(sensor => (
                <tr key={sensor.id}>
                  <td><strong>{sensor.name}</strong></td>
                  <td>{sensor.rainfall} mm</td>
                  <td>{sensor.soil_moisture}%</td>
                  <td><span className="online-label">{sensor.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Alerts() {
  const data = useProjectData();
  if (data.loading || data.error) return <Loading data={data} />;

  return (
    <div className="page">
      <PageHeading
        eyebrow="RISK INFORMATION"
        title="Flood alerts"
        description="Review sample notifications generated by the demonstration."
      />

      <div className="alert-intro">
        <ShieldAlert size={25} />
        <div>
          <strong>Demonstration notifications</strong>
          <p>These categories are illustrative, not official warnings.</p>
        </div>
      </div>

      <div className="alert-list">
        {data.alerts.map(alert => (
          <div className="alert-card" key={alert.id}>
            <div className={`alert-symbol ${alert.level.toLowerCase()}`}>
              <ShieldAlert size={23} />
            </div>
            <div className="alert-content">
              <div className="alert-title-row">
                <h3>{alert.village}</h3>
                <span className={`risk-badge ${alert.level.toLowerCase()}`}>
                  {alert.level} RISK
                </span>
              </div>
              <p>{alert.message}</p>
              <small>Sample notification · Academic demonstration</small>
            </div>
          </div>
        ))}
      </div>

      <p className="data-disclaimer">
        Do not use sample alerts for real-world emergency decisions.
      </p>
    </div>
  );
}

function Locations() {
  const data = useProjectData();
  if (data.loading || data.error) return <Loading data={data} />;

  const mapLocations = data.dashboard.locations?.length
    ? data.dashboard.locations
    : locations;

  return (
    <div className="page">
      <PageHeading
        eyebrow="GEOGRAPHIC OVERVIEW"
        title="Monitoring locations"
        description="Explore sample monitoring points in Uttarakhand."
      />

      <div className="map-panel">
        <div className="map-heading">
          <div>
            <h3><MapPin size={19} /> Uttarakhand monitoring map</h3>
            <p>Sample geographical markers</p>
          </div>
          <span className="sample-label">DEMO MAP</span>
        </div>

        <MapContainer
          center={[30.55, 79.1]}
          zoom={8}
          scrollWheelZoom={true}
          className="hillguard-map"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {mapLocations.map(location => (
            <Marker
              key={location.name}
              position={[location.lat, location.lng]}
              icon={mapIcon}
            >
              <Popup>
                <strong>{location.name}</strong>
                <br />
                Illustrative monitoring location
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <div className="location-grid">
        {mapLocations.map((location, index) => (
          <div className="location-card" key={location.name}>
            <div className="location-card-top">
              <div className="location-icon"><MapPin size={21} /></div>
              <span className="location-number">LOCATION 0{index + 1}</span>
            </div>
            <h3>{location.name}</h3>
            <div className="coordinates">
              <span>LATITUDE</span><strong>{location.lat}</strong>
            </div>
            <div className="coordinates">
              <span>LONGITUDE</span><strong>{location.lng}</strong>
            </div>
          </div>
        ))}
      </div>

      <p className="data-disclaimer">
        Locations are illustrative project data. This map is not a live flood-monitoring service.
      </p>
    </div>
  );
}

function About() {
  return (
    <div className="page">
      <PageHeading
        eyebrow="PROJECT INFORMATION"
        title="About HILLGUARD AI"
        description="A student project exploring environmental monitoring concepts for mountainous regions."
      />

      <div className="about-hero panel">
        <div className="about-logo"><Mountain size={45} /></div>
        <span className="eyebrow">OUR PROJECT</span>
        <h2>Technology with a purpose.</h2>
        <p>
          HILLGUARD AI demonstrates how rainfall, soil moisture
          and geographical information can be organized into
          a single monitoring interface.
        </p>
      </div>

      <div className="section-title">
        <div>
          <h2>What the demonstration includes</h2>
          <p>Core project components</p>
        </div>
      </div>

      <div className="feature-grid">
        <div className="feature-card">
          <CloudRain size={25} />
          <h3>Rainfall information</h3>
          <p>Displays sample rainfall readings.</p>
        </div>
        <div className="feature-card">
          <Droplets size={25} />
          <h3>Soil moisture</h3>
          <p>Shows illustrative soil moisture values.</p>
        </div>
        <div className="feature-card">
          <ShieldAlert size={25} />
          <h3>Risk notifications</h3>
          <p>Displays example risk categories.</p>
        </div>
        <div className="feature-card">
          <MapPin size={25} />
          <h3>Location information</h3>
          <p>Lists selected Uttarakhand locations.</p>
        </div>
      </div>

      <div className="disclaimer-box">
        <h3>Important project limitation</h3>
        <p>
          This is an academic demonstration using simulated data
          and illustrative logic. It is not a validated flood
          prediction model or operational warning system and must
          not be used for real emergency decisions.
        </p>
      </div>
    </div>
  );
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <BrowserRouter>
      <div className="app-layout">
        <div className={`sidebar-wrapper ${menuOpen ? "show" : ""}`}>
          <Sidebar closeMenu={() => setMenuOpen(false)} />
        </div>

        <main className="main-content">
          <Header menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

          <section className="content-area">
            <Routes>
              <Route path="/" element={<Overview />} />
              <Route path="/sensors" element={<Sensors />} />
              <Route path="/alerts" element={<Alerts />} />
              <Route path="/locations" element={<Locations />} />
              <Route path="/about" element={<About />} />
            </Routes>
          </section>

          <footer>
            <span>HILLGUARD AI</span>
            <span>Academic Demonstration Project · 2026</span>
          </footer>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
