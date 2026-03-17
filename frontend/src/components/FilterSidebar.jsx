import { useState } from "react";
import "./FilterSidebar.css";

export default function FilterSidebar({ isOpen, onClose, filters, onChange, onApply, onClear }) {
  const [expandedSection, setExpandedSection] = useState("parties");

  const handleChange = (e) => {
    const { name, value } = e.target;
    onChange((prev) => ({ ...prev, [name]: value }));
  };

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const handleApply = () => {
    onApply();
    onClose();
  };

  const handleClear = () => {
    onClear();
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="filter-sidebar-backdrop" onClick={onClose}></div>
      <div className="filter-sidebar">
        <div className="filter-sidebar-header">
          <h2 className="filter-sidebar-title">
            <span className="filter-icon">☰</span>
            Filters
          </h2>
          <button className="filter-sidebar-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="filter-sidebar-content">
          {/* Parties & Bills */}
          <div className="filter-accordion-section">
            <button
              className="filter-accordion-header"
              onClick={() => toggleSection("parties")}
            >
              <span>Parties & Bills</span>
              <span className="accordion-icon">
                {expandedSection === "parties" ? "−" : "+"}
              </span>
            </button>
            {expandedSection === "parties" && (
              <div className="filter-accordion-content">
                <div className="filter-input-field">
                  <label>Purchase Party</label>
                  <input
                    type="text"
                    name="purchaseParty"
                    placeholder="Purchase party"
                    value={filters.purchaseParty || ""}
                    onChange={handleChange}
                  />
                </div>
                <div className="filter-input-field">
                  <label>Sale Party</label>
                  <input
                    type="text"
                    name="saleParty"
                    placeholder="Sale party"
                    value={filters.saleParty || ""}
                    onChange={handleChange}
                  />
                </div>
                <div className="filter-input-field">
                  <label>Purchase Bill No</label>
                  <input
                    type="text"
                    name="purchaseBillNo"
                    placeholder="Purchase bill no"
                    value={filters.purchaseBillNo || ""}
                    onChange={handleChange}
                  />
                </div>
                <div className="filter-input-field">
                  <label>Sale Bill No</label>
                  <input
                    type="text"
                    name="saleBillNo"
                    placeholder="Sale bill no"
                    value={filters.saleBillNo || ""}
                    onChange={handleChange}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Dates */}
          <div className="filter-accordion-section">
            <button
              className="filter-accordion-header"
              onClick={() => toggleSection("dates")}
            >
              <span>Dates</span>
              <span className="accordion-icon">
                {expandedSection === "dates" ? "−" : "+"}
              </span>
            </button>
            {expandedSection === "dates" && (
              <div className="filter-accordion-content">
                <div className="filter-input-field">
                  <label>Purchase Date From</label>
                  <input
                    type="date"
                    name="purchaseDateFrom"
                    value={filters.purchaseDateFrom || ""}
                    onChange={handleChange}
                  />
                </div>
                <div className="filter-input-field">
                  <label>Purchase Date To</label>
                  <input
                    type="date"
                    name="purchaseDateTo"
                    value={filters.purchaseDateTo || ""}
                    onChange={handleChange}
                  />
                </div>
                <div className="filter-input-field">
                  <label>Sale Date From</label>
                  <input
                    type="date"
                    name="saleDateFrom"
                    value={filters.saleDateFrom || ""}
                    onChange={handleChange}
                  />
                </div>
                <div className="filter-input-field">
                  <label>Sale Date To</label>
                  <input
                    type="date"
                    name="saleDateTo"
                    value={filters.saleDateTo || ""}
                    onChange={handleChange}
                  />
                </div>
                <div className="filter-input-field">
                  <label>From Date (General)</label>
                  <input
                    type="date"
                    name="fromDate"
                    value={filters.fromDate || ""}
                    onChange={handleChange}
                  />
                </div>
                <div className="filter-input-field">
                  <label>To Date (General)</label>
                  <input
                    type="date"
                    name="toDate"
                    value={filters.toDate || ""}
                    onChange={handleChange}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Amount Ranges */}
          <div className="filter-accordion-section">
            <button
              className="filter-accordion-header"
              onClick={() => toggleSection("amounts")}
            >
              <span>Amount Ranges</span>
              <span className="accordion-icon">
                {expandedSection === "amounts" ? "−" : "+"}
              </span>
            </button>
            {expandedSection === "amounts" && (
              <div className="filter-accordion-content">
                <div className="filter-input-field">
                  <label>Min Purchase Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    name="minPurchaseAmount"
                    placeholder="Min purchase amount"
                    value={filters.minPurchaseAmount || ""}
                    onChange={handleChange}
                  />
                </div>
                <div className="filter-input-field">
                  <label>Max Purchase Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    name="maxPurchaseAmount"
                    placeholder="Max purchase amount"
                    value={filters.maxPurchaseAmount || ""}
                    onChange={handleChange}
                  />
                </div>
                <div className="filter-input-field">
                  <label>Min Sale Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    name="minSaleAmount"
                    placeholder="Min sale amount"
                    value={filters.minSaleAmount || ""}
                    onChange={handleChange}
                  />
                </div>
                <div className="filter-input-field">
                  <label>Max Sale Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    name="maxSaleAmount"
                    placeholder="Max sale amount"
                    value={filters.maxSaleAmount || ""}
                    onChange={handleChange}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Transport & Search */}
          <div className="filter-accordion-section">
            <button
              className="filter-accordion-header"
              onClick={() => toggleSection("transport")}
            >
              <span>Transport & Search</span>
              <span className="accordion-icon">
                {expandedSection === "transport" ? "−" : "+"}
              </span>
            </button>
            {expandedSection === "transport" && (
              <div className="filter-accordion-content">
                <div className="filter-input-field">
                  <label>Transport</label>
                  <input
                    type="text"
                    name="transport"
                    placeholder="Transport"
                    value={filters.transport || ""}
                    onChange={handleChange}
                  />
                </div>
                <div className="filter-input-field">
                  <label>Global Search</label>
                  <input
                    type="text"
                    name="searchText"
                    placeholder="Search all fields..."
                    value={filters.searchText || ""}
                    onChange={handleChange}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="filter-sidebar-actions">
          <button
            type="button"
            className="filter-apply-btn"
            onClick={handleApply}
          >
            Apply Filters
          </button>
          <button
            type="button"
            className="filter-clear-btn"
            onClick={handleClear}
          >
            Clear Filters
          </button>
        </div>
      </div>
    </>
  );
}

