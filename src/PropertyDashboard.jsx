import React, { useEffect, useState } from "react";
import axios from "axios";
import Modal from "react-modal";
import "./PropertyDashboard.css";

Modal.setAppElement("#root");

export default function PropertyDashboard() {
  // ================== STATES ==================
  const [properties, setProperties] = useState([]);        // All properties
  const [filterType, setFilterType] = useState("");        // Dropdown filter
  const [searchTerm, setSearchTerm] = useState("");        // Search input
  const [showForm, setShowForm] = useState(false);         // Toggle Add Property Form

  const [newProperty, setNewProperty] = useState({
    name: "",
    type: "",
    price: "",
    location: "",
    description: ""
  });

  const [selectedProperty, setSelectedProperty] = useState(null); // Selected property for modal
  const [isModalOpen, setIsModalOpen] = useState(false);          // Modal state

  // ================== FETCH PROPERTIES ON MOUNT ==================
  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    const res = await axios.get("http://localhost:5000/properties");
    setProperties(res.data);
  };

  // ================== FORM HANDLERS ==================
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewProperty({ ...newProperty, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Simple validation
    if (!newProperty.name || !newProperty.type || !newProperty.price || !newProperty.location) {
      alert("Please fill all required fields");
      return;
    }

    // POST request to add new property
    await axios.post("http://localhost:5000/properties", {
      ...newProperty,
      price: parseInt(newProperty.price),
      image: "https://via.placeholder.com/300x200" // default image
    });

    // Reset form and hide it
    setNewProperty({ name: "", type: "", price: "", location: "", description: "" });
    setShowForm(false);
    fetchProperties();
  };

  // ================== MODAL HANDLERS ==================
  const openModal = (property) => {
    setSelectedProperty(property);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedProperty(null);
  };

  // ================== FILTER PROPERTIES ==================
  const filteredProperties = properties.filter((property) => {
    const matchesType = filterType ? property.type === filterType : true;
    const matchesSearch =
      property.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.location.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesType && matchesSearch;
  });

  // ================== JSX ==================
  return (
    <div className="dashboard-container">
      <h1>Mini Property Listing Dashboard</h1>

      {/* Filter Section */}
      <div className="filter-section">
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="">All Types</option>
          <option value="Plot">Plot</option>
          <option value="Shed">Shed</option>
          <option value="Retail Store">Retail Store</option>
        </select>

        <input
          type="text"
          placeholder="Search by name or location..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Property Grid */}
      <div className="property-grid">
        {filteredProperties.map((property) => (
          <div className="property-card" key={property.id}>
            <h3>{property.name}</h3>
            <p>Type: {property.type}</p>
            <p>Location: {property.location}</p>
            <p>Price: ${property.price.toLocaleString()}</p>
            <button onClick={() => openModal(property)}>View</button>
          </div>
        ))}
      </div>

      {/* Toggle Button for Add Property */}
      <div style={{ textAlign: "center", marginTop: "40px" }}>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            backgroundColor: "#9b59b6",
            color: "white",
            padding: "10px 20px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer"
          }}
        >
          {showForm ? "Cancel" : "+ Add Property"}
        </button>
      </div>

      {/* Conditional Add Property Form */}
      {showForm && (
        <form onSubmit={handleSubmit} style={{ marginTop: "20px" }}>
          <input
            type="text"
            name="name"
            placeholder="Property Name"
            value={newProperty.name}
            onChange={handleInputChange}
            required
          />
          <select
            name="type"
            value={newProperty.type}
            onChange={handleInputChange}
            required
          >
            <option value="">Select Type</option>
            <option value="Plot">Plot</option>
            <option value="Shed">Shed</option>
            <option value="Retail Store">Retail Store</option>
          </select>
          <input
            type="number"
            name="price"
            placeholder="Price"
            value={newProperty.price}
            onChange={handleInputChange}
            required
          />
          <input
            type="text"
            name="location"
            placeholder="Location (e.g., Vasai West, Mumbai)"
            value={newProperty.location}
            onChange={handleInputChange}
            required
          />
          <textarea
            name="description"
            placeholder="Description"
            value={newProperty.description}
            onChange={handleInputChange}
          ></textarea>
          <button type="submit">Submit</button>
        </form>
      )}

      {/* Modal for View Details */}
      <Modal isOpen={isModalOpen} onRequestClose={closeModal} contentLabel="Property Details">
        {selectedProperty && (
          <div className="modal-content">
            <img src={selectedProperty.image} alt={selectedProperty.name} />
            <h2>{selectedProperty.name}</h2>
            <p>Type: {selectedProperty.type}</p>
            <p>Location: {selectedProperty.location}</p>
            <p>Price: ${selectedProperty.price.toLocaleString()}</p>
            <p>{selectedProperty.description}</p>

            {/* Google Maps using search query */}
            {selectedProperty.location && (
              <iframe
                title="Google Map"
                width="100%"
                height="200"
                style={{ borderRadius: "10px", marginTop: "10px" }}
                src={`https://www.google.com/maps?q=${encodeURIComponent(selectedProperty.location)}&output=embed`}
              ></iframe>
            )}

            <button onClick={closeModal}>Close</button>
          </div>
        )}
      </Modal>
    </div>
  );
}
