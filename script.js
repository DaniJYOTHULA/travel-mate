// ============================================================
// TRAVELMATE - Shared JavaScript
// ============================================================

// ---------- NAVIGATION ----------
document.addEventListener("DOMContentLoaded", function () {
  // Hamburger menu
  const hamburger = document.getElementById("hamburger");
  const navMenu = document.getElementById("navMenu");
  if (hamburger && navMenu) {
    hamburger.addEventListener("click", function () {
      navMenu.classList.toggle("active");
    });
  }

  updateCustomerCount();
  loadFeaturedDestinations();

  if (document.getElementById("plannerSearch")) initPlanner();
  if (document.getElementById("dashTotalCustomers")) initDashboard();
  if (document.getElementById("fullMap")) initFullMap();
});

// ---------- UPDATE CUSTOMER COUNT ----------
function updateCustomerCount() {
  const count = getCustomerCount();
  document.querySelectorAll("#customerCount").forEach((el) => {
    el.textContent = `👤 ${count} Customers`;
  });
}

// ---------- FEATURED DESTINATIONS ----------
const featuredDestinations = [
  { id: "hyderabad", name: "Hyderabad", country: "India", emoji: "🇮🇳" },
  { id: "goa", name: "Goa", country: "India", emoji: "🇮🇳" },
  { id: "bangkok", name: "Bangkok", country: "Thailand", emoji: "🇹🇭" },
  { id: "bali", name: "Bali", country: "Indonesia", emoji: "🇮🇩" },
  { id: "tokyo", name: "Tokyo", country: "Japan", emoji: "🇯🇵" },
  { id: "paris", name: "Paris", country: "France", emoji: "🇫🇷" },
  { id: "dubai", name: "Dubai", country: "UAE", emoji: "🇦🇪" },
  { id: "singapore", name: "Singapore", country: "Singapore", emoji: "🇸🇬" },
];

function loadFeaturedDestinations() {
  const grid = document.getElementById("featuredGrid");
  if (!grid) return;
  grid.innerHTML = featuredDestinations
    .map(
      (d) => `
        <div class="dest-card" onclick="location.href='planner.html?dest=${d.id}'">
            <span class="emoji">${d.emoji}</span>
            <div class="name">${d.name}</div>
            <div class="country">${d.country}</div>
        </div>
    `,
    )
    .join("");
}

// ---------- DESTINATIONS PAGE ----------
function filterDestinations() {
  const grid = document.getElementById("destinationsGrid");
  if (!grid) return;
  const search =
    document.getElementById("destSearch")?.value?.toLowerCase() || "";
  const continent = document.getElementById("continentFilter")?.value || "all";

  const filtered = allDestinations.filter((d) => {
    const matchSearch =
      d.name.toLowerCase().includes(search) ||
      d.country.toLowerCase().includes(search);
    const matchContinent = continent === "all" || d.continent === continent;
    return matchSearch && matchContinent;
  });

  grid.innerHTML = filtered
    .map(
      (d) => `
        <div class="dest-card" onclick="location.href='planner.html?dest=${d.id}'">
            <span class="emoji">${d.emoji}</span>
            <div class="name">${d.name}</div>
            <div class="country">${d.country}</div>
        </div>
    `,
    )
    .join("");
}

const allDestinations = [
  {
    id: "hyderabad",
    name: "Hyderabad",
    country: "India",
    emoji: "🇮🇳",
    continent: "Asia",
  },
  { id: "goa", name: "Goa", country: "India", emoji: "🇮🇳", continent: "Asia" },
  {
    id: "bangkok",
    name: "Bangkok",
    country: "Thailand",
    emoji: "🇹🇭",
    continent: "Asia",
  },
  {
    id: "bali",
    name: "Bali",
    country: "Indonesia",
    emoji: "🇮🇩",
    continent: "Asia",
  },
  {
    id: "tokyo",
    name: "Tokyo",
    country: "Japan",
    emoji: "🇯🇵",
    continent: "Asia",
  },
  {
    id: "paris",
    name: "Paris",
    country: "France",
    emoji: "🇫🇷",
    continent: "Europe",
  },
  {
    id: "london",
    name: "London",
    country: "UK",
    emoji: "🇬🇧",
    continent: "Europe",
  },
  {
    id: "rome",
    name: "Rome",
    country: "Italy",
    emoji: "🇮🇹",
    continent: "Europe",
  },
  {
    id: "dubai",
    name: "Dubai",
    country: "UAE",
    emoji: "🇦🇪",
    continent: "Asia",
  },
  {
    id: "singapore",
    name: "Singapore",
    country: "Singapore",
    emoji: "🇸🇬",
    continent: "Asia",
  },
  {
    id: "newyork",
    name: "New York",
    country: "USA",
    emoji: "🇺🇸",
    continent: "North America",
  },
  {
    id: "sydney",
    name: "Sydney",
    country: "Australia",
    emoji: "🇦🇺",
    continent: "Oceania",
  },
];

// ---------- PLANNER ----------
function initPlanner() {
  const searchInput = document.getElementById("plannerSearch");
  const resultsContainer = document.getElementById("plannerSearchResults");
  const generateBtn = document.getElementById("generatePlanBtn");
  const saveBtn = document.getElementById("saveTripBtn");

  if (!searchInput) return;

  let searchTimeout;
  searchInput.addEventListener("input", function (e) {
    const query = e.target.value.trim();
    clearTimeout(searchTimeout);
    if (query.length < 2) {
      resultsContainer.classList.remove("active");
      return;
    }
    resultsContainer.innerHTML = `<div class="search-loading"><span class="spinner-small"></span> Searching...</div>`;
    resultsContainer.classList.add("active");
    searchTimeout = setTimeout(() => {
      const results = allDestinations.filter(
        (d) =>
          d.name.toLowerCase().includes(query.toLowerCase()) ||
          d.country.toLowerCase().includes(query.toLowerCase()),
      );
      renderSearchResults(results, resultsContainer);
    }, 300);
  });

  document.addEventListener("click", function (e) {
    if (!e.target.closest(".search-container"))
      resultsContainer.classList.remove("active");
  });

  if (generateBtn) generateBtn.addEventListener("click", generatePlan);
  if (saveBtn) saveBtn.addEventListener("click", saveTrip);
}

function renderSearchResults(results, container) {
  if (!results || results.length === 0) {
    container.innerHTML = `<div class="no-results">No destinations found.</div>`;
    container.classList.add("active");
    return;
  }
  container.innerHTML = results
    .map(
      (result) => `
        <div class="search-result-item" data-id="${result.id}" data-name="${result.name}" data-country="${result.country}">
            <span class="emoji">📍</span>
            <div class="info">
                <span class="name">${result.name}</span>
                <span class="country">${result.country}</span>
            </div>
        </div>
    `,
    )
    .join("");
  container.classList.add("active");
  container.querySelectorAll(".search-result-item").forEach((item) => {
    item.addEventListener("click", function () {
      document.getElementById("plannerSearch").value =
        `${this.dataset.name}, ${this.dataset.country}`;
      container.classList.remove("active");
      window.selectedDestination = {
        id: this.dataset.id,
        name: this.dataset.name,
        country: this.dataset.country,
      };
    });
  });
}

function generatePlan() {
  const name = document.getElementById("customerName")?.value;
  const email = document.getElementById("customerEmail")?.value;
  if (!name || !email) {
    alert("Please enter your name and email.");
    return;
  }
  if (!window.selectedDestination) {
    alert("Please search and select a destination.");
    return;
  }

  const loading = document.getElementById("plannerLoading");
  const results = document.getElementById("itineraryResults");
  loading.style.display = "block";
  results.style.display = "none";

  setTimeout(() => {
    loading.style.display = "none";
    results.style.display = "block";
    const preferences = {
      traveler: document.getElementById("plannerTraveler").value,
      budget: document.getElementById("plannerBudget").value,
      stay: document.getElementById("plannerStay").value,
      food: document.getElementById("plannerFood").value,
      transport: document.getElementById("plannerTransport").value,
      duration: parseInt(document.getElementById("plannerDuration").value),
      interests: getSelectedInterests(),
    };
    const destination = window.selectedDestination;
    window.currentTrip = {
      customerName: name,
      customerEmail: email,
      customerPhone: document.getElementById("customerPhone")?.value || "",
      destination: destination.name,
      destinationLat: 0,
      destinationLng: 0,
      duration: preferences.duration,
      traveler: preferences.traveler,
      budget: preferences.budget,
      stay: preferences.stay,
      food: preferences.food,
      transport: preferences.transport,
      interests: preferences.interests,
      itinerary: generateItinerary(destination, preferences),
      budgetDetails: generateBudget(preferences),
      totalBudget: generateBudget(preferences).total,
      matchScore: 92 + Math.floor(Math.random() * 5),
    };
    renderItinerary(window.currentTrip);
  }, 2000);
}

function getSelectedInterests() {
  const checkboxes = document.querySelectorAll(
    '.interests-grid input[type="checkbox"]',
  );
  const interests = [];
  checkboxes.forEach((cb) => {
    if (cb.checked) interests.push(cb.value);
  });
  return interests;
}

function generateItinerary(destination, preferences) {
  const days = preferences.duration;
  const itinerary = [];
  for (let i = 1; i <= days; i++) {
    const activities = [];
    if (i === 1) {
      activities.push("🛬 Arrival & Check-in");
      activities.push(`📍 Explore ${destination.name} City Center`);
      activities.push("🍛 Local Dinner Experience");
    } else if (i === days) {
      activities.push("📍 Last Minute Sightseeing");
      activities.push("🛍️ Shopping & Souvenirs");
      activities.push("🛫 Departure");
    } else {
      activities.push(`📍 ${destination.name} Heritage Tour`);
      activities.push("🍽️ Local Cuisine Lunch");
      activities.push("🌅 Sunset Viewing");
    }
    itinerary.push({ day: `Day ${i}`, activities });
  }
  return itinerary;
}

function generateBudget(preferences) {
  const baseStay =
    preferences.stay === "luxury"
      ? 8000
      : preferences.stay === "premium"
        ? 6000
        : 4000;
  const baseFood =
    preferences.food === "fine"
      ? 3500
      : preferences.food === "nonveg"
        ? 3000
        : 2500;
  const baseTransport = preferences.transport === "drive" ? 1500 : 1000;
  const baseActivities = 1200;
  return {
    stay: baseStay,
    food: baseFood,
    transport: baseTransport,
    activities: baseActivities,
    total: baseStay + baseFood + baseTransport + baseActivities,
  };
}

function renderItinerary(trip) {
  const stayContainer = document.getElementById("resultStay");
  if (stayContainer) {
    stayContainer.innerHTML = `
            <div class="card">
                <div class="flex-between">
                    <h4>🏠 Recommended Stay in ${trip.destination}</h4>
                    <span class="match-badge">${trip.matchScore}% match</span>
                </div>
                <div class="sub">⭐ 4.8 · ${trip.stay === "luxury" ? "Premium" : "Comfortable"} stay</div>
                <div class="reason">✅ Perfect for your ${trip.traveler} trip</div>
                <div style="font-weight:600; margin-top:0.3rem;">₹${trip.budgetDetails.stay} / ${trip.duration} nights</div>
            </div>
        `;
  }
  const foodContainer = document.getElementById("resultFood");
  if (foodContainer) {
    foodContainer.innerHTML = `
            <div class="card"><h4>🍛 ${trip.food === "local" ? "Local" : trip.food === "vegetarian" ? "Vegetarian" : "Fine"} Dining</h4><div class="sub">⭐ 4.6 · ₹₹ · Local cuisine</div><div class="reason">✅ Authentic ${trip.destination} food experience</div></div>
            <div class="card"><h4>🥘 Street Food Experience</h4><div class="sub">⭐ 4.4 · ₹ · Local markets</div><div class="reason">✅ Budget friendly, local vibe</div></div>
        `;
  }
  const dayContainer = document.getElementById("resultDayPlans");
  if (dayContainer && trip.itinerary) {
    dayContainer.innerHTML = trip.itinerary
      .map(
        (day) => `
            <div class="day-plan"><h5>📅 ${day.day}</h5><ul>${day.activities.map((a) => `<li>${a}</li>`).join("")}</ul></div>
        `,
      )
      .join("");
  }
  const transportContainer = document.getElementById("resultTransport");
  if (transportContainer) {
    transportContainer.innerHTML = `
            <div class="transport-step">🏠 Stay → Attractions: <strong>${trip.transport === "walk" ? "Walking" : trip.transport === "drive" ? "Drive" : "Public transport"}</strong> (15-25 min)</div>
            <div class="transport-step">📍 Local travel: <strong>${trip.transport === "walk" ? "Walking recommended" : "Convenient transport"}</strong></div>
        `;
  }
  const budgetContainer = document.getElementById("resultBudget");
  if (budgetContainer) {
    const b = trip.budgetDetails;
    budgetContainer.innerHTML = `
            <div class="budget-row"><span>🏠 Stay (${trip.duration} nights)</span> <span>₹${b.stay.toLocaleString()}</span></div>
            <div class="budget-row"><span>🍛 Food (${trip.duration} days)</span> <span>₹${b.food.toLocaleString()}</span></div>
            <div class="budget-row"><span>🚍 Transport</span> <span>₹${b.transport.toLocaleString()}</span></div>
            <div class="budget-row"><span>🎟️ Activities</span> <span>₹${b.activities.toLocaleString()}</span></div>
            <div class="flex-between" style="margin-top:0.8rem;"><span style="font-weight:600;">Total</span><span class="total-budget">₹${b.total.toLocaleString()}</span></div>
            <div style="font-size:0.9rem; color:#4a4a62; margin-top:0.8rem;">✅ Within your budget · balanced for comfort & experience</div>
        `;
  }
  const matchElement = document.getElementById("resultMatch");
  if (matchElement) matchElement.textContent = `${trip.matchScore}% match`;
  const whyContainer = document.getElementById("resultWhy");
  if (whyContainer) {
    whyContainer.innerHTML = `
            <li>✅ Perfect stay for your ${trip.traveler} trip</li>
            <li>✅ Food matches your ${trip.food} preference</li>
            <li>✅ ${trip.destination} has amazing attractions</li>
            <li>✅ Transport optimized for ${trip.transport}</li>
            <li>✅ Total ₹${trip.totalBudget.toLocaleString()} · great value</li>
        `;
  }
  document
    .getElementById("itineraryResults")
    .scrollIntoView({ behavior: "smooth" });
}

function saveTrip() {
  if (!window.currentTrip) {
    alert("Please generate a plan first.");
    return;
  }
  const trip = window.currentTrip;
  const savedTrip = addTrip({
    customerName: trip.customerName,
    customerEmail: trip.customerEmail,
    customerPhone: trip.customerPhone,
    destination: trip.destination,
    destinationLat: trip.destinationLat,
    destinationLng: trip.destinationLng,
    duration: trip.duration,
    traveler: trip.traveler,
    budget: trip.budget,
    stay: trip.stay,
    food: trip.food,
    transport: trip.transport,
    interests: trip.interests,
    itinerary: trip.itinerary,
    budgetDetails: trip.budgetDetails,
    totalBudget: trip.totalBudget,
    matchScore: trip.matchScore,
  });
  alert(
    `✅ Trip saved successfully!\nTrip ID: ${savedTrip.id}\nCustomer: ${savedTrip.customerName}`,
  );
  updateCustomerCount();
}

// ---------- DASHBOARD ----------
function initDashboard() {
  const stats = getStats();
  document.getElementById("dashTotalCustomers").textContent =
    stats.totalCustomers;
  document.getElementById("dashTotalTrips").textContent = stats.totalTrips;
  document.getElementById("dashTotalDestinations").textContent =
    stats.totalDestinations;
  document.getElementById("dashAvgBudget").textContent =
    `₹${Math.round(stats.avgBudget).toLocaleString()}`;
  loadCustomers();
  loadTrips();
  loadAnalytics();
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      document
        .querySelectorAll(".tab-btn")
        .forEach((b) => b.classList.remove("active"));
      this.classList.add("active");
      document
        .querySelectorAll(".tab-content")
        .forEach((t) => t.classList.remove("active"));
      document
        .getElementById(`tab-${this.dataset.tab}`)
        .classList.add("active");
    });
  });
}

function loadCustomers() {
  const tbody = document.getElementById("customerTableBody");
  const customers = getAllCustomers();
  if (!customers || customers.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="7" style="text-align:center; padding:2rem; color:#6b6b83;">No customers yet</td></tr>';
    return;
  }
  tbody.innerHTML = customers
    .map(
      (c) => `
        <tr>
            <td>${c.id}</td>
            <td><strong>${c.name}</strong></td>
            <td>${c.email}</td>
            <td>${c.phone || "-"}</td>
            <td>${c.trips?.length || 0}</td>
            <td>${new Date(c.createdAt).toLocaleDateString()}</td>
            <td>
                <button onclick="viewCustomer('${c.id}')" class="btn-small">👁️</button>
                <button onclick="deleteCustomer('${c.id}')" class="btn-small btn-danger">🗑️</button>
            </td>
        </tr>
    `,
    )
    .join("");
}

function loadTrips() {
  const tbody = document.getElementById("tripTableBody");
  const trips = getAllTrips();
  if (!trips || trips.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="7" style="text-align:center; padding:2rem; color:#6b6b83;">No trips saved yet</td></tr>';
    return;
  }
  tbody.innerHTML = trips
    .map(
      (t) => `
        <tr>
            <td>${t.id}</td>
            <td>${t.customerName}</td>
            <td>${t.destination}</td>
            <td>${t.duration} days</td>
            <td>₹${t.totalBudget.toLocaleString()}</td>
            <td>${new Date(t.createdAt).toLocaleDateString()}</td>
            <td>
                <button onclick="viewTrip('${t.id}')" class="btn-small">👁️</button>
                <button onclick="deleteTrip('${t.id}')" class="btn-small btn-danger">🗑️</button>
            </td>
        </tr>
    `,
    )
    .join("");
}

function loadAnalytics() {
  const topDests = getTopDestinations();
  const destList = document.getElementById("topDestinations");
  if (destList)
    destList.innerHTML = topDests
      .map(
        (d) =>
          `<li><span>${d.name}</span> <span class="count">${d.count} trips</span></li>`,
      )
      .join("");

  const budgetDist = getBudgetDistribution();
  const budgetList = document.getElementById("budgetDistribution");
  if (budgetList)
    budgetList.innerHTML = Object.entries(budgetDist)
      .map(
        ([k, v]) =>
          `<li><span>${k.charAt(0).toUpperCase() + k.slice(1)}</span> <span class="count">${v} trips</span></li>`,
      )
      .join("");

  const stayPrefs = getStayPreferences();
  const stayList = document.getElementById("stayPreferences");
  if (stayList)
    stayList.innerHTML = Object.entries(stayPrefs)
      .map(
        ([k, v]) =>
          `<li><span>${k.charAt(0).toUpperCase() + k.slice(1)}</span> <span class="count">${v} trips</span></li>`,
      )
      .join("");

  const travelerTypes = getTravelerTypes();
  const travelerList = document.getElementById("travelerTypes");
  if (travelerList)
    travelerList.innerHTML = Object.entries(travelerTypes)
      .map(
        ([k, v]) =>
          `<li><span>${k.charAt(0).toUpperCase() + k.slice(1)}</span> <span class="count">${v} trips</span></li>`,
      )
      .join("");
}

function viewCustomer(id) {
  alert(`Viewing customer: ${id}`);
  console.log("Customer:", getCustomer(id));
}
function deleteCustomer(id) {
  if (confirm(`Delete customer ${id} and all their trips?`)) {
    dataStore.deleteCustomer(id);
    loadCustomers();
    loadTrips();
    loadAnalytics();
    updateCustomerCount();
  }
}
function viewTrip(id) {
  alert(`Viewing trip: ${id}`);
  console.log("Trip:", getTrip(id));
}
function deleteTrip(id) {
  if (confirm(`Delete trip ${id}?`)) {
    dataStore.deleteTrip(id);
    loadTrips();
    loadAnalytics();
    updateCustomerCount();
  }
}

// ---------- MAPS ----------
let fullMap = null;
let fullMapMarker = null;

function initFullMap() {
  const container = document.getElementById("fullMap");
  if (!container) return;
  fullMap = L.map("fullMap", {
    center: [17.385, 78.4867],
    zoom: 12,
    zoomControl: true,
  });
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(fullMap);
  fullMap.on("click", onMapClick);
}

function searchPlace() {
  const query = document.getElementById("mapSearch")?.value;
  if (!query) return;
  const found = allDestinations.find((d) =>
    d.name.toLowerCase().includes(query.toLowerCase()),
  );
  if (found) {
    // Use Geoapify geocoding or just zoom to approximate location
    if (fullMap) {
      fullMap.setView([17.385, 78.4867], 10);
      if (fullMapMarker) fullMap.removeLayer(fullMapMarker);
      fullMapMarker = L.marker([17.385, 78.4867])
        .addTo(fullMap)
        .bindPopup(`<strong>${found.name}</strong><br>${found.country}`)
        .openPopup();
      document.getElementById("mapInfo").style.display = "block";
      document.getElementById("placeInfoText").textContent =
        `📍 ${found.name}, ${found.country}`;
    }
  } else {
    alert("Destination not found. Please try another search.");
  }
}

function showCurrentLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (fullMap) {
          fullMap.setView([pos.coords.latitude, pos.coords.longitude], 15);
          if (fullMapMarker) fullMap.removeLayer(fullMapMarker);
          fullMapMarker = L.marker([pos.coords.latitude, pos.coords.longitude])
            .addTo(fullMap)
            .bindPopup("<strong>📍 Your Location</strong>")
            .openPopup();
          document.getElementById("mapInfo").style.display = "block";
          document.getElementById("placeInfoText").textContent =
            `📍 Your Current Location`;
        }
      },
      () => alert("Unable to get your location."),
    );
  } else {
    alert("Geolocation is not supported by your browser.");
  }
}

function resetMap() {
  if (fullMap) {
    fullMap.setView([17.385, 78.4867], 12);
    if (fullMapMarker) fullMap.removeLayer(fullMapMarker);
    document.getElementById("mapInfo").style.display = "none";
    document.getElementById("mapSearch").value = "";
  }
}

function onMapClick(e) {
  document.getElementById("mapInfo").style.display = "block";
  document.getElementById("placeInfoText").innerHTML = `
        📍 Latitude: ${e.latlng.lat.toFixed(4)}<br>
        📍 Longitude: ${e.latlng.lng.toFixed(4)}
    `;
}
