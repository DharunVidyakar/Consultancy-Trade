export default function FilterBar({ filters, onChange, onClear, onFetch }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    onChange((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="filter-panel">
      <div className="filter-panel-header">
        <div className="filter-header-title">
          <span className="filter-icon">🔍</span>
          <span>Filter Trades</span>
        </div>
      </div>

      <div className="filter-content">
        <div className="filter-group">
          <div className="filter-group-label">Parties & Bills</div>
          <div className="filter-inputs-grid">
            <input
              type="text"
              name="purchaseParty"
              placeholder="Purchase party"
              value={filters.purchaseParty || ""}
              onChange={handleChange}
            />
            <input
              type="text"
              name="saleParty"
              placeholder="Sale party"
              value={filters.saleParty || ""}
              onChange={handleChange}
            />
            <input
              type="text"
              name="purchaseBillNo"
              placeholder="Purchase bill no"
              value={filters.purchaseBillNo || ""}
              onChange={handleChange}
            />
            <input
              type="text"
              name="saleBillNo"
              placeholder="Sale bill no"
              value={filters.saleBillNo || ""}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="filter-group">
          <div className="filter-group-label">Dates</div>
          <div className="filter-inputs-grid">
            <input
              type="date"
              name="purchaseDate"
              placeholder="Purchase date"
              value={filters.purchaseDate || ""}
              onChange={handleChange}
            />
            <input
              type="date"
              name="saleDate"
              placeholder="Sale date"
              value={filters.saleDate || ""}
              onChange={handleChange}
            />
            <input
              type="date"
              name="fromDate"
              placeholder="From date"
              value={filters.fromDate || ""}
              onChange={handleChange}
            />
            <input
              type="date"
              name="toDate"
              placeholder="To date"
              value={filters.toDate || ""}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="filter-group">
          <div className="filter-group-label">Amount Ranges</div>
          <div className="filter-inputs-grid">
            <input
              type="number"
              step="0.01"
              name="minPurchaseAmount"
              placeholder="Min purchase amount"
              value={filters.minPurchaseAmount || ""}
              onChange={handleChange}
            />
            <input
              type="number"
              step="0.01"
              name="maxPurchaseAmount"
              placeholder="Max purchase amount"
              value={filters.maxPurchaseAmount || ""}
              onChange={handleChange}
            />
            <input
              type="number"
              step="0.01"
              name="minSaleAmount"
              placeholder="Min sale amount"
              value={filters.minSaleAmount || ""}
              onChange={handleChange}
            />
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

        <div className="filter-group">
          <div className="filter-group-label">Transport & Search</div>
          <div className="filter-inputs-grid">
            <input
              type="text"
              name="transport"
              placeholder="Transport"
              value={filters.transport || ""}
              onChange={handleChange}
            />
            <input
              type="text"
              name="searchText"
              placeholder="Search all fields..."
              value={filters.searchText || ""}
              onChange={handleChange}
              className="search-input"
            />
          </div>
        </div>

        <div className="filter-actions">
          <button type="button" onClick={onFetch} className="filter-button fetch-button">
            Fetch
          </button>
          <button type="button" onClick={onClear} className="filter-button clear-button">
            Clear Filters
          </button>
        </div>
      </div>
    </div>
  );
}
