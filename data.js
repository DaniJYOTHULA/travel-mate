// ============================================================
// TRAVELMATE - Data Management System
// Stores all customer data in localStorage
// ============================================================

const DATA_VERSION = "1.0";
const STORAGE_KEYS = {
  CUSTOMERS: "travelmate_customers",
  TRIPS: "travelmate_trips",
  SESSIONS: "travelmate_sessions",
  SETTINGS: "travelmate_settings",
};

// ---------- DATA STORE ----------
class DataStore {
  constructor() {
    this.customers = this.load(STORAGE_KEYS.CUSTOMERS, []);
    this.trips = this.load(STORAGE_KEYS.TRIPS, []);
    this.sessions = this.load(STORAGE_KEYS.SESSIONS, []);
    this.settings = this.load(STORAGE_KEYS.SETTINGS, { version: DATA_VERSION });
  }

  load(key, defaultValue) {
    try {
      const data = localStorage.getItem(key);
      if (data) {
        return JSON.parse(data);
      }
      return defaultValue;
    } catch (error) {
      console.error("Error loading data:", error);
      return defaultValue;
    }
  }

  save(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error("Error saving data:", error);
      return false;
    }
  }

  // ---------- CUSTOMER METHODS ----------
  getCustomers() {
    return this.customers;
  }

  getCustomer(id) {
    return this.customers.find((c) => c.id === id);
  }

  getCustomerByEmail(email) {
    return this.customers.find((c) => c.email === email);
  }

  addCustomer(customerData) {
    const customer = {
      id: this.generateId("CUST"),
      name: customerData.name,
      email: customerData.email,
      phone: customerData.phone || "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      preferences: customerData.preferences || {},
      trips: [],
    };

    const existing = this.getCustomerByEmail(customer.email);
    if (existing) {
      existing.name = customer.name;
      existing.phone = customer.phone || existing.phone;
      existing.updatedAt = new Date().toISOString();
      if (customerData.preferences) {
        existing.preferences = {
          ...existing.preferences,
          ...customerData.preferences,
        };
      }
      this.save(STORAGE_KEYS.CUSTOMERS, this.customers);
      return existing;
    }

    this.customers.push(customer);
    this.save(STORAGE_KEYS.CUSTOMERS, this.customers);
    return customer;
  }

  updateCustomer(id, updates) {
    const customer = this.getCustomer(id);
    if (customer) {
      Object.assign(customer, updates);
      customer.updatedAt = new Date().toISOString();
      this.save(STORAGE_KEYS.CUSTOMERS, this.customers);
      return customer;
    }
    return null;
  }

  deleteCustomer(id) {
    this.customers = this.customers.filter((c) => c.id !== id);
    this.save(STORAGE_KEYS.CUSTOMERS, this.customers);
    this.trips = this.trips.filter((t) => t.customerId !== id);
    this.save(STORAGE_KEYS.TRIPS, this.trips);
    return true;
  }

  // ---------- TRIP METHODS ----------
  getTrips() {
    return this.trips;
  }

  getTripsByCustomer(customerId) {
    return this.trips.filter((t) => t.customerId === customerId);
  }

  getTrip(id) {
    return this.trips.find((t) => t.id === id);
  }

  addTrip(tripData) {
    let customer = this.getCustomerByEmail(tripData.customerEmail);
    if (!customer) {
      customer = this.addCustomer({
        name: tripData.customerName || "Anonymous",
        email: tripData.customerEmail || "anonymous@email.com",
        phone: tripData.customerPhone || "",
        preferences: tripData.preferences || {},
      });
    }

    const trip = {
      id: this.generateId("TRIP"),
      customerId: customer.id,
      customerName: customer.name,
      customerEmail: customer.email,
      destination: tripData.destination,
      destinationLat: tripData.destinationLat || 0,
      destinationLng: tripData.destinationLng || 0,
      duration: tripData.duration || 4,
      preferences: {
        traveler: tripData.traveler || "couple",
        budget: tripData.budget || "moderate",
        stay: tripData.stay || "homestay",
        food: tripData.food || "local",
        transport: tripData.transport || "walk",
        interests: tripData.interests || ["history", "culture"],
      },
      itinerary: tripData.itinerary || {},
      budgetDetails: tripData.budgetDetails || {
        stay: 0,
        food: 0,
        transport: 0,
        activities: 0,
      },
      totalBudget: tripData.totalBudget || 0,
      matchScore: tripData.matchScore || 92,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.trips.push(trip);
    this.save(STORAGE_KEYS.TRIPS, this.trips);

    if (customer) {
      if (!customer.trips) customer.trips = [];
      customer.trips.push(trip.id);
      this.save(STORAGE_KEYS.CUSTOMERS, this.customers);
    }

    return trip;
  }

  updateTrip(id, updates) {
    const trip = this.getTrip(id);
    if (trip) {
      Object.assign(trip, updates);
      trip.updatedAt = new Date().toISOString();
      this.save(STORAGE_KEYS.TRIPS, this.trips);
      return trip;
    }
    return null;
  }

  deleteTrip(id) {
    const trip = this.getTrip(id);
    if (trip) {
      const customer = this.getCustomer(trip.customerId);
      if (customer && customer.trips) {
        customer.trips = customer.trips.filter((t) => t !== id);
        this.save(STORAGE_KEYS.CUSTOMERS, this.customers);
      }
    }
    this.trips = this.trips.filter((t) => t.id !== id);
    this.save(STORAGE_KEYS.TRIPS, this.trips);
    return true;
  }

  // ---------- ANALYTICS ----------
  getStats() {
    const customers = this.customers.length;
    const trips = this.trips.length;
    const destinations = new Set(this.trips.map((t) => t.destination));
    const avgBudget =
      trips > 0
        ? this.trips.reduce((sum, t) => sum + t.totalBudget, 0) / trips
        : 0;
    return {
      totalCustomers: customers,
      totalTrips: trips,
      totalDestinations: destinations.size,
      avgBudget,
    };
  }

  getTopDestinations(limit = 5) {
    const destCount = {};
    this.trips.forEach((trip) => {
      const dest = trip.destination;
      destCount[dest] = (destCount[dest] || 0) + 1;
    });
    return Object.entries(destCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([name, count]) => ({ name, count }));
  }

  getBudgetDistribution() {
    const distribution = { budget: 0, moderate: 0, premium: 0, luxury: 0 };
    this.trips.forEach((trip) => {
      const key = trip.preferences?.budget || "moderate";
      if (distribution[key] !== undefined) distribution[key]++;
    });
    return distribution;
  }

  getStayPreferences() {
    const preferences = {};
    this.trips.forEach((trip) => {
      const key = trip.preferences?.stay || "homestay";
      preferences[key] = (preferences[key] || 0) + 1;
    });
    return preferences;
  }

  getTravelerTypes() {
    const types = {};
    this.trips.forEach((trip) => {
      const key = trip.preferences?.traveler || "couple";
      types[key] = (types[key] || 0) + 1;
    });
    return types;
  }

  generateId(prefix) {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    return `${prefix}_${timestamp}_${random}`;
  }

  exportAllData() {
    return {
      version: DATA_VERSION,
      exportedAt: new Date().toISOString(),
      customers: this.customers,
      trips: this.trips,
      stats: this.getStats(),
    };
  }

  clearAllData() {
    if (
      confirm(
        "Are you sure you want to delete ALL data? This cannot be undone!",
      )
    ) {
      this.customers = [];
      this.trips = [];
      this.save(STORAGE_KEYS.CUSTOMERS, []);
      this.save(STORAGE_KEYS.TRIPS, []);
      this.save(STORAGE_KEYS.SESSIONS, []);
      return true;
    }
    return false;
  }
}

// ---------- GLOBAL INSTANCE ----------
const dataStore = new DataStore();

// ---------- EXPORT FUNCTIONS ----------
function getCustomerCount() {
  return dataStore.customers.length;
}
function getTripCount() {
  return dataStore.trips.length;
}
function getAllCustomers() {
  return dataStore.getCustomers();
}
function getAllTrips() {
  return dataStore.getTrips();
}
function getCustomer(id) {
  return dataStore.getCustomer(id);
}
function getTrip(id) {
  return dataStore.getTrip(id);
}
function addCustomer(name, email, phone = "") {
  return dataStore.addCustomer({ name, email, phone });
}
function addTrip(tripData) {
  return dataStore.addTrip(tripData);
}
function getStats() {
  return dataStore.getStats();
}
function getTopDestinations(limit = 5) {
  return dataStore.getTopDestinations(limit);
}
function getBudgetDistribution() {
  return dataStore.getBudgetDistribution();
}
function getStayPreferences() {
  return dataStore.getStayPreferences();
}
function getTravelerTypes() {
  return dataStore.getTravelerTypes();
}

function exportAllData() {
  const data = dataStore.exportAllData();
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `travelmate_data_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function clearAllData() {
  if (dataStore.clearAllData()) location.reload();
}
