/**
 * Grand Reserve Wine Quality AI Predictor - Logic & Client-Side Inference
 */

// Presets data matching typical wine styles and high-quality profiles
const WINE_PRESETS = {
    "bold-red": {
        "fixed_acidity": 9.2,
        "volatile_acidity": 0.40,
        "citric_acid": 0.45,
        "residual_sugar": 2.2,
        "chlorides": 0.075,
        "free_sulfur_dioxide": 15,
        "total_sulfur_dioxide": 40,
        "density": 0.9968,
        "pH": 3.28,
        "sulphates": 0.74,
        "alcohol": 12.8,
        "is_red": 1.0
    },
    "crisp-white": {
        "fixed_acidity": 6.8,
        "volatile_acidity": 0.24,
        "citric_acid": 0.32,
        "residual_sugar": 1.8,
        "chlorides": 0.040,
        "free_sulfur_dioxide": 32,
        "total_sulfur_dioxide": 112,
        "density": 0.9918,
        "pH": 3.18,
        "sulphates": 0.48,
        "alcohol": 12.0,
        "is_red": 0.0
    },
    "sweet-white": {
        "fixed_acidity": 6.2,
        "volatile_acidity": 0.28,
        "citric_acid": 0.25,
        "residual_sugar": 14.5,
        "chlorides": 0.035,
        "free_sulfur_dioxide": 38,
        "total_sulfur_dioxide": 145,
        "density": 0.9965,
        "pH": 3.12,
        "sulphates": 0.42,
        "alcohol": 9.5,
        "is_red": 0.0
    },
    "award-premium": {
        "fixed_acidity": 8.5,
        "volatile_acidity": 0.26,
        "citric_acid": 0.48,
        "residual_sugar": 2.1,
        "chlorides": 0.048,
        "free_sulfur_dioxide": 28,
        "total_sulfur_dioxide": 85,
        "density": 0.9928,
        "pH": 3.22,
        "sulphates": 0.85,
        "alcohol": 13.8,
        "is_red": 1.0
    },
    "average-table": {
        "fixed_acidity": 7.4,
        "volatile_acidity": 0.58,
        "citric_acid": 0.18,
        "residual_sugar": 2.6,
        "chlorides": 0.088,
        "free_sulfur_dioxide": 22,
        "total_sulfur_dioxide": 85,
        "density": 0.9972,
        "pH": 3.34,
        "sulphates": 0.54,
        "alcohol": 10.0,
        "is_red": 1.0
    }
};

// UI references
const sliders = {};
const sliderValues = {};
let wineTypeInputs;
let modelData = null;

// Initialize when the DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
    // Check if the AI model file is loaded
    if (typeof WINE_MODEL_DATA === "undefined") {
        displayModelLoadError();
        return;
    }
    modelData = WINE_MODEL_DATA;

    // Load sliders list dynamically from model features
    const sliderIds = [
        "fixed_acidity", "volatile_acidity", "citric_acid", "residual_sugar",
        "chlorides", "free_sulfur_dioxide", "total_sulfur_dioxide", "density",
        "pH", "sulphates", "alcohol"
    ];

    sliderIds.forEach(id => {
        sliders[id] = document.getElementById(id);
        sliderValues[id] = document.getElementById(`val-${id}`);
    });

    wineTypeInputs = document.getElementsByName("wine-type");

    // Initialize slider ranges based on training statistics
    setupSliderRanges();

    // Register event listeners
    sliderIds.forEach(id => {
        sliders[id].addEventListener("input", (e) => {
            sliderValues[id].textContent = e.target.value;
            // Remove preset active styling on manual changes
            clearActivePresets();
            updatePrediction();
        });
    });

    // Wine Type toggles
    wineTypeInputs.forEach(input => {
        input.addEventListener("change", (e) => {
            const isRed = e.target.value === "red";
            updateTheme(isRed);
            clearActivePresets();
            updatePrediction();
        });
    });

    // Preset button event listeners
    const presetButtons = document.querySelectorAll(".btn-preset");
    presetButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            presetButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            loadPreset(btn.dataset.preset);
        });
    });

    // Technical Stats Accordion Toggle
    const accordionToggle = document.getElementById("stats-accordion-toggle");
    const accordionContent = document.getElementById("stats-accordion-content");
    const arrowIcon = accordionToggle.querySelector(".arrow-icon");
    
    accordionToggle.addEventListener("click", () => {
        const isHidden = accordionContent.classList.contains("hidden");
        if (isHidden) {
            accordionContent.classList.remove("hidden");
            arrowIcon.style.transform = "rotate(180deg)";
        } else {
            accordionContent.classList.add("hidden");
            arrowIcon.style.transform = "rotate(0deg)";
        }
    });

    // Setup visual components
    renderFeatureImportances();
    populateModelMetadata();
    
    // Set initial preset
    loadPreset("bold-red");
});

function displayModelLoadError() {
    const predScore = document.getElementById("pred-score");
    const qualityLabel = document.getElementById("quality-tier");
    const profileSummary = document.getElementById("wine-profile-summary");
    
    if (predScore) predScore.textContent = "Err";
    if (qualityLabel) {
        qualityLabel.textContent = "Model Loading...";
        qualityLabel.style.color = "var(--danger-color)";
    }
    if (profileSummary) {
        profileSummary.innerHTML = "<span style='color: var(--danger-color)'>Could not locate trained AI model data. Please ensure 'train.py' has run successfully to generate 'model_data.js'.</span>";
    }
}

// Dynamically set slider ranges (min, max, value) from the trained model's dataset statistics
function setupSliderRanges() {
    if (!modelData || !modelData.stats) return;

    for (const key in sliders) {
        const slider = sliders[key];
        const apiName = key.replace("_", " "); // e.g. "fixed_acidity" -> "fixed acidity"
        const stat = modelData.stats[apiName];

        if (stat && slider) {
            // Expand the slider range slightly past min/max for flexibility
            const range = stat.max - stat.min;
            const customMin = Math.max(0, stat.min - (range * 0.05));
            const customMax = stat.max + (range * 0.05);

            // Precision matching
            let step = "0.1";
            if (key === "density") step = "0.0001";
            else if (key === "chlorides") step = "0.001";
            else if (key === "volatile_acidity" || key === "citric_acid" || key === "pH" || key === "sulphates") step = "0.01";

            slider.min = customMin.toFixed(key === "density" ? 4 : (key === "chlorides" ? 3 : 2));
            slider.max = customMax.toFixed(key === "density" ? 4 : (key === "chlorides" ? 3 : 2));
            slider.step = step;
            
            // Set slider label values
            const sliderBox = document.getElementById(`box-${key}`);
            if (sliderBox) {
                const minLbl = sliderBox.querySelector(".min-lbl");
                const maxLbl = sliderBox.querySelector(".max-lbl");
                const meanMarker = sliderBox.querySelector(".mean-marker");
                
                if (minLbl) minLbl.textContent = parseFloat(slider.min).toString();
                if (maxLbl) maxLbl.textContent = parseFloat(slider.max).toString();
                
                // Position average marker
                if (meanMarker) {
                    const percent = ((stat.mean - customMin) / (customMax - customMin)) * 100;
                    meanMarker.style.left = `${percent}%`;
                }
            }
        }
    }
}

// Load a specific wine preset
function loadPreset(presetKey) {
    const preset = WINE_PRESETS[presetKey];
    if (!preset) return;

    // Set toggle
    const isRed = preset.is_red === 1.0;
    document.getElementById("type-red").checked = isRed;
    document.getElementById("type-white").checked = !isRed;
    updateTheme(isRed);

    // Set slider values
    for (const key in sliders) {
        if (preset[key] !== undefined) {
            sliders[key].value = preset[key];
            sliderValues[key].textContent = preset[key];
        }
    }

    updatePrediction();
}

function clearActivePresets() {
    document.querySelectorAll(".btn-preset").forEach(btn => {
        btn.classList.remove("active");
    });
}

function updateTheme(isRed) {
    if (isRed) {
        document.body.className = "wine-theme-red";
        document.querySelector(".logo-icon").textContent = "🍷";
    } else {
        document.body.className = "wine-theme-white";
        document.querySelector(".logo-icon").textContent = "🥂";
    }
}

// Feature importance list rendering using SVGs
function renderFeatureImportances() {
    const container = document.getElementById("importance-container");
    if (!container || !modelData || !modelData.importances) return;

    container.innerHTML = "";

    // Sort importances descending
    const items = Object.entries(modelData.importances)
        .map(([name, val]) => ({ name, val }))
        .sort((a, b) => b.val - a.val);

    const maxImportance = items[0].val;

    items.forEach(item => {
        const percentage = (item.val / maxImportance) * 100;
        const displayName = item.name.charAt(0).toUpperCase() + item.name.slice(1);
        
        const row = document.createElement("div");
        row.className = "importance-item";
        row.innerHTML = `
            <span class="imp-label" title="${displayName}">${displayName}</span>
            <div class="imp-bar-bg">
                <div class="imp-bar-fill" style="width: ${percentage}%"></div>
            </div>
            <span class="imp-percent">${(item.val * 100).toFixed(1)}%</span>
        `;
        container.appendChild(row);
    });
}

// Display model diagnostics
function populateModelMetadata() {
    if (!modelData || !modelData.metrics) return;

    const m = modelData.metrics;
    document.getElementById("meta-samples").textContent = m.num_samples.toLocaleString();
    document.getElementById("meta-r2").textContent = m.r2.toFixed(4);
    document.getElementById("meta-mae").textContent = m.mae.toFixed(4);
    document.getElementById("meta-mse").textContent = m.mse.toFixed(4);
}

/**
 * CLIENT-SIDE MACHINE LEARNING INFERENCE
 * Walks decision trees in the browser at 60fps
 */
function predictTree(tree, nodeIndex, features) {
    const featureIdx = tree.feature[nodeIndex];
    
    // Scikit-learn uses -2 (or TREE_UNDEFINED) for leaf nodes
    if (featureIdx === -2 || featureIdx === undefined) {
        return tree.value[nodeIndex];
    }
    
    const val = features[featureIdx];
    if (val <= tree.threshold[nodeIndex]) {
        return predictTree(tree, tree.children_left[nodeIndex], features);
    } else {
        return predictTree(tree, tree.children_right[nodeIndex], features);
    }
}

function predictForest(model, features) {
    let sum = 0;
    const numTrees = model.trees.length;
    for (let i = 0; i < numTrees; i++) {
        sum += predictTree(model.trees[i], 0, features);
    }
    return sum / numTrees;
}

// Core calculation and interface update
function updatePrediction() {
    if (!modelData) return;

    // Gather features in the exact training array index order
    // Order: fixed acidity, volatile acidity, citric acid, residual sugar, chlorides,
    // free sulfur dioxide, total sulfur dioxide, density, pH, sulphates, alcohol, is_red
    const isRedChecked = document.getElementById("type-red").checked;
    
    const features = [
        parseFloat(sliders["fixed_acidity"].value),
        parseFloat(sliders["volatile_acidity"].value),
        parseFloat(sliders["citric_acid"].value),
        parseFloat(sliders["residual_sugar"].value),
        parseFloat(sliders["chlorides"].value),
        parseFloat(sliders["free_sulfur_dioxide"].value),
        parseFloat(sliders["total_sulfur_dioxide"].value),
        parseFloat(sliders["density"].value),
        parseFloat(sliders["pH"].value),
        parseFloat(sliders["sulphates"].value),
        parseFloat(sliders["alcohol"].value),
        isRedChecked ? 1.0 : 0.0
    ];

    // Compute prediction
    const score = predictForest(modelData, features);
    
    // Bounds clamping for rendering safety (should fall between 3 and 9)
    const clampedScore = Math.max(0, Math.min(10, score));

    // Update UI elements
    updateGauge(clampedScore);
    updateRatingStars(clampedScore);
    updateInsights(features, isRedChecked);
    updateProfileDescription(clampedScore, features, isRedChecked);
}

function updateGauge(score) {
    const scoreText = document.getElementById("pred-score");
    const fillCircle = document.getElementById("gauge-fill-circle");
    
    scoreText.textContent = score.toFixed(2);
    
    // Radius of circle is 40. Circumference is 2 * PI * r = 251.2
    // We want the gauge to fill proportionally. Scale is 0 to 10.
    const maxVal = 10;
    const percent = score / maxVal;
    const offset = 251.2 - (251.2 * percent);
    
    fillCircle.style.strokeDashoffset = offset;
}

function updateRatingStars(score) {
    const starsFill = document.getElementById("stars-fill-element");
    const qualityLabel = document.getElementById("quality-tier");
    
    // Fill rating based on score
    // Quality typically ranges between 3 and 9. Let's map this linearly to stars:
    // A score of 5 is average (2.5 stars), 7 is good (3.5 stars), 9 is outstanding (5 stars).
    // Let's use simple linear percentage from 0 to 10:
    const starPercentage = (score / 10) * 100;
    starsFill.style.width = `${starPercentage}%`;
    
    // Set classification tiers
    if (score >= 7.5) {
        qualityLabel.textContent = "Exceptional Grand Reserve";
        qualityLabel.style.color = "var(--primary-light)";
    } else if (score >= 6.5) {
        qualityLabel.textContent = "Premium Quality";
        qualityLabel.style.color = "var(--success-color)";
    } else if (score >= 5.5) {
        qualityLabel.textContent = "Good Table Wine";
        qualityLabel.style.color = "var(--text-primary)";
    } else if (score >= 4.5) {
        qualityLabel.textContent = "Mediocre / Average";
        qualityLabel.style.color = "var(--warning-color)";
    } else {
        qualityLabel.textContent = "Poor / Faulty";
        qualityLabel.style.color = "var(--danger-color)";
    }
}

// Compare current sliders against average bounds & deviations
function updateInsights(features, isRed) {
    const container = document.getElementById("insights-container");
    if (!container || !modelData || !modelData.stats) return;

    container.innerHTML = "";

    // We'll show insights for the most critical metrics: Alcohol, Volatile Acidity, Sulphates, and Residual Sugar
    const criticalKeys = ["alcohol", "volatile_acidity", "residual_sugar", "sulphates"];
    
    criticalKeys.forEach(key => {
        const apiName = key.replace("_", " ");
        const stats = modelData.stats[apiName];
        
        // Find index of this feature
        const idx = modelData.feature_names.indexOf(apiName);
        const currentVal = features[idx];
        
        let label = "Normal";
        let colorClass = "val-normal";
        let icon = "🟢";
        
        // Define ranges based on Standard Deviations
        const lowerBound = stats.mean - (stats.std * 0.75);
        const upperBound = stats.mean + (stats.std * 0.75);
        
        if (currentVal > upperBound) {
            label = "High";
            colorClass = "val-high";
            icon = "🔴";
            
            // Custom rules for warnings/notes
            if (key === "volatile_acidity") {
                icon = "☣️"; // Vinegar warning
            } else if (key === "alcohol") {
                icon = "🔥"; // Warm/Strong body
            } else if (key === "residual_sugar") {
                icon = "🍭"; // Sweet
            } else if (key === "sulphates") {
                icon = "🧪"; // Higher additives
            }
        } else if (currentVal < lowerBound) {
            label = "Low";
            colorClass = "val-low";
            icon = "🟡";
            
            if (key === "alcohol") {
                icon = "💧"; // Light/Thin body
            } else if (key === "residual_sugar") {
                icon = "🏜️"; // Dry
            }
        }
        
        const displayName = key.split("_").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
        
        const item = document.createElement("div");
        item.className = "insight-item";
        item.innerHTML = `
            <span class="insight-icon">${icon}</span>
            <span class="insight-lbl">${displayName}</span>
            <span class="insight-val ${colorClass}">${label}</span>
        `;
        container.appendChild(item);
    });
}

// Generate organic-sounding sommelier descriptions based on variables
function updateProfileDescription(score, features, isRed) {
    const summaryBox = document.getElementById("wine-profile-summary");
    if (!summaryBox) return;

    // Extract chemical variables to construct descriptions
    const fixedAcidity = features[0];
    const volatileAcidity = features[1];
    const residualSugar = features[3];
    const pH = features[8];
    const alcohol = features[10];

    // Adjective construction
    let sweetness = "bone-dry";
    if (residualSugar > 12) sweetness = "sweet and luscious";
    else if (residualSugar > 4) sweetness = "off-dry and rich";
    else if (residualSugar > 1.5) sweetness = "dry";

    let body = "medium-bodied";
    if (alcohol > 12.8) body = "bold, full-bodied";
    else if (alcohol < 10.0) body = "very light-bodied";

    let freshness = "crisp acidity";
    if (pH < 3.1) freshness = "striking, sharp tartness";
    else if (pH > 3.5) freshness = "soft, flabby structure";
    else if (fixedAcidity > 8.5) freshness = "firm acidity";

    let qualityAdjective = "exhibits characteristics of an everyday table wine";
    if (score >= 7.5) {
        qualityAdjective = "displays outstanding elegance, complexity, and perfect balance. An award-winning caliber!";
    } else if (score >= 6.5) {
        qualityAdjective = "presents high structure, great integration of components, and a refined finish.";
    } else if (score < 4.5) {
        qualityAdjective = "shows significant faults. The chemical properties suggest off-flavors, possibly due to poor fermentation or oxidation.";
    }

    // Specific faults detection
    let warningNote = "";
    if (volatileAcidity > 0.8) {
        warningNote = " <strong style='color: var(--danger-color)'>Warning:</strong> High volatile acidity detected, which will impart a sharp, vinegar-like taste.";
    } else if (volatileAcidity < 0.25 && isRed) {
        warningNote = " Exceptionally clean fermentation profile with low volatile compounds.";
    }

    // Render structure
    summaryBox.innerHTML = `
        <div class="italic">"A ${body}, ${sweetness} ${isRed ? 'Red' : 'White'} Wine"</div>
        <p>This formulation boasts a pH of ${pH.toFixed(2)} paired with ${freshness}. At ${alcohol.toFixed(1)}% ABV, the AI model predicts a score of <strong>${score.toFixed(2)}</strong>, indicating it ${qualityAdjective}${warningNote}</p>
    `;
}
