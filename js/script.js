const PRESETS = {
    rain: {
        precip: 18.5,
        tempMax: 27.0,
        tempMin: 22.5,
        wind: 5.4
    },
    sun: {
        precip: 0.0,
        tempMax: 33.5,
        tempMin: 24.0,
        wind: 3.2
    },
    drizzle: {
        precip: 2.4,
        tempMax: 26.0,
        tempMin: 22.0,
        wind: 2.8
    },
    fog: {
        precip: 0.1,
        tempMax: 23.0,
        tempMin: 20.5,
        wind: 1.2
    }
};

const REGIONAL_HUBS = [
    { city: "Jakarta Pusat", province: "DKI Jakarta", temp: 29, cond: "Cerah Berawan", icon: "fa-solid fa-cloud-sun", precip: "1.2 mm", wind: "3.8 m/s" },
    { city: "Jakarta Selatan", province: "DKI Jakarta", temp: 28, cond: "Berawan", icon: "fa-solid fa-cloud", precip: "2.4 mm", wind: "3.2 m/s" },
    { city: "Jakarta Barat", province: "DKI Jakarta", temp: 30, cond: "Cerah Berawan", icon: "fa-solid fa-cloud-sun", precip: "0.5 mm", wind: "3.5 m/s" },
    { city: "Jakarta Utara", province: "DKI Jakarta", temp: 30, cond: "Cerah", icon: "fa-solid fa-sun", precip: "0.0 mm", wind: "4.6 m/s" },
    { city: "Jakarta Timur", province: "DKI Jakarta", temp: 29, cond: "Berawan", icon: "fa-solid fa-cloud", precip: "1.8 mm", wind: "3.4 m/s" },
    { city: "Bogor Kota", province: "Jawa Barat", temp: 24, cond: "Hujan Sedang", icon: "fa-solid fa-cloud-rain", precip: "15.4 mm", wind: "2.5 m/s" },
    { city: "Kab. Bogor (Cibinong)", province: "Jawa Barat", temp: 26, cond: "Hujan Ringan", icon: "fa-solid fa-cloud-sun-rain", precip: "6.2 mm", wind: "2.8 m/s" },
    { city: "Depok", province: "Jawa Barat", temp: 27, cond: "Hujan Ringan", icon: "fa-solid fa-cloud-sun-rain", precip: "4.2 mm", wind: "3.1 m/s" },
    { city: "Tangerang Kota", province: "Banten", temp: 30, cond: "Cerah Berawan", icon: "fa-solid fa-cloud-sun", precip: "0.0 mm", wind: "4.5 m/s" },
    { city: "Bekasi Kota", province: "Jawa Barat", temp: 31, cond: "Cerah Hangat", icon: "fa-solid fa-sun", precip: "0.0 mm", wind: "4.2 m/s" }
];

let currentUnit = "C";
let isRadarPlaying = true;
let radarAnimationId = null;

document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initClock();
    initPredictionSliders();
    initHourlyForecast("today");
    initRegionalGrid();
    initRadarCanvas();
    initSearchEvents();
    initThemeToggle();
    initUnitToggle();
    initMobileNav();
    applyPrediction();
});

function initTheme() {
    const savedTheme = localStorage.getItem("aerocast_theme") || "day";
    if (savedTheme === "night") {
        document.body.classList.remove("theme-day");
        document.body.classList.add("theme-night");
        const themeBtn = document.getElementById("themeToggle");
        if (themeBtn) themeBtn.innerHTML = '<i class="fa-solid fa-sun text-amber"></i>';
    }
}

function initThemeToggle() {
    const themeBtn = document.getElementById("themeToggle");
    if (!themeBtn) return;

    themeBtn.addEventListener("click", () => {
        const isNight = document.body.classList.contains("theme-night");
        if (isNight) {
            document.body.classList.remove("theme-night");
            document.body.classList.add("theme-day");
            themeBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
            localStorage.setItem("aerocast_theme", "day");
        } else {
            document.body.classList.remove("theme-day");
            document.body.classList.add("theme-night");
            themeBtn.innerHTML = '<i class="fa-solid fa-sun text-amber"></i>';
            localStorage.setItem("aerocast_theme", "night");
        }
    });
}

function initUnitToggle() {
    const unitBtn = document.getElementById("unitToggle");
    if (!unitBtn) return;

    unitBtn.addEventListener("click", () => {
        currentUnit = currentUnit === "C" ? "F" : "C";
        unitBtn.innerHTML = currentUnit === "C" 
            ? '<span class="active">°C</span> / <span>°F</span>'
            : '<span>°C</span> / <span class="active">°F</span>';
        
        updateTemperatureDisplays();
    });
}

function convertTemp(celsius) {
    if (currentUnit === "F") {
        return Math.round((celsius * 9/5) + 32);
    }
    return Math.round(celsius);
}

function updateTemperatureDisplays() {
    const heroTemp = document.getElementById("currentTempBig");
    if (heroTemp) heroTemp.innerHTML = `${convertTemp(29)}<span>°${currentUnit}</span>`;

    const heroTempRange = document.getElementById("heroTempRange");
    if (heroTempRange) heroTempRange.textContent = `${convertTemp(24)}°${currentUnit} - ${convertTemp(31)}°${currentUnit}`;

    initHourlyForecast("today");
    initRegionalGrid();
    applyPrediction();
}

function initMobileNav() {
    const mobileBtn = document.getElementById("mobileMenuBtn");
    const navWrapper = document.querySelector(".nav-menu-wrapper");
    if (!mobileBtn || !navWrapper) return;

    mobileBtn.addEventListener("click", () => {
        navWrapper.classList.toggle("active");
    });

    document.querySelectorAll(".nav-menu a").forEach(a => {
        a.addEventListener("click", () => {
            navWrapper.classList.remove("active");
        });
    });
}

function initClock() {
    const clockEl = document.getElementById("liveClock");
    function update() {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        if (clockEl) clockEl.textContent = `${hours}:${minutes} WIB`;
    }
    update();
    setInterval(update, 10000);
}

function initPredictionSliders() {
    const inPrecip = document.getElementById("inputPrecip");
    const inTempMax = document.getElementById("inputTempMax");
    const inTempMin = document.getElementById("inputTempMin");
    const inWind = document.getElementById("inputWind");
    const btnPredict = document.getElementById("btnRunPrediction");

    const badgePrecip = document.getElementById("valPrecipBadge");
    const badgeTempMax = document.getElementById("valTempMaxBadge");
    const badgeTempMin = document.getElementById("valTempMinBadge");
    const badgeWind = document.getElementById("valWindBadge");

    function syncBadges() {
        if (badgePrecip) badgePrecip.textContent = `${parseFloat(inPrecip.value).toFixed(1)} mm`;
        if (badgeTempMax) badgeTempMax.textContent = `${parseFloat(inTempMax.value).toFixed(1)} °C`;
        if (badgeTempMin) badgeTempMin.textContent = `${parseFloat(inTempMin.value).toFixed(1)} °C`;
        if (badgeWind) badgeWind.textContent = `${parseFloat(inWind.value).toFixed(1)} m/s`;
    }

    [inPrecip, inTempMax, inTempMin, inWind].forEach(slider => {
        if (slider) {
            slider.addEventListener("input", () => {
                if (parseFloat(inTempMin.value) > parseFloat(inTempMax.value)) {
                    inTempMax.value = inTempMin.value;
                }
                syncBadges();
                applyPrediction();
            });
        }
    });

    if (btnPredict) {
        btnPredict.addEventListener("click", () => {
            applyPrediction(true);
        });
    }

    const presetButtons = document.querySelectorAll(".preset-buttons-bar .pill-btn");
    presetButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            presetButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            applyPreset(btn.dataset.preset);
        });
    });

    syncBadges();
}

window.applyPreset = function(presetKey) {
    const preset = PRESETS[presetKey];
    if (!preset) return;

    const inPrecip = document.getElementById("inputPrecip");
    const inTempMax = document.getElementById("inputTempMax");
    const inTempMin = document.getElementById("inputTempMin");
    const inWind = document.getElementById("inputWind");

    if (inPrecip) inPrecip.value = preset.precip;
    if (inTempMax) inTempMax.value = preset.tempMax;
    if (inTempMin) inTempMin.value = preset.tempMin;
    if (inWind) inWind.value = preset.wind;

    const badgePrecip = document.getElementById("valPrecipBadge");
    const badgeTempMax = document.getElementById("valTempMaxBadge");
    const badgeTempMin = document.getElementById("valTempMinBadge");
    const badgeWind = document.getElementById("valWindBadge");

    if (badgePrecip) badgePrecip.textContent = `${preset.precip.toFixed(1)} mm`;
    if (badgeTempMax) badgeTempMax.textContent = `${preset.tempMax.toFixed(1)} °C`;
    if (badgeTempMin) badgeTempMin.textContent = `${preset.tempMin.toFixed(1)} °C`;
    if (badgeWind) badgeWind.textContent = `${preset.wind.toFixed(1)} m/s`;

    applyPrediction(true);
};

function classifyWeather(precip, tempMax, tempMin, wind) {
    let result = {
        label: "Cerah (Sun)",
        icon: "fa-solid fa-sun",
        avatarClass: "avatar-sun",
        subtitle: "Presipitasi minim dengan paparan sinar matahari stabil",
        confidence: "98.2%",
        riskClass: "alert-safe",
        riskTitle: "Kondisi Sangat Aman & Cerah",
        riskDesc: "Cuaca bersahabat untuk seluruh agenda luar ruangan, olahraga, dan perjalanan.",
        chips: [
            { text: "Aktivitas Outdoor Aman", type: "chip-yes", icon: "fa-solid fa-person-running" },
            { text: "Piknik & Rekreasi", type: "chip-yes", icon: "fa-solid fa-sun" },
            { text: "Gunakan Sunscreen", type: "chip-warn", icon: "fa-solid fa-shield" }
        ]
    };

    if (precip >= 5.0) {
        result = {
            label: "Hujan (Rain)",
            icon: "fa-solid fa-cloud-showers-heavy",
            avatarClass: "avatar-rain",
            subtitle: "Presipitasi tinggi dengan kelembapan udara jenuh",
            confidence: "96.8%",
            riskClass: "alert-danger",
            riskTitle: "Peluang Hujan Tinggi",
            riskDesc: "Intensitas hujan dapat membasahi jalanan. Siapkan payung atau jas hujan saat keluar rumah.",
            chips: [
                { text: "Sedia Payung / Jas Hujan", type: "chip-warn", icon: "fa-solid fa-umbrella" },
                { text: "Waspada Jalan Licin", type: "chip-no", icon: "fa-solid fa-car" },
                { text: "Aktivitas Indoor Disarankan", type: "chip-yes", icon: "fa-solid fa-house" }
            ]
        };
    } else if (precip > 0.3 && precip < 5.0) {
        result = {
            label: "Gerimis (Drizzle)",
            icon: "fa-solid fa-cloud-rain",
            avatarClass: "avatar-drizzle",
            subtitle: "Rintik air ringan berkesinambungan dan suhu sejuk",
            confidence: "94.5%",
            riskClass: "alert-warning",
            riskTitle: "Gerimis Ringan",
            riskDesc: "Udara terasa dingin lembap dengan rintik tipis. Bawa jaket atau payung lipat.",
            chips: [
                { text: "Gunakan Jaket Ringan", type: "chip-yes", icon: "fa-solid fa-shirt" },
                { text: "Sedia Payung Lipat", type: "chip-warn", icon: "fa-solid fa-umbrella" },
                { text: "Perjalanan Lancar", type: "chip-yes", icon: "fa-solid fa-person-walking" }
            ]
        };
    } else if (precip <= 0.3 && (tempMax - tempMin) <= 3.5 && wind <= 2.0) {
        result = {
            label: "Kabut (Fog)",
            icon: "fa-solid fa-smog",
            avatarClass: "avatar-fog",
            subtitle: "Jarak pandang berkurang karena kondensasi uap air rendah",
            confidence: "93.4%",
            riskClass: "alert-warning",
            riskTitle: "Jarak Pandang Menurun",
            riskDesc: "Disarankan menyalakan lampu kabut kendaraan dan menjaga jarak aman saat berkendara.",
            chips: [
                { text: "Nyalakan Lampu Kabut", type: "chip-warn", icon: "fa-solid fa-lightbulb" },
                { text: "Jaga Jarak Kendaraan", type: "chip-warn", icon: "fa-solid fa-car" },
                { text: "Minum Air Hangat", type: "chip-yes", icon: "fa-solid fa-mug-hot" }
            ]
        };
    } else if (tempMax <= 2.0) {
        result = {
            label: "Salju / Beku (Snow)",
            icon: "fa-solid fa-snowflake",
            avatarClass: "avatar-snow",
            subtitle: "Suhu di bawah titik beku dengan potensi presipitasi padat",
            confidence: "97.1%",
            riskClass: "alert-danger",
            riskTitle: "Suhu Sangat Dingin",
            riskDesc: "Gunakan pakaian berlapis tebal dan batasi waktu berada di area terbuka.",
            chips: [
                { text: "Pakaian Tebal Hangat", type: "chip-yes", icon: "fa-solid fa-mitten" },
                { text: "Waspada Jalan Beku", type: "chip-no", icon: "fa-solid fa-triangle-exclamation" }
            ]
        };
    }

    return result;
}

function applyPrediction(animate = false) {
    const inPrecip = document.getElementById("inputPrecip");
    const inTempMax = document.getElementById("inputTempMax");
    const inTempMin = document.getElementById("inputTempMin");
    const inWind = document.getElementById("inputWind");

    if (!inPrecip || !inTempMax || !inTempMin || !inWind) return;

    const p = parseFloat(inPrecip.value) || 0;
    const tMax = parseFloat(inTempMax.value) || 0;
    const tMin = parseFloat(inTempMin.value) || 0;
    const w = parseFloat(inWind.value) || 0;

    const result = classifyWeather(p, tMax, tMin, w);

    const titleEl = document.getElementById("weatherResultTitle");
    const subtitleEl = document.getElementById("weatherResultSubtitle");
    const avatarEl = document.getElementById("weatherResultAvatar");
    const confBadge = document.getElementById("confidenceBadge");
    const meterPercent = document.getElementById("meterPercent");
    const meterFill = document.getElementById("meterFill");

    if (titleEl) titleEl.textContent = result.label;
    if (subtitleEl) subtitleEl.textContent = result.subtitle;
    if (avatarEl) {
        avatarEl.className = `weather-result-avatar ${result.avatarClass}`;
        avatarEl.innerHTML = `<i class="${result.icon}"></i>`;
    }
    if (confBadge) confBadge.innerHTML = `<i class="fa-solid fa-bolt"></i> ${result.confidence} Confidence`;
    if (meterPercent) meterPercent.textContent = result.confidence;
    if (meterFill) meterFill.style.width = result.confidence;

    const outPrecip = document.getElementById("outPrecip");
    const outTempRange = document.getElementById("outTempRange");
    const outWind = document.getElementById("outWind");
    const outRisk = document.getElementById("outRiskLevel");

    if (outPrecip) outPrecip.textContent = `${p.toFixed(1)} mm`;
    if (outTempRange) outTempRange.textContent = `${convertTemp(tMin)}° - ${convertTemp(tMax)}°${currentUnit}`;
    if (outWind) outWind.textContent = `${w.toFixed(1)} m/s (${(w * 3.6).toFixed(1)} km/j)`;
    if (outRisk) outRisk.textContent = p >= 5.0 ? "Tinggi" : (p > 0.3 ? "Sedang" : "Rendah");

    const riskBadge = document.getElementById("riskBadge");
    const rekomDesc = document.getElementById("rekomDesc");
    const chipsContainer = document.getElementById("activityChips");

    if (riskBadge) {
        riskBadge.className = `risk-indicator-pill ${result.riskClass}`;
        riskBadge.innerHTML = `<i class="${result.icon}"></i> <span>${result.riskTitle}</span>`;
    }
    if (rekomDesc) rekomDesc.textContent = result.riskDesc;
    if (chipsContainer) {
        chipsContainer.innerHTML = result.chips.map(c => `
            <span class="activity-chip ${c.type}"><i class="${c.icon}"></i> ${c.text}</span>
        `).join("");
    }

    if (animate) {
        const resultCard = document.getElementById("resultCard");
        if (resultCard) {
            resultCard.style.transform = "scale(0.98)";
            setTimeout(() => resultCard.style.transform = "scale(1)", 150);
        }
    }
}

function initHourlyForecast(range) {
    const list = document.getElementById("hourlyList");
    if (!list) return;

    const hoursData = [
        { time: "Sekarang", temp: 29, icon: "fa-solid fa-cloud-sun text-amber", precip: "0.2 mm", isNow: true },
        { time: "17:00", temp: 28, icon: "fa-solid fa-cloud-sun text-amber", precip: "0.5 mm" },
        { time: "18:00", temp: 27, icon: "fa-solid fa-cloud text-blue", precip: "1.0 mm" },
        { time: "19:00", temp: 26, icon: "fa-solid fa-cloud-moon text-blue", precip: "1.5 mm" },
        { time: "20:00", temp: 26, icon: "fa-solid fa-cloud-moon text-blue", precip: "2.0 mm" },
        { time: "21:00", temp: 25, icon: "fa-solid fa-cloud-showers-heavy text-cyan", precip: "8.5 mm" },
        { time: "22:00", temp: 25, icon: "fa-solid fa-cloud-showers-heavy text-cyan", precip: "12.0 mm" },
        { time: "23:00", temp: 24, icon: "fa-solid fa-cloud-moon text-blue", precip: "4.0 mm" },
        { time: "00:00", temp: 24, icon: "fa-solid fa-moon text-blue", precip: "0.0 mm" },
        { time: "03:00", temp: 23, icon: "fa-solid fa-moon text-blue", precip: "0.0 mm" },
        { time: "06:00", temp: 24, icon: "fa-solid fa-sun text-amber", precip: "0.0 mm" },
        { time: "09:00", temp: 27, icon: "fa-solid fa-sun text-amber", precip: "0.0 mm" },
        { time: "12:00", temp: 31, icon: "fa-solid fa-cloud-sun text-amber", precip: "0.4 mm" },
        { time: "15:00", temp: 30, icon: "fa-solid fa-cloud-bolt text-purple", precip: "16.2 mm" }
    ];

    list.innerHTML = hoursData.map(h => `
        <div class="hour-card ${h.isNow ? 'now' : ''}">
            <div class="hour-time">${h.time}</div>
            <div class="hour-icon"><i class="${h.icon}"></i></div>
            <div class="hour-temp">${convertTemp(h.temp)}°${currentUnit}</div>
            <div class="hour-rain-prob"><i class="fa-solid fa-droplet"></i> ${h.precip}</div>
        </div>
    `).join("");

    const tabBtns = document.querySelectorAll(".tab-btn");
    tabBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            tabBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            initHourlyForecast(btn.dataset.range);
        });
    });
}

function initRegionalGrid() {
    const grid = document.getElementById("regionalGrid");
    if (!grid) return;

    grid.innerHTML = REGIONAL_HUBS.map(hub => `
        <div class="regional-card" onclick="selectCityNowcast('${hub.city}', ${hub.temp}, '${hub.cond}', '${hub.precip}', '${hub.wind}')">
            <div class="reg-top">
                <div>
                    <h4 class="reg-name">${hub.city}</h4>
                    <span class="reg-prov">${hub.province}</span>
                </div>
                <div class="reg-icon"><i class="${hub.icon} text-amber"></i></div>
            </div>
            <div class="reg-temp">${convertTemp(hub.temp)}°${currentUnit}</div>
            <div class="reg-cond">${hub.cond}</div>
            <div class="reg-details">
                <span><i class="fa-solid fa-droplet text-blue"></i> ${hub.precip}</span>
                <span><i class="fa-solid fa-wind text-cyan"></i> ${hub.wind}</span>
            </div>
        </div>
    `).join("");
}

window.selectCityNowcast = function(city, temp, cond, precip, wind) {
    const titleEl = document.getElementById("currentLocTitle");
    const tempEl = document.getElementById("currentTempBig");
    const precipEl = document.getElementById("currentPrecipMetric");
    const windEl = document.getElementById("currentWind");

    if (titleEl) titleEl.textContent = `${city}, Indonesia`;
    if (tempEl) tempEl.innerHTML = `${convertTemp(temp)}<span>°${currentUnit}</span>`;
    if (precipEl) precipEl.textContent = precip;
    if (windEl) windEl.textContent = wind;

    const forecastSection = document.getElementById("forecast");
    if (forecastSection) forecastSection.scrollIntoView({ behavior: "smooth" });
};

function initSearchEvents() {
    const searchInput = document.getElementById("citySearchInput");
    const searchBtn = document.getElementById("btnSearch");
    const tags = document.querySelectorAll(".tag-btn");

    function executeSearch(cityName) {
        if (!cityName.trim()) return;
        const matched = REGIONAL_HUBS.find(h => h.city.toLowerCase().includes(cityName.toLowerCase()));
        if (matched) {
            selectCityNowcast(matched.city, matched.temp, matched.cond, matched.precip, matched.wind);
        } else {
            selectCityNowcast(cityName, 29, "Cerah Berawan", "1.0 mm", "3.5 m/s");
        }
    }

    if (searchBtn && searchInput) {
        searchBtn.addEventListener("click", () => executeSearch(searchInput.value));
        searchInput.addEventListener("keypress", (e) => {
            if (e.key === "Enter") executeSearch(searchInput.value);
        });
    }

    tags.forEach(t => {
        t.addEventListener("click", () => {
            const c = t.dataset.city;
            if (searchInput) searchInput.value = c;
            executeSearch(c);
        });
    });
}

function initRadarCanvas() {
    const canvas = document.getElementById("radarCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let angle = 0;
    const playBtn = document.getElementById("radarPlayToggle");

    const rainClusters = [
        { x: 380, y: 120, radius: 45, intensity: "high" },
        { x: 420, y: 150, radius: 30, intensity: "medium" },
        { x: 180, y: 220, radius: 55, intensity: "low" },
        { x: 230, y: 200, radius: 35, intensity: "medium" },
        { x: 310, y: 80, radius: 25, intensity: "low" }
    ];

    function drawRadar() {
        const width = canvas.width;
        const height = canvas.height;
        const centerX = width / 2;
        const centerY = height / 2;
        const maxRadius = Math.min(centerX, centerY) - 15;

        ctx.clearRect(0, 0, width, height);

        ctx.fillStyle = "#070e1c";
        ctx.fillRect(0, 0, width, height);

        ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
        ctx.lineWidth = 1;
        for (let r = maxRadius / 4; r <= maxRadius; r += maxRadius / 4) {
            ctx.beginPath();
            ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.beginPath();
        ctx.moveTo(centerX - maxRadius, centerY);
        ctx.lineTo(centerX + maxRadius, centerY);
        ctx.moveTo(centerX, centerY - maxRadius);
        ctx.lineTo(centerX, centerY + maxRadius);
        ctx.stroke();

        ctx.fillStyle = "rgba(56, 189, 248, 0.6)";
        ctx.font = "10px 'Space Grotesk', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("U (0°)", centerX, centerY - maxRadius - 6);
        ctx.fillText("S (180°)", centerX, centerY + maxRadius + 6);
        ctx.fillText("T (90°)", centerX + maxRadius + 6, centerY);
        ctx.fillText("B (270°)", centerX - maxRadius - 6, centerY);

        rainClusters.forEach(blob => {
            const grad = ctx.createRadialGradient(blob.x, blob.y, 0, blob.x, blob.y, blob.radius);
            if (blob.intensity === "high") {
                grad.addColorStop(0, "rgba(239, 68, 68, 0.85)");
                grad.addColorStop(0.5, "rgba(234, 179, 8, 0.6)");
                grad.addColorStop(1, "rgba(56, 189, 248, 0)");
            } else if (blob.intensity === "medium") {
                grad.addColorStop(0, "rgba(234, 179, 8, 0.75)");
                grad.addColorStop(0.6, "rgba(16, 185, 129, 0.5)");
                grad.addColorStop(1, "rgba(56, 189, 248, 0)");
            } else {
                grad.addColorStop(0, "rgba(56, 189, 248, 0.6)");
                grad.addColorStop(1, "rgba(56, 189, 248, 0)");
            }

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(blob.x, blob.y, blob.radius, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.save();
        ctx.translate(centerX, centerY);

        const sweepGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, maxRadius);
        sweepGrad.addColorStop(0, "rgba(56, 189, 248, 0.4)");
        sweepGrad.addColorStop(1, "rgba(14, 165, 233, 0.05)");

        ctx.fillStyle = sweepGrad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, maxRadius, angle - 0.45, angle);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(angle) * maxRadius, Math.sin(angle) * maxRadius);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(centerX, centerY, 3, 0, Math.PI * 2);
        ctx.fill();

        if (isRadarPlaying) {
            angle += 0.025;
            if (angle >= Math.PI * 2) angle = 0;
            radarAnimationId = requestAnimationFrame(drawRadar);
        }
    }

    drawRadar();

    if (playBtn) {
        playBtn.addEventListener("click", () => {
            isRadarPlaying = !isRadarPlaying;
            playBtn.innerHTML = isRadarPlaying 
                ? '<i class="fa-solid fa-pause"></i> <span>Jeda Animasi Radar</span>'
                : '<i class="fa-solid fa-play"></i> <span>Lanjutkan Radar</span>';
            if (isRadarPlaying) drawRadar();
        });
    }
}
