// js/admin.js
import { auth, db } from "./firebase-config.js";
import { createUserWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/9.24.0/firebase-auth.js";
import { setDoc, doc, collection, getDocs } from "https://www.gstatic.com/firebasejs/9.24.0/firebase-firestore.js";

document.getElementById("btn-create-driver").addEventListener("click", async () => {
  const name = document.getElementById("drv-name").value.trim();
  const email = document.getElementById("drv-email").value.trim();
  const pass = document.getElementById("drv-pass").value;

  if (!email || !pass) return alert("Email & password needed");

  try {
    const newUser = await createUserWithEmailAndPassword(auth, email, pass);
    const uid = newUser.user.uid;
    await setDoc(doc(db, "users", uid), { 
        name, email, role: "driver", createdAt: new Date().toISOString() 
    });
    alert("Driver created: " + email);
  } catch (err) {
    console.error(err);
    alert("Error: " + err.message);
  }
});

async function loadBuses() {
  const ul = document.getElementById("buses-list");
  ul.innerHTML = "Loading...";
  
  try {
      const snap = await getDocs(collection(db, "buses"));
      ul.innerHTML = "";
      snap.forEach(d => {
        const data = d.data();
        const li = document.createElement("li");
        li.innerHTML = `
            <span><strong>${data.busNumber}</strong> (${data.from} -> ${data.to})</span>
            <span>${data.status || "N/A"}</span>
        `;
        ul.appendChild(li);
      });
  } catch(e) {
      ul.innerHTML = "Error loading buses (Check permissions)";
  }
}

document.getElementById("btn-logout").addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "auth.html";
});

loadBuses();