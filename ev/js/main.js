// js/app.js
import { db } from "./firebase-config.js";
import { collection, query, getDocs, doc, onSnapshot } from "https://www.gstatic.com/firebasejs/9.24.0/firebase-firestore.js";

let unsubscribe = null;

document.getElementById("btn-search").addEventListener("click", async () => {
  const from = document.getElementById("search-from").value.trim().toLowerCase();
  const to = document.getElementById("search-to").value.trim().toLowerCase();
  const resultsList = document.getElementById("results-list");
  
  resultsList.innerHTML = "<li>Searching...</li>";

  try {
      const q = query(collection(db, "buses"));
      const snap = await getDocs(q);
      resultsList.innerHTML = ""; // clear loading
      let found = 0;

      snap.forEach(d => {
        const data = d.data();
        const dataFrom = data.from ? data.from.toLowerCase() : "";
        const dataTo = data.to ? data.to.toLowerCase() : "";

        // Basic client-side filter (Firestore is case-sensitive by default, this is easier for demos)
        if ((!from || dataFrom.includes(from)) && (!to || dataTo.includes(to))) {
          found++;
          const li = document.createElement("li");
          li.innerHTML = `
            <div>
                <strong>${data.busNumber}</strong><br>
                <small>${data.from} → ${data.to}</small><br>
                <span style="color:${data.status === 'running' ? 'green' : 'grey'}">● ${data.status || 'offline'}</span>
            </div>
            <button data-id="${d.id}" class="btn-track">Track</button>
          `;
          resultsList.appendChild(li);
        }
      });

      if (found === 0) resultsList.innerHTML = "<li>No buses matched your search.</li>";

      document.querySelectorAll(".btn-track").forEach(btn => {
        btn.addEventListener("click", () => startTracking(btn.dataset.id));
      });

  } catch (e) {
      console.error(e);
      resultsList.innerHTML = "<li>Error fetching data. See console.</li>";
  }
});

function startTracking(busId) {
  // Stop previous listener if exists
  if (unsubscribe) unsubscribe();

  document.getElementById("track-card").style.display = "block";
  document.getElementById("track-title").innerText = busId;

  const busDoc = doc(db, "buses", busId);
  
  // Real-time listener
  unsubscribe = onSnapshot(busDoc, (snap) => {
    if (!snap.exists()) return;
    const data = snap.data();
    
    if (data.location) {
      const lat = data.location.lat;
      const lng = data.location.lng;
      document.getElementById("track-loc").innerText = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      document.getElementById("track-eta").innerText = "Live location active";
    } else {
      document.getElementById("track-loc").innerText = "Location not shared yet";
      document.getElementById("track-eta").innerText = "-";
    }
  });
}

document.getElementById("btn-stop-track").addEventListener("click", () => {
  if (unsubscribe) unsubscribe();
  document.getElementById("track-card").style.display = "none";
});