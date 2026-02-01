let map;

function initMap() {
  map = new google.maps.Map(document.getElementById("map"), {
    center: { lat: 34.4763, lng: 74.6616 },
    zoom: 8,
    mapTypeId: "roadmap"
  });

  const alertBox = document.getElementById("alertBox");

  // Load GeoJSON landslide points
  map.data.loadGeoJson("./Landslide_Points.geojson", null, function(features) {
    alertBox.innerText = features.length + " landslide locations loaded";
  });

  // Style points by risk level
  map.data.setStyle((feature) => {
    const risk = feature.getProperty("RiskLevel");
    let color = "green";
    if (risk === "Critical") color = "red";
    else if (risk === "Warning") color = "orange";

    return {
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 7,
        fillColor: color,
        fillOpacity: 0.9,
        strokeWeight: 1,
        strokeColor: "#000"
      }
    };
  });

  // Info window on click
  const infoWindow = new google.maps.InfoWindow();
  map.data.addListener("click", (event) => {
    const risk = event.feature.getProperty("RiskLevel");
    const coords = event.feature.getGeometry().get();

    infoWindow.setContent(`
      <strong>Landslide Risk:</strong> ${risk}<br>
      <button onclick="window.open('https://www.google.com/maps/dir/?api=1&destination=${coords.lat()},${coords.lng()}', '_blank')">
        Navigate
      </button>
    `);
    infoWindow.setPosition(event.latLng);
    infoWindow.open(map);
  });

  // Detect user location
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const userLocation = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        };
        map.setCenter(userLocation); // center map
        checkNearbyHazards(userLocation);
      },
      () => {
        alert("Could not detect your location. Enable location for hazard alerts.");
      }
    );
  } else {
    alert("Geolocation is not supported by your browser.");
  }
}

// Check for nearby critical landslides
function checkNearbyHazards(userLocation) {
  const radius = 500; // meters
  let hazardNearby = false;

  map.data.forEach((feature) => {
    const risk = feature.getProperty("RiskLevel");
    const coords = feature.getGeometry().get();
    const distance = google.maps.geometry.spherical.computeDistanceBetween(
      new google.maps.LatLng(userLocation.lat, userLocation.lng),
      coords
    );

    if (distance <= radius && risk === "Critical") {
      hazardNearby = true;
    }
  });

  const alertBox = document.getElementById("alertBox");
  if (hazardNearby) {
    alertBox.innerText = "⚠️ Critical landslide ahead! Drive slowly!";
    alertBox.style.backgroundColor = "red";
    alertBox.style.color = "white";

    // Optional: voice alert
    const msg = new SpeechSynthesisUtterance("Critical landslide ahead! Drive slowly!");
    window.speechSynthesis.speak(msg);
  } else {
    alertBox.innerText = "No nearby landslides detected.";
    alertBox.style.backgroundColor = "white";
    alertBox.style.color = "black";
  }
}
