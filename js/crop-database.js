/**
 * AgriAI Pro v4.5 - Master Crop Intelligence Database
 * Unified 171 Commercial, Horticultural & Agronomic Crops (121 Horticultural + 50 Field Crops)
 * Preserves all botanical variety, moisture/pH/NPK targets, harvest cycles, seasonal calendars and geographic data.
 */

const VEGETABLE_DATABASE = [
  {
    "id": "tomato_beefsteak",
    "name": "Tomato (Standard / Beefsteak)",
    "scientific": "Solanum lycopersicum",
    "category": "nightshade",
    "categoryName": "Nightshades (Solanaceae)",
    "targetMoisture": 62,
    "targetPh": 6.5,
    "targetN": 150,
    "targetP": 50,
    "targetK": 200,
    "tempRange": "21 - 28 °C",
    "waterFreq": "Moderate-High (Deep root)",
    "waterLevel": "Moderate",
    "daysToHarvest": "70 - 85 days",
    "notes": "Requires high potassium during fruit swell. Avoid excessive nitrogen to prevent lush vegetative sprawl without fruit.",
    "soil": "Rich, well-draining loamy soil with abundant compost",
    "sun": "Full Sun (6-8+ hours/day)",
    "germination": "21 - 29 °C (6 - 10 days)",
    "irrigationTip": "Consistent deep watering at soil level; avoid overhead spraying to prevent fungal blight.",
    "feeding": "Balanced 5-10-10 or 4-18-38 after first fruit set. Supplemental calcium prevents blossom-end rot.",
    "pests": "Hornworms, aphids, early blight. Use Bacillus thuringiensis (Bt) and copper fungicide.",
    "companions": "Basil, Marigolds, Carrots, Chives (deter hornworms and nematode pests)."
  },
  {
    "id": "cherry_tomato",
    "name": "Cherry Tomato (Sweet 100 / Sun Gold)",
    "scientific": "Solanum lycopersicum var. cerasiforme",
    "category": "nightshade",
    "categoryName": "Nightshades (Solanaceae)",
    "targetMoisture": 60,
    "targetPh": 6.4,
    "targetN": 140,
    "targetP": 45,
    "targetK": 185,
    "tempRange": "20 - 29 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "55 - 65 days",
    "notes": "Prolific indeterminate yield. Uniform soil moisture prevents cherry skin splitting.",
    "soil": "Well-drained loam, rich in organic matter",
    "sun": "Full Sun (8+ hours)",
    "germination": "22 - 27 °C (5 - 8 days)",
    "irrigationTip": "Maintain steady moisture; dry-to-wet fluctuations cause fruit cracking.",
    "feeding": "Moderate N at seedling; switch to high K when flower clusters appear.",
    "pests": "Whiteflies, spider mites, aphids. Spray insecticidal soap or neem oil.",
    "companions": "Basil, Borage, Nasturtium."
  },
  {
    "id": "roma_tomato",
    "name": "Roma / Plum Tomato (Paste Variety)",
    "scientific": "Solanum lycopersicum",
    "category": "nightshade",
    "categoryName": "Nightshades (Solanaceae)",
    "targetMoisture": 60,
    "targetPh": 6.5,
    "targetN": 145,
    "targetP": 50,
    "targetK": 190,
    "tempRange": "22 - 28 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "70 - 75 days",
    "notes": "Determinate growth with dense meaty pulp. Highly susceptible to calcium deficiency and blossom-end rot.",
    "soil": "Fertile loam with pH 6.2 - 6.8",
    "sun": "Full Sun",
    "germination": "21 - 28 °C (7 - 10 days)",
    "irrigationTip": "Drip irrigation at root collar; ensure consistent moisture during dense fruit fill.",
    "feeding": "Calcium nitrate spray during flowering; boosted potassium for pectin development.",
    "pests": "Flea beetles, hornworms. Companion planting with marigolds.",
    "companions": "Marigold, Basil, Parsley."
  },
  {
    "id": "san_marzano",
    "name": "San Marzano Tomato (Italian Heirloom)",
    "scientific": "Solanum lycopersicum",
    "category": "nightshade",
    "categoryName": "Nightshades (Solanaceae)",
    "targetMoisture": 62,
    "targetPh": 6.4,
    "targetN": 140,
    "targetP": 48,
    "targetK": 195,
    "tempRange": "20 - 28 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "80 - 90 days",
    "notes": "Premier gourmet paste tomato. Thrives with volcanic mineral-rich soil and consistent moisture.",
    "soil": "Mineral-rich, well-draining volcanic or silty loam",
    "sun": "Full Sun (7-9 hours)",
    "germination": "21 - 26 °C (7 - 12 days)",
    "irrigationTip": "Deep, infrequent soaking to encourage deep taproots.",
    "feeding": "High organic matter with bone meal and sulfate of potash.",
    "pests": "Cutworms, spider mites. Diatomaceous earth around stems.",
    "companions": "Garlic, Chives, Basil, Calendula."
  },
  {
    "id": "bell_pepper",
    "name": "Bell Pepper (Sweet Capsicum)",
    "scientific": "Capsicum annuum",
    "category": "nightshade",
    "categoryName": "Nightshades (Solanaceae)",
    "targetMoisture": 58,
    "targetPh": 6.3,
    "targetN": 130,
    "targetP": 55,
    "targetK": 170,
    "tempRange": "21 - 29 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "65 - 80 days",
    "notes": "Sensitive to cold root zones. Magnesium and calcium critical to avoid blossom drop and fruit rot.",
    "soil": "Warm, porous sandy loam enriched with compost",
    "sun": "Full Sun (needs warm soil > 18°C)",
    "germination": "25 - 32 °C (8 - 14 days)",
    "irrigationTip": "Maintain uniform moisture; drought stress causes floral abortion.",
    "feeding": "Epsom salt (magnesium sulfate) foliar spray monthly; moderate N, boosted P.",
    "pests": "Aphids, thrips, pepper weevils. Beneficial ladybugs and neem oil.",
    "companions": "Carrots, Cucumbers, Radishes, Oregano."
  },
  {
    "id": "jalapeno",
    "name": "Jalapeño Pepper",
    "scientific": "Capsicum annuum 'Jalapeño'",
    "category": "nightshade",
    "categoryName": "Nightshades (Solanaceae)",
    "targetMoisture": 52,
    "targetPh": 6.4,
    "targetN": 125,
    "targetP": 50,
    "targetK": 160,
    "tempRange": "22 - 32 °C",
    "waterFreq": "Low-Moderate (Controlled stress)",
    "waterLevel": "Low",
    "daysToHarvest": "70 - 80 days",
    "notes": "Mild water stress during late fruiting increases capsaicin synthesis and heat level.",
    "soil": "Light, warm, well-aerated soil",
    "sun": "Full Sun (hot conditions preferred)",
    "germination": "24 - 30 °C (7 - 12 days)",
    "irrigationTip": "Allow top 3 cm of soil to dry out between waterings.",
    "feeding": "Low-to-moderate nitrogen; excess N causes bushy foliage with low heat.",
    "pests": "Hornworms, aphids. Sticky yellow traps.",
    "companions": "Tomatoes, Basil, Onions."
  },
  {
    "id": "habanero",
    "name": "Habanero Chili Pepper",
    "scientific": "Capsicum chinense",
    "category": "nightshade",
    "categoryName": "Nightshades (Solanaceae)",
    "targetMoisture": 50,
    "targetPh": 6.2,
    "targetN": 120,
    "targetP": 60,
    "targetK": 175,
    "tempRange": "24 - 34 °C",
    "waterFreq": "Low-Moderate",
    "waterLevel": "Low",
    "daysToHarvest": "90 - 110 days",
    "notes": "Long hot season required. High phosphorus promotes strong root and flower development.",
    "soil": "Well-draining, slightly acidic sandy loam",
    "sun": "Full Sun (minimum 8 hours heat)",
    "germination": "27 - 32 °C (12 - 25 days slow germination)",
    "irrigationTip": "Do not overwater; roots rot easily in waterlogged substrates.",
    "feeding": "Fish emulsion early, followed by high-phosphorus bat guano or bone meal.",
    "pests": "Whiteflies, aphids. Companion planting with dill.",
    "companions": "Dill, Basil, Marigold."
  },
  {
    "id": "poblano",
    "name": "Poblano / Ancho Chili",
    "scientific": "Capsicum annuum",
    "category": "nightshade",
    "categoryName": "Nightshades (Solanaceae)",
    "targetMoisture": 55,
    "targetPh": 6.5,
    "targetN": 130,
    "targetP": 55,
    "targetK": 165,
    "tempRange": "21 - 30 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "75 - 85 days",
    "notes": "Large heart-shaped fruit used for stuffing and dried as Ancho. Needs sturdy staking.",
    "soil": "Deep, nutrient-rich soil with excellent drainage",
    "sun": "Full Sun",
    "germination": "24 - 29 °C (8 - 14 days)",
    "irrigationTip": "Consistent watering while fruit is swelling to prevent blossom drop.",
    "feeding": "Balanced NPK early; potassium boost during pod expansion.",
    "pests": "Cutworms, spider mites. Staking prevents ground contact.",
    "companions": "Cilantro, Thyme, Parsley."
  },
  {
    "id": "ghost_pepper",
    "name": "Ghost Pepper (Bhut Jolokia)",
    "scientific": "Capsicum chinense × Capsicum frutescens",
    "category": "nightshade",
    "categoryName": "Nightshades (Solanaceae)",
    "targetMoisture": 50,
    "targetPh": 6.0,
    "targetN": 115,
    "targetP": 65,
    "targetK": 180,
    "tempRange": "26 - 35 °C",
    "waterFreq": "Low",
    "waterLevel": "Low",
    "daysToHarvest": "100 - 120 days",
    "notes": "Ultra-hot chili (>1M SHU). Thrives in tropical humidity with high potassium feed.",
    "soil": "Porous, aerated soil mix with perlite and biochar",
    "sun": "Intense Full Sun",
    "germination": "28 - 32 °C with bottom heat mat (15 - 30 days)",
    "irrigationTip": "Allow soil to dry partially between irrigations; avoid wet root zone.",
    "feeding": "Organic seaweed extract and rock phosphate.",
    "pests": "Spider mites in dry conditions; mist leaves in morning.",
    "companions": "Rosemary, Lavender."
  },
  {
    "id": "cayenne",
    "name": "Cayenne Pepper",
    "scientific": "Capsicum annuum 'Cayenne'",
    "category": "nightshade",
    "categoryName": "Nightshades (Solanaceae)",
    "targetMoisture": 54,
    "targetPh": 6.4,
    "targetN": 130,
    "targetP": 50,
    "targetK": 170,
    "tempRange": "22 - 31 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "70 - 80 days",
    "notes": "Slender, vibrant red pods with 30,000-50,000 SHU. High yield per plant.",
    "soil": "Fertile, loamy, fast-draining soil",
    "sun": "Full Sun",
    "germination": "24 - 30 °C (8 - 12 days)",
    "irrigationTip": "Regular watering until flowering; reduce slightly as peppers color.",
    "feeding": "High potassium nutrient blend enhances red pigment synthesis.",
    "pests": "Aphids, thrips. Beneficial predator bugs.",
    "companions": "Carrots, Tomatoes, Eggplant."
  },
  {
    "id": "serrano",
    "name": "Serrano Chili",
    "scientific": "Capsicum annuum 'Serrano'",
    "category": "nightshade",
    "categoryName": "Nightshades (Solanaceae)",
    "targetMoisture": 53,
    "targetPh": 6.3,
    "targetN": 130,
    "targetP": 52,
    "targetK": 165,
    "tempRange": "22 - 32 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "75 - 85 days",
    "notes": "Crisp thick walls, hotter than jalapeño. Heavy bearer that loves warm summer beds.",
    "soil": "Rich, well-aerated sandy loam",
    "sun": "Full Sun",
    "germination": "24 - 28 °C (7 - 12 days)",
    "irrigationTip": "Keep root zone evenly moist; water early in the day.",
    "feeding": "Balanced compost tea plus trace zinc and iron.",
    "pests": "Hornworms, leaf miners. Yellow sticky traps.",
    "companions": "Cilantro, Basil, Scallions."
  },
  {
    "id": "thai_chili",
    "name": "Thai Bird's Eye Chili",
    "scientific": "Capsicum frutescens",
    "category": "nightshade",
    "categoryName": "Nightshades (Solanaceae)",
    "targetMoisture": 55,
    "targetPh": 6.2,
    "targetN": 135,
    "targetP": 55,
    "targetK": 175,
    "tempRange": "24 - 35 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "80 - 95 days",
    "notes": "Upright-pointing small fiery peppers. Extremely prolific in hot subtropical conditions.",
    "soil": "Loose organic loam with good water retention without waterlogging",
    "sun": "Full Sun to partial morning shade in extreme heat",
    "germination": "26 - 32 °C (10 - 15 days)",
    "irrigationTip": "Moderate frequent watering; maintain even soil moisture.",
    "feeding": "Organic compost and potassium sulfate.",
    "pests": "Mealybugs, aphids. Neem oil spray.",
    "companions": "Lemongrass, Basil, Mint."
  },
  {
    "id": "eggplant_purple",
    "name": "Eggplant (Black Beauty / Aubergine)",
    "scientific": "Solanum melongena",
    "category": "nightshade",
    "categoryName": "Nightshades (Solanaceae)",
    "targetMoisture": 62,
    "targetPh": 6.5,
    "targetN": 140,
    "targetP": 55,
    "targetK": 190,
    "tempRange": "23 - 32 °C",
    "waterFreq": "High (Heat lover)",
    "waterLevel": "High",
    "daysToHarvest": "70 - 85 days",
    "notes": "Heavy feeder that requires warm soil and ample moisture. Prone to flea beetle damage in early stages.",
    "soil": "Deep, rich loam high in composted manure",
    "sun": "Full Sun (minimum 8 hours heat)",
    "germination": "24 - 30 °C (7 - 14 days)",
    "irrigationTip": "Deep watering 2-3 times weekly; mulch heavily to preserve soil moisture.",
    "feeding": "Side dress with balanced fertilizer when plants reach 30 cm and again at first fruit set.",
    "pests": "Flea beetles, Colorado potato beetles. Row covers on young seedlings.",
    "companions": "Beans, Peppers, Marigolds, Tarragon."
  },
  {
    "id": "eggplant_japanese",
    "name": "Japanese Long Eggplant (Ichiban)",
    "scientific": "Solanum melongena var. esculentum",
    "category": "nightshade",
    "categoryName": "Nightshades (Solanaceae)",
    "targetMoisture": 60,
    "targetPh": 6.4,
    "targetN": 135,
    "targetP": 50,
    "targetK": 185,
    "tempRange": "22 - 30 °C",
    "waterFreq": "Moderate-High",
    "waterLevel": "Moderate",
    "daysToHarvest": "60 - 70 days",
    "notes": "Thin tender skin with sweet mild flesh. Early maturing and highly productive.",
    "soil": "Fertile loam with pH 6.0 - 6.8",
    "sun": "Full Sun",
    "germination": "24 - 28 °C (7 - 10 days)",
    "irrigationTip": "Drip tape along base; avoid dry spells which lead to bitter skin.",
    "feeding": "Compost tea every 14 days during peak fruiting.",
    "pests": "Spider mites in high heat. Maintain root moisture.",
    "companions": "Bush beans, Spinach, Marigolds."
  },
  {
    "id": "eggplant_white",
    "name": "White Beauty Eggplant",
    "scientific": "Solanum melongena",
    "category": "nightshade",
    "categoryName": "Nightshades (Solanaceae)",
    "targetMoisture": 62,
    "targetPh": 6.5,
    "targetN": 135,
    "targetP": 52,
    "targetK": 180,
    "tempRange": "23 - 31 °C",
    "waterFreq": "Moderate-High",
    "waterLevel": "Moderate",
    "daysToHarvest": "70 - 80 days",
    "notes": "Creamy white skin with delicate non-bitter flesh. Needs gentle handling to prevent skin bruising.",
    "soil": "Warm, humus-rich loam",
    "sun": "Full Sun",
    "germination": "24 - 30 °C (8 - 12 days)",
    "irrigationTip": "Keep moisture consistent to maintain bright ivory skin luster.",
    "feeding": "Moderate N and high K to support continuous flower bud formation.",
    "pests": "Aphids, whiteflies. Spray with pyrethrin or insecticidal soap.",
    "companions": "Thyme, Marigold, Bush beans."
  },
  {
    "id": "potato_russet",
    "name": "Potato (Russet Burbank)",
    "scientific": "Solanum tuberosum",
    "category": "nightshade",
    "categoryName": "Nightshades (Solanaceae)",
    "targetMoisture": 65,
    "targetPh": 5.8,
    "targetN": 160,
    "targetP": 60,
    "targetK": 210,
    "tempRange": "15 - 22 °C",
    "waterFreq": "High (Even moisture)",
    "waterLevel": "High",
    "daysToHarvest": "95 - 120 days",
    "notes": "Acidic soil (pH 5.2 - 6.0) inhibits potato scab disease. Hilling required to protect tubers from greening.",
    "soil": "Loose, deep, well-draining sandy loam free of rocks",
    "sun": "Full Sun (cool canopy preferred)",
    "germination": "Seed tubers sprout at 10 - 15 °C",
    "irrigationTip": "Crucial uniform watering from tuber initiation to harvest; avoid swings.",
    "feeding": "High phosphorus at planting; high potassium for starch bulking.",
    "pests": "Colorado potato beetle, potato scab. Acidify soil with elemental sulfur.",
    "companions": "Horseradish, Beans, Corn, Marigolds."
  },
  {
    "id": "potato_yukon",
    "name": "Potato (Yukon Gold)",
    "scientific": "Solanum tuberosum 'Yukon Gold'",
    "category": "nightshade",
    "categoryName": "Nightshades (Solanaceae)",
    "targetMoisture": 64,
    "targetPh": 5.7,
    "targetN": 150,
    "targetP": 55,
    "targetK": 200,
    "tempRange": "15 - 22 °C",
    "waterFreq": "Moderate-High",
    "waterLevel": "Moderate",
    "daysToHarvest": "75 - 90 days",
    "notes": "Mid-season variety with buttery yellow flesh. Lower water requirement than Russet.",
    "soil": "Loose, aerated soil enriched with well-rotted leaf mold",
    "sun": "Full Sun",
    "germination": "Sprouts in 14 - 21 days from chitted seed potatoes",
    "irrigationTip": "Taper watering when vine foliage begins natural yellowing and dieback.",
    "feeding": "Avoid excess nitrogen which delays tuber setting and bulking.",
    "pests": "Wireworms, blight. Rotate crops on 4-year cycle.",
    "companions": "Cabbage, Corn, Beans."
  },
  {
    "id": "potato_red",
    "name": "Potato (Red Pontiac)",
    "scientific": "Solanum tuberosum",
    "category": "nightshade",
    "categoryName": "Nightshades (Solanaceae)",
    "targetMoisture": 65,
    "targetPh": 5.6,
    "targetN": 155,
    "targetP": 58,
    "targetK": 205,
    "tempRange": "14 - 21 °C",
    "waterFreq": "High",
    "waterLevel": "High",
    "daysToHarvest": "80 - 100 days",
    "notes": "Vivid red skin with crisp white waxy flesh. Excellent drought recovery compared to other varieties.",
    "soil": "Light sandy soil with pH 5.5 - 6.2",
    "sun": "Full Sun",
    "germination": "Sprouts at 12 - 16 °C",
    "irrigationTip": "Regular soaking prevents knobby secondary growth.",
    "feeding": "K-heavy organic fertilizer such as greensand or kelp meal.",
    "pests": "Flea beetles, leafhoppers. Kaolin clay spray.",
    "companions": "Alyssum, Chamomile, Bush beans."
  },
  {
    "id": "potato_fingerling",
    "name": "Potato (Russian Banana Fingerling)",
    "scientific": "Solanum tuberosum",
    "category": "nightshade",
    "categoryName": "Nightshades (Solanaceae)",
    "targetMoisture": 62,
    "targetPh": 5.8,
    "targetN": 140,
    "targetP": 50,
    "targetK": 190,
    "tempRange": "15 - 22 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "90 - 105 days",
    "notes": "Slender gourmet fingerling tubers. High culinary value; skin is thin and edible.",
    "soil": "Very loose, stone-free loamy sand",
    "sun": "Full Sun",
    "germination": "Sprouts at 12 - 18 °C",
    "irrigationTip": "Consistent moderate moisture; stop 2 weeks prior to harvest to cure skin.",
    "feeding": "Balanced compost and bone meal.",
    "pests": "Scab, wireworms. Mulch with clean straw.",
    "companions": "Thyme, Sage, Bush beans."
  },
  {
    "id": "tomatillo",
    "name": "Tomatillo (Husk Tomato)",
    "scientific": "Physalis philadelphica",
    "category": "nightshade",
    "categoryName": "Nightshades (Solanaceae)",
    "targetMoisture": 56,
    "targetPh": 6.5,
    "targetN": 125,
    "targetP": 45,
    "targetK": 160,
    "tempRange": "21 - 32 °C",
    "waterFreq": "Low-Moderate",
    "waterLevel": "Low",
    "daysToHarvest": "65 - 80 days",
    "notes": "Self-incompatible: requires at least two plants for cross-pollination. Harvest when fruit bursts husk.",
    "soil": "Average garden soil; less demanding than standard tomatoes",
    "sun": "Full Sun",
    "germination": "21 - 27 °C (7 - 14 days)",
    "irrigationTip": "Drought tolerant once established; water moderately during flowering.",
    "feeding": "Low nutrient requirement; over-fertilizing causes lush foliage with few husks.",
    "pests": "Three-lined potato beetle, tobacco hornworm.",
    "companions": "Peppers, Onions, Cilantro."
  },
  {
    "id": "cucumber_slicing",
    "name": "Cucumber (Slicing / Marketmore)",
    "scientific": "Cucumis sativus",
    "category": "cucurbit",
    "categoryName": "Cucurbits & Gourds (Cucurbitaceae)",
    "targetMoisture": 70,
    "targetPh": 6.5,
    "targetN": 120,
    "targetP": 40,
    "targetK": 160,
    "tempRange": "22 - 30 °C",
    "waterFreq": "High (95% water content)",
    "waterLevel": "High",
    "daysToHarvest": "55 - 65 days",
    "notes": "Water deficits trigger bitterness compound cucurbitacin in cucumbers. Trellising improves straightness and air circulation.",
    "soil": "Warm, loose, organic-rich soil with high water retention",
    "sun": "Full Sun (6-8 hours)",
    "germination": "21 - 35 °C (3 - 7 days fast germination)",
    "irrigationTip": "Deep daily watering in hot weather; keep soil consistently moist, never dry.",
    "feeding": "Balanced NPK early; potassium and calcium boost to avoid hollow heart.",
    "pests": "Cucumber beetles (vectors for bacterial wilt), powdery mildew. Milk spray 1:9 for mildew.",
    "companions": "Dill, Sunflowers, Radishes, Corn."
  },
  {
    "id": "cucumber_english",
    "name": "English / Greenhouse Cucumber",
    "scientific": "Cucumis sativus var. anglicus",
    "category": "cucurbit",
    "categoryName": "Cucurbits & Gourds (Cucurbitaceae)",
    "targetMoisture": 72,
    "targetPh": 6.4,
    "targetN": 130,
    "targetP": 45,
    "targetK": 170,
    "tempRange": "22 - 28 °C",
    "waterFreq": "High",
    "waterLevel": "High",
    "daysToHarvest": "50 - 60 days",
    "notes": "Parthenocarpic (sets fruit without pollination). Seedless, thin skin with sweet taste.",
    "soil": "Well-aerated potting mix or coco coir substrate",
    "sun": "Bright indirect light or greenhouse full sun with shade cloth",
    "germination": "24 - 28 °C (4 - 6 days)",
    "irrigationTip": "Automated drip irrigation with tight moisture tolerance (±5%).",
    "feeding": "Hydroponic nutrient solution: EC 1.8 - 2.2 mS/cm.",
    "pests": "Thrips, spider mites. Introduce predatory mites (Phytoseiulus).",
    "companions": "Lettuce, Bush beans."
  },
  {
    "id": "cucumber_pickling",
    "name": "Pickling Gherkin (Boston Pickling)",
    "scientific": "Cucumis sativus",
    "category": "cucurbit",
    "categoryName": "Cucurbits & Gourds (Cucurbitaceae)",
    "targetMoisture": 68,
    "targetPh": 6.5,
    "targetN": 115,
    "targetP": 40,
    "targetK": 155,
    "tempRange": "20 - 30 °C",
    "waterFreq": "High",
    "waterLevel": "High",
    "daysToHarvest": "50 - 58 days",
    "notes": "Crisp short fruit with bumpy skin. Harvest every 24-48 hours to stimulate continuous blooming.",
    "soil": "Fertile, composted loam",
    "sun": "Full Sun",
    "germination": "21 - 32 °C (4 - 7 days)",
    "irrigationTip": "Maintain soil moisture at 65-70% to prevent hollow centers.",
    "feeding": "Side dress with compost at first blossom.",
    "pests": "Squash bugs, powdery mildew. Cinnamon oil spray.",
    "companions": "Radish, Nasturtium, Dill."
  },
  {
    "id": "zucchini",
    "name": "Zucchini / Courgette (Black Beauty)",
    "scientific": "Cucurbita pepo",
    "category": "cucurbit",
    "categoryName": "Cucurbits & Gourds (Cucurbitaceae)",
    "targetMoisture": 65,
    "targetPh": 6.5,
    "targetN": 130,
    "targetP": 45,
    "targetK": 170,
    "tempRange": "21 - 30 °C",
    "waterFreq": "Moderate-High",
    "waterLevel": "Moderate",
    "daysToHarvest": "45 - 55 days",
    "notes": "Extremely fast growing. Requires active bee pollination; manual hand pollination recommended if bees absent.",
    "soil": "Warm, humus-rich loam with high compost fraction",
    "sun": "Full Sun (min 6 hours)",
    "germination": "21 - 35 °C (4 - 8 days)",
    "irrigationTip": "Water deeply at base; never wet broad leaves to prevent powdery mildew outbreak.",
    "feeding": "Balanced 10-10-10 at planting; potassium boost once flowering begins.",
    "pests": "Squash vine borer, squash bugs. Wrap base of stem with aluminum foil.",
    "companions": "Corn, Beans, Borage, Marigolds."
  },
  {
    "id": "yellow_squash",
    "name": "Yellow Crookneck Summer Squash",
    "scientific": "Cucurbita pepo var. torticollia",
    "category": "cucurbit",
    "categoryName": "Cucurbits & Gourds (Cucurbitaceae)",
    "targetMoisture": 64,
    "targetPh": 6.5,
    "targetN": 125,
    "targetP": 42,
    "targetK": 165,
    "tempRange": "21 - 30 °C",
    "waterFreq": "Moderate-High",
    "waterLevel": "Moderate",
    "daysToHarvest": "50 - 60 days",
    "notes": "Tender yellow skin with buttery flavor. Harvest small (12-18 cm) for sweetest texture.",
    "soil": "Loose, fertile loam rich in organic matter",
    "sun": "Full Sun",
    "germination": "21 - 32 °C (5 - 8 days)",
    "irrigationTip": "Morning drip irrigation allows any splashed foliage to dry quickly.",
    "feeding": "Compost top-dressing every 3 weeks.",
    "pests": "Squash bugs, cucumber beetles. Inspect leaf undersides for bronze egg clusters.",
    "companions": "Radishes, Melons, Corn."
  },
  {
    "id": "butternut_squash",
    "name": "Butternut Squash (Waltham)",
    "scientific": "Cucurbita moschata",
    "category": "cucurbit",
    "categoryName": "Cucurbits & Gourds (Cucurbitaceae)",
    "targetMoisture": 60,
    "targetPh": 6.3,
    "targetN": 120,
    "targetP": 50,
    "targetK": 180,
    "tempRange": "22 - 32 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "95 - 110 days",
    "notes": "Solid stems resist squash vine borer far better than C. pepo. Long storage life (6+ months).",
    "soil": "Rich, deep soil with pH 6.0 - 6.8",
    "sun": "Full Sun",
    "germination": "22 - 32 °C (6 - 10 days)",
    "irrigationTip": "Deep watering during vine run and fruit swell; cut back 3 weeks before harvest.",
    "feeding": "High potassium promotes thick orange flesh with rich beta-carotene.",
    "pests": "Powdery mildew in late autumn. Resistant to squash vine borer.",
    "companions": "Corn, Sunflowers, Beans (Three Sisters system)."
  },
  {
    "id": "acorn_squash",
    "name": "Acorn Squash (Table Queen)",
    "scientific": "Cucurbita pepo var. turbinata",
    "category": "cucurbit",
    "categoryName": "Cucurbits & Gourds (Cucurbitaceae)",
    "targetMoisture": 60,
    "targetPh": 6.4,
    "targetN": 115,
    "targetP": 45,
    "targetK": 170,
    "tempRange": "20 - 30 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "80 - 90 days",
    "notes": "Dark ribbed green shell with sweet golden interior. Excellent for baking in halves.",
    "soil": "Well-aerated sandy loam with compost",
    "sun": "Full Sun",
    "germination": "21 - 30 °C (5 - 9 days)",
    "irrigationTip": "Regular watering during early vine growth; cure in field before frost.",
    "feeding": "Well-rotted manure worked in before planting.",
    "pests": "Squash vine borer. Row covers until female flowers bloom.",
    "companions": "Nasturtiums, Corn, Pole beans."
  },
  {
    "id": "kabocha_squash",
    "name": "Kabocha Squash (Japanese Pumpkin)",
    "scientific": "Cucurbita maxima",
    "category": "cucurbit",
    "categoryName": "Cucurbits & Gourds (Cucurbitaceae)",
    "targetMoisture": 58,
    "targetPh": 6.2,
    "targetN": 120,
    "targetP": 48,
    "targetK": 185,
    "tempRange": "20 - 29 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "95 - 105 days",
    "notes": "Exceptionally sweet, chestnut-like flavor with velvety texture. Requires warm summer.",
    "soil": "Deep, fertile loam",
    "sun": "Full Sun",
    "germination": "22 - 30 °C (6 - 10 days)",
    "irrigationTip": "Drip irrigation; keep fruit elevated on wooden shingle or straw to prevent rot.",
    "feeding": "Organic compost with potassium sulfate and kelp meal.",
    "pests": "Cucumber beetles, mildew.",
    "companions": "Borage, Marigolds, Radish."
  },
  {
    "id": "sugar_pumpkin",
    "name": "Sugar Pie Pumpkin",
    "scientific": "Cucurbita pepo",
    "category": "cucurbit",
    "categoryName": "Cucurbits & Gourds (Cucurbitaceae)",
    "targetMoisture": 62,
    "targetPh": 6.4,
    "targetN": 130,
    "targetP": 50,
    "targetK": 185,
    "tempRange": "21 - 30 °C",
    "waterFreq": "Moderate-High",
    "waterLevel": "Moderate",
    "daysToHarvest": "90 - 105 days",
    "notes": "Dense sweet flesh ideal for culinary baking. Vines require 2-3 square meters of space.",
    "soil": "Rich, loamy soil with abundant well-rotted manure",
    "sun": "Full Sun",
    "germination": "22 - 32 °C (6 - 10 days)",
    "irrigationTip": "Consistent watering during blossom and fruit expansion; stop 2 weeks before harvest.",
    "feeding": "Boost potassium and phosphorus during fruit swelling.",
    "pests": "Squash bugs, powdery mildew. Spray sulfur or potassium bicarbonate.",
    "companions": "Corn, Beans, Oregano."
  },
  {
    "id": "field_pumpkin",
    "name": "Connecticut Field Pumpkin (Jack-o'-Lantern)",
    "scientific": "Cucurbita pepo",
    "category": "cucurbit",
    "categoryName": "Cucurbits & Gourds (Cucurbitaceae)",
    "targetMoisture": 62,
    "targetPh": 6.5,
    "targetN": 140,
    "targetP": 55,
    "targetK": 195,
    "tempRange": "20 - 30 °C",
    "waterFreq": "Moderate-High",
    "waterLevel": "Moderate",
    "daysToHarvest": "100 - 115 days",
    "notes": "Classic carving pumpkin reaching 7-12 kg. Needs space and high potassium feed.",
    "soil": "Rich garden loam heavily amended with organic matter",
    "sun": "Full Sun (min 6-8 hours)",
    "germination": "22 - 32 °C (5 - 9 days)",
    "irrigationTip": "1-2 inches of water weekly; avoid overhead wetting.",
    "feeding": "Balanced organic NPK early; potassium heavy later.",
    "pests": "Vine borers, aphids. Check vine joints for frass.",
    "companions": "Sunflowers, Corn, Buckwheat."
  },
  {
    "id": "watermelon",
    "name": "Crimson Sweet Watermelon",
    "scientific": "Citrullus lanatus",
    "category": "cucurbit",
    "categoryName": "Cucurbits & Gourds (Cucurbitaceae)",
    "targetMoisture": 68,
    "targetPh": 6.5,
    "targetN": 130,
    "targetP": 45,
    "targetK": 190,
    "tempRange": "24 - 35 °C",
    "waterFreq": "High initially, Low during ripening",
    "waterLevel": "Moderate",
    "daysToHarvest": "80 - 90 days",
    "notes": "High water during vine growth; withhold irrigation 1-2 weeks prior to harvest to concentrate sugar (Brix %).",
    "soil": "Light, warm, sandy loam with good internal drainage",
    "sun": "Full Sun (hot weather essential)",
    "germination": "25 - 35 °C (4 - 8 days)",
    "irrigationTip": "Heavy watering during vegetative and flowering; reduce sharply when melons reach full size to maximize sweetness.",
    "feeding": "High potassium boosts natural sugar levels and rind strength.",
    "pests": "Aphids, fusarium wilt. Grafted rootstocks or disease-resistant seed.",
    "companions": "Radishes, Marigolds, Lavender."
  },
  {
    "id": "cantaloupe",
    "name": "Cantaloupe / Rockmelon (Hales Best)",
    "scientific": "Cucumis melo var. cantalupensis",
    "category": "cucurbit",
    "categoryName": "Cucurbits & Gourds (Cucurbitaceae)",
    "targetMoisture": 65,
    "targetPh": 6.6,
    "targetN": 125,
    "targetP": 45,
    "targetK": 180,
    "tempRange": "23 - 33 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "75 - 85 days",
    "notes": "Harvest at 'full slip' when the stem detaches effortlessly with gentle thumb pressure and aroma is sweet.",
    "soil": "Warm, sandy loam rich in humus",
    "sun": "Full Sun",
    "germination": "24 - 32 °C (4 - 7 days)",
    "irrigationTip": "Uniform soil moisture early; taper off as netting develops on rind.",
    "feeding": "Compost tea and organic potassium sulfate.",
    "pests": "Melon aphids, cucumber beetles. Row covers until bloom.",
    "companions": "Bush beans, Morning glory, Radish."
  },
  {
    "id": "honeydew",
    "name": "Honeydew Melon (Green Flesh)",
    "scientific": "Cucumis melo inodorus",
    "category": "cucurbit",
    "categoryName": "Cucurbits & Gourds (Cucurbitaceae)",
    "targetMoisture": 64,
    "targetPh": 6.5,
    "targetN": 120,
    "targetP": 42,
    "targetK": 175,
    "tempRange": "24 - 34 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "85 - 100 days",
    "notes": "Smooth creamy white rind that turns pale yellow when ripe. Does not slip; harvest when blossom end yields slightly to pressure.",
    "soil": "Sandy loam with great drainage",
    "sun": "Full Sun",
    "germination": "24 - 32 °C (5 - 8 days)",
    "irrigationTip": "Drip irrigation; cut water back 10 days before harvest for higher sugar content.",
    "feeding": "Kelp meal and bone meal.",
    "pests": "Powdery mildew. Avoid humid stagnant air.",
    "companions": "Corn, Okra, Marigolds."
  },
  {
    "id": "bitter_gourd",
    "name": "Bitter Gourd / Karela",
    "scientific": "Momordica charantia",
    "category": "cucurbit",
    "categoryName": "Cucurbits & Gourds (Cucurbitaceae)",
    "targetMoisture": 68,
    "targetPh": 6.2,
    "targetN": 110,
    "targetP": 40,
    "targetK": 150,
    "tempRange": "24 - 35 °C",
    "waterFreq": "Moderate-High (Tropical vine)",
    "waterLevel": "Moderate",
    "daysToHarvest": "60 - 75 days",
    "notes": "Medicinal Asian vine rich in charantin. Trellis support is mandatory for straight, clean, green gourds.",
    "soil": "Porous sandy loam enriched with compost",
    "sun": "Full Sun (loves tropical warmth and humidity)",
    "germination": "25 - 32 °C (7 - 14 days, nick seed coat to speed germination)",
    "irrigationTip": "Keep root zone evenly moist; drought triggers excessive bitterness and stunted gourds.",
    "feeding": "Light balanced organic feed every 2 weeks.",
    "pests": "Fruit fly (Bactrocera cucurbitae). Bag fruits with mesh pouches.",
    "companions": "Beans, Corn, Radishes."
  },
  {
    "id": "bottle_gourd",
    "name": "Bottle Gourd / Calabash / Lauki",
    "scientific": "Lagenaria siceraria",
    "category": "cucurbit",
    "categoryName": "Cucurbits & Gourds (Cucurbitaceae)",
    "targetMoisture": 70,
    "targetPh": 6.5,
    "targetN": 125,
    "targetP": 45,
    "targetK": 160,
    "tempRange": "25 - 36 °C",
    "waterFreq": "High",
    "waterLevel": "High",
    "daysToHarvest": "65 - 80 days",
    "notes": "Night-blooming white flowers pollinated by moths. Extremely vigorous vine needing strong overhead arbor.",
    "soil": "Fertile, moisture-retentive loam",
    "sun": "Full Sun",
    "germination": "25 - 32 °C (6 - 12 days)",
    "irrigationTip": "Ample regular watering; water stress produces bitter inedible gourds.",
    "feeding": "Compost manure and vermicompost.",
    "pests": "Red pumpkin beetle, fruit flies. Pheromone traps.",
    "companions": "Ginger, Sweet corn, Turmeric."
  },
  {
    "id": "ridge_gourd",
    "name": "Ridge Gourd / Luffa / Turai",
    "scientific": "Luffa acutangula",
    "category": "cucurbit",
    "categoryName": "Cucurbits & Gourds (Cucurbitaceae)",
    "targetMoisture": 66,
    "targetPh": 6.5,
    "targetN": 120,
    "targetP": 40,
    "targetK": 155,
    "tempRange": "24 - 34 °C",
    "waterFreq": "Moderate-High",
    "waterLevel": "Moderate",
    "daysToHarvest": "60 - 75 days",
    "notes": "Prominent longitudinal ridges. Harvest young for tender vegetable; mature dried gourds become natural bath luffa sponges.",
    "soil": "Sandy loam enriched with farmyard manure",
    "sun": "Full Sun",
    "germination": "25 - 30 °C (7 - 10 days)",
    "irrigationTip": "Moderate frequent irrigation at root level.",
    "feeding": "Organic neem cake and bio-NPK fertilizer.",
    "pests": "Downy mildew, fruit fly. Copper soap spray.",
    "companions": "Peppers, Onions, Coriander."
  },
  {
    "id": "snake_gourd",
    "name": "Snake Gourd (Chichinda)",
    "scientific": "Trichosanthes cucumerina",
    "category": "cucurbit",
    "categoryName": "Cucurbits & Gourds (Cucurbitaceae)",
    "targetMoisture": 68,
    "targetPh": 6.5,
    "targetN": 120,
    "targetP": 42,
    "targetK": 155,
    "tempRange": "25 - 35 °C",
    "waterFreq": "High",
    "waterLevel": "High",
    "daysToHarvest": "70 - 85 days",
    "notes": "Long slender twisting gourds (up to 1.5 m). Tie small stones to tip to train straight growth.",
    "soil": "Deep, organic-rich sandy loam",
    "sun": "Full Sun",
    "germination": "26 - 32 °C (8 - 14 days)",
    "irrigationTip": "Copious watering during flowering and fruit elongation.",
    "feeding": "Well-cured compost and liquid seaweed.",
    "pests": "Caterpillars, fruit flies.",
    "companions": "Beans, Okra."
  },
  {
    "id": "ash_gourd",
    "name": "Ash Gourd / Winter Melon (Petha)",
    "scientific": "Benincasa hispida",
    "category": "cucurbit",
    "categoryName": "Cucurbits & Gourds (Cucurbitaceae)",
    "targetMoisture": 65,
    "targetPh": 6.5,
    "targetN": 125,
    "targetP": 45,
    "targetK": 165,
    "tempRange": "24 - 35 °C",
    "waterFreq": "Moderate-High",
    "waterLevel": "Moderate",
    "daysToHarvest": "90 - 120 days",
    "notes": "Coated in chalky white protective wax when ripe. Incredibly long room-temperature shelf life (up to 1 year).",
    "soil": "Rich, well-aerated loam",
    "sun": "Full Sun",
    "germination": "25 - 30 °C (7 - 12 days)",
    "irrigationTip": "Even moisture; taper off when white powdery wax covers the rind.",
    "feeding": "Compost manure and bone meal.",
    "pests": "Anthracnose, aphids.",
    "companions": "Corn, Mint, Coriander."
  },
  {
    "id": "ivy_gourd",
    "name": "Ivy Gourd / Tindora / Kundru",
    "scientific": "Coccinia grandis",
    "category": "cucurbit",
    "categoryName": "Cucurbits & Gourds (Cucurbitaceae)",
    "targetMoisture": 62,
    "targetPh": 6.3,
    "targetN": 110,
    "targetP": 38,
    "targetK": 145,
    "tempRange": "22 - 35 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "70 - 80 days (Perennial)",
    "notes": "Perennial tropical climber producing small striped gourds used in curries and stir-fries. Dioecious species.",
    "soil": "Sandy loam with good drainage",
    "sun": "Full Sun to partial shade",
    "germination": "Propagated mainly by stem cuttings (roots in 10-15 days)",
    "irrigationTip": "Regular watering during flowering; drought tolerant once established.",
    "feeding": "Vermicompost every 2 months.",
    "pests": "Mealybugs, leaf miner.",
    "companions": "Ginger, Lemongrass."
  },
  {
    "id": "lettuce_romaine",
    "name": "Romaine Lettuce (Cos)",
    "scientific": "Lactuca sativa var. longifolia",
    "category": "greens",
    "categoryName": "Leafy Greens & Salads",
    "targetMoisture": 70,
    "targetPh": 6.5,
    "targetN": 160,
    "targetP": 35,
    "targetK": 140,
    "tempRange": "15 - 20 °C",
    "waterFreq": "High (Shallow fibrous roots)",
    "waterLevel": "High",
    "daysToHarvest": "55 - 65 days",
    "notes": "High nitrogen stimulates rapid tender leaf growth. Prone to bolting (premature flowering) in temperatures above 24°C.",
    "soil": "Moisture-retentive, loose organic loam with pH 6.2 - 6.8",
    "sun": "Full Sun in cool weather; Partial afternoon shade in warm zones",
    "germination": "12 - 20 °C (Seeds go dormant above 26°C; 4 - 8 days)",
    "irrigationTip": "Frequent shallow watering; drought stress causes tipburn and bitter milky sap.",
    "feeding": "Foliar nitrogen and fish emulsion every 10-14 days.",
    "pests": "Aphids, slugs, snails. Diatomaceous earth barrier.",
    "companions": "Carrots, Radishes, Chives, Strawberries."
  },
  {
    "id": "lettuce_butterhead",
    "name": "Butterhead / Boston / Bibb Lettuce",
    "scientific": "Lactuca sativa var. capitata",
    "category": "greens",
    "categoryName": "Leafy Greens & Salads",
    "targetMoisture": 72,
    "targetPh": 6.5,
    "targetN": 150,
    "targetP": 32,
    "targetK": 135,
    "tempRange": "14 - 19 °C",
    "waterFreq": "High",
    "waterLevel": "High",
    "daysToHarvest": "45 - 55 days",
    "notes": "Silky, tender, buttery leaves forming loose loose heads. Highly prized in gourmet salads.",
    "soil": "Rich, fine-textured sandy loam with compost",
    "sun": "Morning sun / light afternoon shade",
    "germination": "15 - 20 °C (3 - 6 days)",
    "irrigationTip": "Consistent surface moisture; drip emitters avoid soil splash on delicate leaves.",
    "feeding": "Light diluted seaweed fertilizer.",
    "pests": "Slugs, cutworms. Beer traps and copper tape.",
    "companions": "Cucumbers, Bush beans, Chives."
  },
  {
    "id": "lettuce_iceberg",
    "name": "Iceberg / Crisphead Lettuce",
    "scientific": "Lactuca sativa var. capitata",
    "category": "greens",
    "categoryName": "Leafy Greens & Salads",
    "targetMoisture": 70,
    "targetPh": 6.4,
    "targetN": 155,
    "targetP": 35,
    "targetK": 140,
    "tempRange": "12 - 19 °C",
    "waterFreq": "High",
    "waterLevel": "High",
    "daysToHarvest": "70 - 85 days",
    "notes": "Crisp tightly packed heads. Longer growing season; needs steady cool temps to avoid internal rotting.",
    "soil": "Fertile loam with great water retention",
    "sun": "Full Sun (cool climate)",
    "germination": "13 - 18 °C (5 - 8 days)",
    "irrigationTip": "Uniform watering prevents internal tipburn; calcium supply vital.",
    "feeding": "Balanced NPK early, low nitrogen as heads firm up.",
    "pests": "Downy mildew, cabbage loopers. Bacillus thuringiensis.",
    "companions": "Parsnips, Carrots, Onions."
  },
  {
    "id": "lettuce_oakleaf",
    "name": "Green Oakleaf Looseleaf Lettuce",
    "scientific": "Lactuca sativa",
    "category": "greens",
    "categoryName": "Leafy Greens & Salads",
    "targetMoisture": 68,
    "targetPh": 6.5,
    "targetN": 145,
    "targetP": 30,
    "targetK": 130,
    "tempRange": "14 - 22 °C",
    "waterFreq": "Moderate-High",
    "waterLevel": "High",
    "daysToHarvest": "35 - 45 days (Cut-and-come-again)",
    "notes": "Excellent heat resistance among lettuces. Harvest individual outer leaves for continuous yield for weeks.",
    "soil": "Porous loam enriched with leaf compost",
    "sun": "Full Sun to partial shade",
    "germination": "15 - 21 °C (3 - 5 days)",
    "irrigationTip": "Light frequent misting or gentle drip irrigation.",
    "feeding": "Diluted fish hydrolysate.",
    "pests": "Aphids. Blast off with gentle water jet.",
    "companions": "Beets, Radishes, Dill."
  },
  {
    "id": "spinach_english",
    "name": "Spinach (Bloomsdale Long Standing)",
    "scientific": "Spinacia oleracea",
    "category": "greens",
    "categoryName": "Leafy Greens & Salads",
    "targetMoisture": 68,
    "targetPh": 6.8,
    "targetN": 170,
    "targetP": 30,
    "targetK": 150,
    "tempRange": "10 - 18 °C",
    "waterFreq": "High (Cool season)",
    "waterLevel": "High",
    "daysToHarvest": "38 - 48 days",
    "notes": "Prefers neutral to slightly alkaline soil (pH 6.5 - 7.0). Intolerant of soil acidity below 6.0.",
    "soil": "Rich, moisture-retentive loam high in nitrogen",
    "sun": "Full Sun to partial shade",
    "germination": "7 - 18 °C (Cold hardy; 6 - 12 days)",
    "irrigationTip": "Keep continuously moist; drought immediately causes premature bolting.",
    "feeding": "Blood meal or nitrogen-rich compost tea.",
    "pests": "Leaf miners (Pegomya hyoscyami). Row covers prevent fly from laying eggs.",
    "companions": "Strawberries, Peas, Cabbage, Cauliflower."
  },
  {
    "id": "malabar_spinach",
    "name": "Malabar Spinach (Basella alba)",
    "scientific": "Basella alba",
    "category": "greens",
    "categoryName": "Leafy Greens & Salads",
    "targetMoisture": 70,
    "targetPh": 6.5,
    "targetN": 150,
    "targetP": 35,
    "targetK": 140,
    "tempRange": "24 - 35 °C",
    "waterFreq": "High (Heat lover)",
    "waterLevel": "High",
    "daysToHarvest": "50 - 65 days",
    "notes": "Not a true spinach; succulent tropical vine that flourishes in intense summer heat when regular spinach bolts.",
    "soil": "Moist, fertile soil rich in organic matter",
    "sun": "Full Sun to partial shade",
    "germination": "22 - 30 °C (10 - 18 days, soak seeds in warm water overnight)",
    "irrigationTip": "Needs steady abundant watering for thick, juicy leaves.",
    "feeding": "Monthly application of compost tea or vermicompost.",
    "pests": "Virtually pest-free; occasional snails.",
    "companions": "Peppers, Eggplants, Sweet potatoes."
  },
  {
    "id": "water_spinach",
    "name": "Water Spinach / Kangkong (Ong Choy)",
    "scientific": "Ipomoea aquatica",
    "category": "greens",
    "categoryName": "Leafy Greens & Salads",
    "targetMoisture": 80,
    "targetPh": 6.4,
    "targetN": 160,
    "targetP": 35,
    "targetK": 135,
    "tempRange": "24 - 34 °C",
    "waterFreq": "Very High (Semi-aquatic)",
    "waterLevel": "High",
    "daysToHarvest": "30 - 40 days",
    "notes": "Thrives in saturated or wetland soils. Hollow crunchy stems and tender leaves popular across Southeast Asia.",
    "soil": "Muck soil, saturated clay loam, or hydroponic water beds",
    "sun": "Full Sun",
    "germination": "22 - 30 °C (4 - 7 days)",
    "irrigationTip": "Keep soil permanently saturated or standing in 2-5 cm of water.",
    "feeding": "High-nitrogen organic liquid fertilizer.",
    "pests": "Flea beetles, stem rot if water is stagnant.",
    "companions": "Taro, Rice, Lotus."
  },
  {
    "id": "kale_lacinato",
    "name": "Lacinato / Dinosaur Kale (Tuscan Kale)",
    "scientific": "Brassica oleracea var. palmifolia",
    "category": "greens",
    "categoryName": "Leafy Greens & Salads",
    "targetMoisture": 65,
    "targetPh": 6.5,
    "targetN": 160,
    "targetP": 40,
    "targetK": 160,
    "tempRange": "12 - 22 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "55 - 65 days",
    "notes": "Deep blue-green savoyed strap leaves. Light frost converts starches into sugars, sweetening flavor.",
    "soil": "Fertile, loamy, well-draining soil with plenty of compost",
    "sun": "Full Sun to partial shade",
    "germination": "15 - 24 °C (5 - 8 days)",
    "irrigationTip": "1-1.5 inches of water weekly; mulching keeps root zone cool.",
    "feeding": "High-nitrogen organic amendment when plants reach 15 cm tall.",
    "pests": "Cabbage white butterflies (Pieris rapae). Use insect netting and Bt spray.",
    "companions": "Beets, Celery, Onions, Sage."
  },
  {
    "id": "kale_curly",
    "name": "Curly Scotch Kale (Winterbor)",
    "scientific": "Brassica oleracea var. sabellica",
    "category": "greens",
    "categoryName": "Leafy Greens & Salads",
    "targetMoisture": 64,
    "targetPh": 6.6,
    "targetN": 155,
    "targetP": 38,
    "targetK": 155,
    "tempRange": "10 - 20 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "50 - 60 days",
    "notes": "Extremely frost-hardy (survives down to -10°C). Ruffled leaves hold dressings well.",
    "soil": "Deep, well-drained loam",
    "sun": "Full Sun",
    "germination": "12 - 22 °C (4 - 7 days)",
    "irrigationTip": "Consistent watering preserves tender, non-fibrous leaf texture.",
    "feeding": "Composted manure and fish fertilizer.",
    "pests": "Harlequin bugs, cabbage aphids. Insecticidal soap.",
    "companions": "Dill, Mint, Rosemary."
  },
  {
    "id": "swiss_chard",
    "name": "Swiss Chard (Rainbow / Fordhook Giant)",
    "scientific": "Beta vulgaris subsp. vulgaris",
    "category": "greens",
    "categoryName": "Leafy Greens & Salads",
    "targetMoisture": 62,
    "targetPh": 6.6,
    "targetN": 150,
    "targetP": 40,
    "targetK": 170,
    "tempRange": "14 - 24 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "50 - 60 days",
    "notes": "Both heat and cold tolerant. Vibrant multi-colored stems (red, yellow, orange, white) are rich in minerals.",
    "soil": "Deep, well-worked soil with pH 6.0 - 7.0",
    "sun": "Full Sun to partial shade",
    "germination": "10 - 25 °C (7 - 12 days; multigerm seed clusters)",
    "irrigationTip": "Deep, regular watering keeps thick crunchy stems tender.",
    "feeding": "Balanced NPK; side dress with compost mid-season.",
    "pests": "Leaf miners. Remove affected leaves immediately.",
    "companions": "Onions, Lettuce, Cabbage."
  },
  {
    "id": "arugula",
    "name": "Arugula / Wild Rocket (Roquette)",
    "scientific": "Eruca vesicaria",
    "category": "greens",
    "categoryName": "Leafy Greens & Salads",
    "targetMoisture": 60,
    "targetPh": 6.5,
    "targetN": 140,
    "targetP": 30,
    "targetK": 130,
    "tempRange": "12 - 20 °C",
    "waterFreq": "Moderate (Fast cycle)",
    "waterLevel": "Moderate",
    "daysToHarvest": "25 - 35 days",
    "notes": "Spicy, peppery mustard flavor. Fast-maturing spring/fall crop; bolts rapidly in summer heat.",
    "soil": "Light, well-draining garden soil",
    "sun": "Full Sun to partial afternoon shade",
    "germination": "10 - 20 °C (3 - 5 days rapid germination)",
    "irrigationTip": "Frequent light watering softens peppery bite; drought makes leaves excessively pungent.",
    "feeding": "Light nitrogen compost; does not need heavy fertilization.",
    "pests": "Flea beetles (shot-hole damage). Fine mesh row covers.",
    "companions": "Bush beans, Carrots, Beets."
  },
  {
    "id": "watercress",
    "name": "Watercress (True Nasturtium)",
    "scientific": "Nasturtium officinale",
    "category": "greens",
    "categoryName": "Leafy Greens & Salads",
    "targetMoisture": 85,
    "targetPh": 6.8,
    "targetN": 150,
    "targetP": 35,
    "targetK": 140,
    "tempRange": "10 - 18 °C",
    "waterFreq": "Very High (Aquatic)",
    "waterLevel": "High",
    "daysToHarvest": "40 - 50 days",
    "notes": "One of the most nutrient-dense greens on earth. Requires constantly running or fresh saturated water.",
    "soil": "Wet gravel, muck soil, or recirculating hydroponics",
    "sun": "Partial Sun to filtered light",
    "germination": "12 - 18 °C (7 - 12 days)",
    "irrigationTip": "Maintain continuous moisture saturation; roots must never dry.",
    "feeding": "Complete hydroponic micro-nutrient formulation with iron chelate.",
    "pests": "Snails, whiteflies.",
    "companions": "Mint, Water spinach."
  },
  {
    "id": "mustard_greens",
    "name": "Mustard Greens (Gai Choy / Southern Giant)",
    "scientific": "Brassica juncea",
    "category": "greens",
    "categoryName": "Leafy Greens & Salads",
    "targetMoisture": 62,
    "targetPh": 6.5,
    "targetN": 155,
    "targetP": 35,
    "targetK": 145,
    "tempRange": "12 - 22 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "40 - 50 days",
    "notes": "Bold, wasabi-like pungency. Excellent in stir-fries, pickling, or braised southern greens.",
    "soil": "Rich, fertile, moisture-retentive loam",
    "sun": "Full Sun to partial shade",
    "germination": "12 - 25 °C (4 - 7 days)",
    "irrigationTip": "Keep soil evenly moist to prevent tough fibrous texture and excessive heat.",
    "feeding": "Nitrogen-rich fertilizer at 3 weeks.",
    "pests": "Flea beetles, aphids. Companion planting with catnip.",
    "companions": "Catnip, Mint, Celery."
  },
  {
    "id": "tatsoi",
    "name": "Tatsoi (Spoon Mustard / Rosette Pak Choi)",
    "scientific": "Brassica rapa subsp. narinosa",
    "category": "greens",
    "categoryName": "Leafy Greens & Salads",
    "targetMoisture": 66,
    "targetPh": 6.5,
    "targetN": 150,
    "targetP": 35,
    "targetK": 140,
    "tempRange": "10 - 20 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "40 - 45 days",
    "notes": "Forms gorgeous dark green concentric rosettes hugging the ground. Mild, sweet, buttery flavor.",
    "soil": "Moist, loose, compost-rich soil",
    "sun": "Full Sun to partial shade",
    "germination": "10 - 22 °C (3 - 6 days)",
    "irrigationTip": "Regular moderate watering keeps thick spoon-shaped petioles succulent.",
    "feeding": "Diluted fish emulsion.",
    "pests": "Cabbage loopers, slugs.",
    "companions": "Lettuce, Carrots, Chives."
  },
  {
    "id": "mizuna",
    "name": "Mizuna (Japanese Mustard Green)",
    "scientific": "Brassica rapa var. nipposinica",
    "category": "greens",
    "categoryName": "Leafy Greens & Salads",
    "targetMoisture": 64,
    "targetPh": 6.5,
    "targetN": 145,
    "targetP": 32,
    "targetK": 135,
    "tempRange": "12 - 22 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "30 - 40 days",
    "notes": "Feathery serrated leaves with mild mustard peppery zing. Vigorous cut-and-come-again habit.",
    "soil": "Well-drained garden loam",
    "sun": "Full Sun to partial shade",
    "germination": "12 - 20 °C (3 - 5 days)",
    "irrigationTip": "Consistent watering ensures crisp, juicy leaf stems.",
    "feeding": "Light balanced organic feed.",
    "pests": "Flea beetles.",
    "companions": "Bush beans, Beets."
  },
  {
    "id": "endive",
    "name": "Endive / Frisée (Curly Endive)",
    "scientific": "Cichorium endivia",
    "category": "greens",
    "categoryName": "Leafy Greens & Salads",
    "targetMoisture": 65,
    "targetPh": 6.5,
    "targetN": 145,
    "targetP": 35,
    "targetK": 145,
    "tempRange": "14 - 20 °C",
    "waterFreq": "Moderate-High",
    "waterLevel": "Moderate",
    "daysToHarvest": "70 - 85 days",
    "notes": "Finely divided curly leaves with pleasant gourmet bitterness. Blanching heart 2 weeks before harvest creates pale tender center.",
    "soil": "Fertile loam with good humus content",
    "sun": "Full Sun",
    "germination": "15 - 22 °C (5 - 10 days)",
    "irrigationTip": "Drip irrigation; avoid water accumulating in dense center to prevent heart rot.",
    "feeding": "Balanced compost tea.",
    "pests": "Cutworms, aphids.",
    "companions": "Radishes, Parsnips."
  },
  {
    "id": "radicchio",
    "name": "Radicchio (Chioggia Red Chicory)",
    "scientific": "Cichorium intybus",
    "category": "greens",
    "categoryName": "Leafy Greens & Salads",
    "targetMoisture": 64,
    "targetPh": 6.5,
    "targetN": 140,
    "targetP": 35,
    "targetK": 150,
    "tempRange": "12 - 19 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "75 - 90 days",
    "notes": "Wine-red round heads with bright white ribs. Cold weather intensifies ruby red pigmentation and sweetens flavor.",
    "soil": "Well-drained, fertile soil",
    "sun": "Full Sun",
    "germination": "15 - 22 °C (6 - 10 days)",
    "irrigationTip": "Even soil moisture throughout head formation.",
    "feeding": "Avoid excess nitrogen which delays firm head formation.",
    "pests": "Slugs, downy mildew.",
    "companions": "Carrots, Lettuce."
  },
  {
    "id": "collard_greens",
    "name": "Collard Greens (Georgia Southern)",
    "scientific": "Brassica oleracea var. acephala",
    "category": "greens",
    "categoryName": "Leafy Greens & Salads",
    "targetMoisture": 62,
    "targetPh": 6.5,
    "targetN": 160,
    "targetP": 40,
    "targetK": 165,
    "tempRange": "14 - 28 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "60 - 75 days",
    "notes": "Extremely heat-tolerant member of cabbage family that also tolerates frost. Huge paddle-like leaves.",
    "soil": "Moist, rich, well-aerated soil",
    "sun": "Full Sun (min 5 hours)",
    "germination": "12 - 25 °C (5 - 9 days)",
    "irrigationTip": "1 inch of water weekly; mulching keeps roots cool in summer heat.",
    "feeding": "Side dress with blood meal or poultry manure after first harvest.",
    "pests": "Cabbage loopers, harlequin bugs. Bt spray.",
    "companions": "Thyme, Mint, Onions."
  },
  {
    "id": "broccoli",
    "name": "Broccoli (Calabrese / Standard)",
    "scientific": "Brassica oleracea var. italica",
    "category": "brassica",
    "categoryName": "Brassicas & Cole Crops",
    "targetMoisture": 65,
    "targetPh": 6.8,
    "targetN": 170,
    "targetP": 50,
    "targetK": 180,
    "tempRange": "14 - 20 °C",
    "waterFreq": "Moderate-High",
    "waterLevel": "Moderate",
    "daysToHarvest": "60 - 80 days",
    "notes": "Heavy feeder. Nitrogen and boron deficiency cause hollow stem syndrome. Cut central head early to trigger abundant side shoots.",
    "soil": "Rich, moisture-retentive loam with high organic matter (pH 6.5 - 7.2)",
    "sun": "Full Sun (min 6 hours)",
    "germination": "15 - 25 °C (4 - 7 days)",
    "irrigationTip": "Maintain consistent moisture; water stress leads to loose, woody, bitter heads.",
    "feeding": "Side dress with balanced nitrogen & potassium at 3 weeks and at head formation.",
    "pests": "Cabbage white butterfly caterpillars, clubroot. Add lime to maintain pH > 6.8 to prevent clubroot.",
    "companions": "Dill, Rosemary, Sage, Celery (deters cabbage moths)."
  },
  {
    "id": "broccolini",
    "name": "Broccolini / Baby Broccoli (Tenderstem)",
    "scientific": "Brassica oleracea var. botrytis × italica",
    "category": "brassica",
    "categoryName": "Brassicas & Cole Crops",
    "targetMoisture": 64,
    "targetPh": 6.7,
    "targetN": 165,
    "targetP": 45,
    "targetK": 175,
    "tempRange": "15 - 22 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "50 - 60 days",
    "notes": "Hybrid of broccoli and Chinese kale (gai lan). Sweet, slender, tender edible stalks.",
    "soil": "Fertile, well-draining garden soil",
    "sun": "Full Sun",
    "germination": "15 - 22 °C (4 - 6 days)",
    "irrigationTip": "Drip irrigation; consistent moisture yields sweet non-fibrous stems.",
    "feeding": "Liquid fish/kelp fertilizer every 2 weeks.",
    "pests": "Aphids, cabbage loopers. Companion plant with nasturtium.",
    "companions": "Nasturtium, Onions, Chamomile."
  },
  {
    "id": "romanesco",
    "name": "Romanesco Broccoli (Fractal Cauliflower)",
    "scientific": "Brassica oleracea var. botrytis",
    "category": "brassica",
    "categoryName": "Brassicas & Cole Crops",
    "targetMoisture": 66,
    "targetPh": 6.8,
    "targetN": 165,
    "targetP": 50,
    "targetK": 185,
    "tempRange": "15 - 20 °C",
    "waterFreq": "Moderate-High",
    "waterLevel": "Moderate",
    "daysToHarvest": "75 - 90 days",
    "notes": "Famous for its stunning natural logarithmic Fibonacci fractal spirals. Nutty, sweet, delicate crunch.",
    "soil": "Deep, nutrient-dense loam with lime amendment",
    "sun": "Full Sun",
    "germination": "15 - 24 °C (5 - 8 days)",
    "irrigationTip": "Never allow roots to dry out during spiral head initiation.",
    "feeding": "High organic matter with micronutrients (molybdenum and boron).",
    "pests": "Clubroot, flea beetles. Maintain pH ~7.0.",
    "companions": "Beets, Spinach, Celery."
  },
  {
    "id": "cauliflower_white",
    "name": "Cauliflower (Snowball White)",
    "scientific": "Brassica oleracea var. botrytis",
    "category": "brassica",
    "categoryName": "Brassicas & Cole Crops",
    "targetMoisture": 68,
    "targetPh": 6.8,
    "targetN": 175,
    "targetP": 50,
    "targetK": 190,
    "tempRange": "14 - 18 °C",
    "waterFreq": "High (Zero drought tolerance)",
    "waterLevel": "High",
    "daysToHarvest": "70 - 85 days",
    "notes": "Highly sensitive to temperature extremes and dry spells which cause 'buttoning' (premature tiny heads). Tie outer leaves to blanch curd.",
    "soil": "Deep, highly fertile soil with exceptional moisture retention",
    "sun": "Full Sun (cool season)",
    "germination": "18 - 25 °C (4 - 7 days)",
    "irrigationTip": "Uninterrupted moisture; any moisture check stops curd expansion permanently.",
    "feeding": "High nitrogen and potassium; trace boron prevents browning curds.",
    "pests": "Cabbage worms, thrips. Insect netting.",
    "companions": "Thyme, Mint, Beans, Celery."
  },
  {
    "id": "cauliflower_purple",
    "name": "Purple Graffiti Cauliflower",
    "scientific": "Brassica oleracea var. botrytis",
    "category": "brassica",
    "categoryName": "Brassicas & Cole Crops",
    "targetMoisture": 66,
    "targetPh": 6.7,
    "targetN": 165,
    "targetP": 48,
    "targetK": 185,
    "tempRange": "14 - 19 °C",
    "waterFreq": "High",
    "waterLevel": "High",
    "daysToHarvest": "75 - 85 days",
    "notes": "Vivid violet heads packed with anthocyanin antioxidants. Does not need leaf tying (blanching) as sun intensifies purple color.",
    "soil": "Fertile loam with pH 6.5 - 7.2",
    "sun": "Full Sun",
    "germination": "16 - 22 °C (5 - 8 days)",
    "irrigationTip": "Consistent drip irrigation.",
    "feeding": "Organic compost and bone meal.",
    "pests": "Cabbage caterpillars. Spray with Bt.",
    "companions": "Sage, Rosemary, Dill."
  },
  {
    "id": "cabbage_green",
    "name": "Cabbage (Green Ballhead)",
    "scientific": "Brassica oleracea var. capitata",
    "category": "brassica",
    "categoryName": "Brassicas & Cole Crops",
    "targetMoisture": 65,
    "targetPh": 6.7,
    "targetN": 160,
    "targetP": 45,
    "targetK": 175,
    "tempRange": "13 - 20 °C",
    "waterFreq": "Moderate-High",
    "waterLevel": "Moderate",
    "daysToHarvest": "70 - 90 days",
    "notes": "Dense storage cabbage. Heavy watering after dry spell can split mature heads; maintain steady moisture.",
    "soil": "Firm, well-compacted, fertile soil with pH 6.5 - 7.5",
    "sun": "Full Sun",
    "germination": "15 - 25 °C (4 - 8 days)",
    "irrigationTip": "Uniform moisture; twist head slightly if splitting starts to sever some root uptake.",
    "feeding": "Nitrogen feed early; potassium during head heading.",
    "pests": "Cabbage loopers, root maggots. Tar paper collars on transplant stems.",
    "companions": "Dill, Chamomile, Onions, Sage."
  },
  {
    "id": "cabbage_red",
    "name": "Cabbage (Ruby Ball Red)",
    "scientific": "Brassica oleracea var. capitata f. rubra",
    "category": "brassica",
    "categoryName": "Brassicas & Cole Crops",
    "targetMoisture": 65,
    "targetPh": 6.8,
    "targetN": 160,
    "targetP": 45,
    "targetK": 180,
    "tempRange": "13 - 20 °C",
    "waterFreq": "Moderate-High",
    "waterLevel": "Moderate",
    "daysToHarvest": "75 - 95 days",
    "notes": "Takes 2-3 weeks longer than green cabbage. Leaves change color based on soil pH (more red in acidic soil, purple-blue in neutral).",
    "soil": "Fertile, lime-rich loam",
    "sun": "Full Sun",
    "germination": "15 - 24 °C (5 - 8 days)",
    "irrigationTip": "Keep roots evenly moist to build solid dense heads.",
    "feeding": "Compost tea every 3 weeks.",
    "pests": "Flea beetles, cabbage worms.",
    "companions": "Rosemary, Peppermint, Thyme."
  },
  {
    "id": "brussels_sprouts",
    "name": "Brussels Sprouts (Long Island Improved)",
    "scientific": "Brassica oleracea var. gemmifera",
    "category": "brassica",
    "categoryName": "Brassicas & Cole Crops",
    "targetMoisture": 62,
    "targetPh": 6.8,
    "targetN": 165,
    "targetP": 50,
    "targetK": 185,
    "tempRange": "12 - 18 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "95 - 110 days",
    "notes": "Long-season brassica. Pinch out the top growing tip 4 weeks before expected hard freeze to force lower sprouts to swell.",
    "soil": "Firm, very fertile soil high in organic matter",
    "sun": "Full Sun",
    "germination": "15 - 22 °C (5 - 9 days)",
    "irrigationTip": "Regular deep watering; stake tall stalks to resist autumn winds.",
    "feeding": "High potassium and nitrogen; side dress mid-season.",
    "pests": "Aphids nestled in sprouts. Spray with insecticidal soap.",
    "companions": "Garlic, Mustard, Sage."
  },
  {
    "id": "kohlrabi",
    "name": "Kohlrabi (Purple Vienna / Early White)",
    "scientific": "Brassica oleracea var. gongylodes",
    "category": "brassica",
    "categoryName": "Brassicas & Cole Crops",
    "targetMoisture": 62,
    "targetPh": 6.5,
    "targetN": 140,
    "targetP": 40,
    "targetK": 150,
    "tempRange": "14 - 22 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "45 - 55 days",
    "notes": "Harvest when swollen globe reaches tennis ball size (6-8 cm); allowing them to grow larger results in tough, woody texture.",
    "soil": "Light, fertile garden loam",
    "sun": "Full Sun",
    "germination": "15 - 25 °C (4 - 7 days)",
    "irrigationTip": "Even moisture prevents globes from cracking and turning fibrous.",
    "feeding": "Light application of balanced fertilizer.",
    "pests": "Cabbage loopers. Row covers.",
    "companions": "Beets, Cucumbers, Onions."
  },
  {
    "id": "napa_cabbage",
    "name": "Napa Cabbage (Chinese Cabbage / Pe-Tsai)",
    "scientific": "Brassica rapa subsp. pekinensis",
    "category": "brassica",
    "categoryName": "Brassicas & Cole Crops",
    "targetMoisture": 68,
    "targetPh": 6.6,
    "targetN": 160,
    "targetP": 42,
    "targetK": 160,
    "tempRange": "13 - 20 °C",
    "waterFreq": "Moderate-High",
    "waterLevel": "High",
    "daysToHarvest": "55 - 65 days",
    "notes": "Oblong barrel-shaped heads with tender crinkled leaves. Essential ingredient in authentic Korean kimchi.",
    "soil": "Rich, moisture-retentive, loose loam",
    "sun": "Full Sun to partial afternoon shade",
    "germination": "12 - 22 °C (3 - 6 days)",
    "irrigationTip": "Consistent shallow watering; dry soil triggers internal tipburn.",
    "feeding": "Balanced organic feeding with fish emulsion.",
    "pests": "Flea beetles, slugs. Beer bait traps.",
    "companions": "Bush beans, Carrots."
  },
  {
    "id": "bok_choy",
    "name": "Bok Choy / Pak Choi (Shanghai Green)",
    "scientific": "Brassica rapa subsp. chinensis",
    "category": "brassica",
    "categoryName": "Brassicas & Cole Crops",
    "targetMoisture": 66,
    "targetPh": 6.5,
    "targetN": 150,
    "targetP": 38,
    "targetK": 145,
    "tempRange": "14 - 22 °C",
    "waterFreq": "Moderate-High",
    "waterLevel": "Moderate",
    "daysToHarvest": "35 - 45 days",
    "notes": "Crisp spoon-shaped white or light-green stalks. Fast crop; harvest baby heads in 30 days or full heads in 45.",
    "soil": "Moist, rich, well-aerated soil with compost",
    "sun": "Full Sun to partial shade",
    "germination": "12 - 24 °C (3 - 6 days)",
    "irrigationTip": "Keep continuously moist to prevent bolting during unexpected heat waves.",
    "feeding": "Compost tea every 10 days.",
    "pests": "Cabbage root maggot, flea beetles.",
    "companions": "Mint, Chives, Bush beans."
  },
  {
    "id": "gai_lan",
    "name": "Gai Lan (Chinese Broccoli / Kailan)",
    "scientific": "Brassica oleracea var. alboglabra",
    "category": "brassica",
    "categoryName": "Brassicas & Cole Crops",
    "targetMoisture": 65,
    "targetPh": 6.6,
    "targetN": 155,
    "targetP": 42,
    "targetK": 160,
    "tempRange": "15 - 24 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "45 - 55 days",
    "notes": "Thick succulent stems, glossy blue-green leaves, and small flower florets. Staple of Cantonese dim sum.",
    "soil": "Rich, well-draining garden soil",
    "sun": "Full Sun to partial shade",
    "germination": "15 - 24 °C (4 - 7 days)",
    "irrigationTip": "Even watering ensures sweet, juicy stems without bitterness.",
    "feeding": "Liquid seaweed and poultry manure extract.",
    "pests": "Cabbage moths. Bt spray.",
    "companions": "Coriander, Onions."
  },
  {
    "id": "carrot_nantes",
    "name": "Carrot (Nantes / Sweet Orange)",
    "scientific": "Daucus carota subsp. sativus",
    "category": "root",
    "categoryName": "Root Vegetables",
    "targetMoisture": 55,
    "targetPh": 6.2,
    "targetN": 90,
    "targetP": 75,
    "targetK": 180,
    "tempRange": "15 - 22 °C",
    "waterFreq": "Moderate (Even root expansion)",
    "waterLevel": "Moderate",
    "daysToHarvest": "65 - 75 days",
    "notes": "Excessive nitrogen causes hairy, forked root branching and leafy tops without root bulking. Deep loose soil is mandatory.",
    "soil": "Stone-free, sandy loam worked 30 cm deep",
    "sun": "Full Sun (min 6 hours)",
    "germination": "12 - 24 °C (Slow: 10 - 21 days; keep seed bed moist under burlap)",
    "irrigationTip": "Consistent deep watering; dry-to-wet swings cause deep longitudinal cracking.",
    "feeding": "High potassium and phosphorus (bone meal, wood ash). Zero fresh manure.",
    "pests": "Carrot rust fly (Psila rosae). Fine insect mesh; companion planting with pungent alliums.",
    "companions": "Onions, Leeks, Rosemary, Sage (masks carrot scent from rust fly)."
  },
  {
    "id": "carrot_imperator",
    "name": "Carrot (Imperator Long / Commercial)",
    "scientific": "Daucus carota subsp. sativus",
    "category": "root",
    "categoryName": "Root Vegetables",
    "targetMoisture": 54,
    "targetPh": 6.3,
    "targetN": 85,
    "targetP": 80,
    "targetK": 185,
    "tempRange": "15 - 22 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "75 - 85 days",
    "notes": "Extra-long tapered roots (up to 25 cm). Requires deeply rototilled raised beds with zero compaction.",
    "soil": "Very deep, stone-free sandy soil",
    "sun": "Full Sun",
    "germination": "14 - 22 °C (12 - 18 days)",
    "irrigationTip": "Deep infrequent irrigation trains taproots downward.",
    "feeding": "Phosphorus and potassium boost at 4 weeks.",
    "pests": "Root-knot nematodes. Solarize soil before planting.",
    "companions": "Chives, Radish, Lettuce."
  },
  {
    "id": "carrot_purple",
    "name": "Carrot (Purple Dragon / Heirloom)",
    "scientific": "Daucus carota",
    "category": "root",
    "categoryName": "Root Vegetables",
    "targetMoisture": 56,
    "targetPh": 6.2,
    "targetN": 90,
    "targetP": 70,
    "targetK": 175,
    "tempRange": "14 - 21 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "70 - 80 days",
    "notes": "Stunning purple exterior with vibrant bright orange core. High anthocyanin antioxidant content.",
    "soil": "Light, fluffy, stone-free loam",
    "sun": "Full Sun",
    "germination": "12 - 22 °C (10 - 18 days)",
    "irrigationTip": "Maintain steady moisture throughout root expansion.",
    "feeding": "Potassium-rich organic kelp meal.",
    "pests": "Carrot fly. Interplant with garlic.",
    "companions": "Garlic, Peas, Marigolds."
  },
  {
    "id": "radish_cherry",
    "name": "Radish (Cherry Belle / Red Globe)",
    "scientific": "Raphanus sativus",
    "category": "root",
    "categoryName": "Root Vegetables",
    "targetMoisture": 62,
    "targetPh": 6.5,
    "targetN": 100,
    "targetP": 45,
    "targetK": 140,
    "tempRange": "12 - 20 °C",
    "waterFreq": "Moderate (Ultra-fast cycle)",
    "waterLevel": "Moderate",
    "daysToHarvest": "22 - 28 days",
    "notes": "Fastest crop in the vegetable garden. Harvest promptly; holding in ground beyond 30 days causes spongy, pithy, split globes.",
    "soil": "Loose, light, quick-draining soil",
    "sun": "Full Sun to partial afternoon shade",
    "germination": "12 - 25 °C (3 - 5 days ultra-rapid germination)",
    "irrigationTip": "Regular, even watering keeps radishes crisp and mild; water stress makes them burning hot.",
    "feeding": "Low nutrient need; pre-plant compost is sufficient.",
    "pests": "Flea beetles, root maggots. Floating row covers.",
    "companions": "Cucumbers, Squash, Peppers (acts as trap crop for beetles)."
  },
  {
    "id": "radish_daikon",
    "name": "Daikon Radish (Miyashige White)",
    "scientific": "Raphanus sativus var. longipinnatus",
    "category": "root",
    "categoryName": "Root Vegetables",
    "targetMoisture": 60,
    "targetPh": 6.4,
    "targetN": 110,
    "targetP": 50,
    "targetK": 160,
    "tempRange": "12 - 22 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "55 - 65 days",
    "notes": "Massive white taproot (30-45 cm long). Powerful bio-drilling cover crop that aerates heavy compacted clay soil.",
    "soil": "Deep, loose, stone-free soil",
    "sun": "Full Sun",
    "germination": "12 - 22 °C (4 - 7 days)",
    "irrigationTip": "Consistent watering; prevents woody core and split roots.",
    "feeding": "Moderate phosphorus and potassium.",
    "pests": "Harlequin bugs. Trap crops.",
    "companions": "Spinach, Lettuce, Peas."
  },
  {
    "id": "radish_french",
    "name": "French Breakfast Radish",
    "scientific": "Raphanus sativus",
    "category": "root",
    "categoryName": "Root Vegetables",
    "targetMoisture": 62,
    "targetPh": 6.5,
    "targetN": 95,
    "targetP": 45,
    "targetK": 135,
    "tempRange": "12 - 20 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "25 - 30 days",
    "notes": "Elongated red cylinder with crisp white tip. Mild, sweet, crunchy flavor traditionally eaten with butter and sea salt.",
    "soil": "Light, sandy, organic-rich soil",
    "sun": "Full Sun",
    "germination": "12 - 22 °C (3 - 5 days)",
    "irrigationTip": "Frequent light watering.",
    "feeding": "No supplemental feed needed if soil is fertile.",
    "pests": "Flea beetles.",
    "companions": "Bush beans, Carrots."
  },
  {
    "id": "radish_black",
    "name": "Black Spanish Round Radish",
    "scientific": "Raphanus sativus var. niger",
    "category": "root",
    "categoryName": "Root Vegetables",
    "targetMoisture": 58,
    "targetPh": 6.5,
    "targetN": 110,
    "targetP": 50,
    "targetK": 155,
    "tempRange": "10 - 20 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "55 - 65 days",
    "notes": "Rough black skin with solid, pungent, fiery white flesh. Excellent winter storage root (stores for months).",
    "soil": "Deep, well-worked soil",
    "sun": "Full Sun",
    "germination": "12 - 20 °C (4 - 8 days)",
    "irrigationTip": "Steady moisture prevents hollow centers.",
    "feeding": "Wood ash and compost.",
    "pests": "Root maggots.",
    "companions": "Cabbage, Peas."
  },
  {
    "id": "beetroot_red",
    "name": "Beetroot (Detroit Dark Red)",
    "scientific": "Beta vulgaris subsp. vulgaris",
    "category": "root",
    "categoryName": "Root Vegetables",
    "targetMoisture": 60,
    "targetPh": 6.6,
    "targetN": 110,
    "targetP": 65,
    "targetK": 180,
    "tempRange": "14 - 22 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "55 - 65 days",
    "notes": "Both root and young greens are edible. Sensitive to boron deficiency which causes black internal heart rot.",
    "soil": "Loose, fertile loam with pH 6.2 - 7.0; avoid acidic soils",
    "sun": "Full Sun (min 5 hours)",
    "germination": "10 - 24 °C (5 - 10 days; soak cluster seeds in warm water 2 hours before sowing)",
    "irrigationTip": "Keep root zone evenly moist; dry spells cause tough woody zoning rings in the beet flesh.",
    "feeding": "High potassium and phosphorus; trace boron application if internal black spots appear.",
    "pests": "Leaf miners, wireworms. Crop rotation.",
    "companions": "Onions, Kohlrabi, Lettuce, Cabbage."
  },
  {
    "id": "beetroot_golden",
    "name": "Golden Beetroot (Touchstone Gold)",
    "scientific": "Beta vulgaris",
    "category": "root",
    "categoryName": "Root Vegetables",
    "targetMoisture": 60,
    "targetPh": 6.6,
    "targetN": 105,
    "targetP": 60,
    "targetK": 175,
    "tempRange": "14 - 22 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "55 - 65 days",
    "notes": "Mellow sweet flavor that does not bleed red juice when cooked. High culinary value in gourmet roasting.",
    "soil": "Well-drained loam free from hard clods",
    "sun": "Full Sun",
    "germination": "12 - 22 °C (6 - 12 days)",
    "irrigationTip": "Consistent watering preserves tender, sweet flesh.",
    "feeding": "Kelp meal and bone meal.",
    "pests": "Leaf miner.",
    "companions": "Dwarf beans, Sage."
  },
  {
    "id": "turnip",
    "name": "Turnip (Purple Top White Globe)",
    "scientific": "Brassica rapa subsp. rapa",
    "category": "root",
    "categoryName": "Root Vegetables",
    "targetMoisture": 60,
    "targetPh": 6.5,
    "targetN": 120,
    "targetP": 50,
    "targetK": 160,
    "tempRange": "12 - 20 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "45 - 55 days",
    "notes": "Dual crop: tender turnip greens harvested at 3 weeks, crisp sweet roots at 7 weeks. Thrives in cool autumn beds.",
    "soil": "Moist, loose loam with good drainage",
    "sun": "Full Sun to partial shade",
    "germination": "12 - 24 °C (3 - 6 days)",
    "irrigationTip": "Regular watering prevents woody bitterness.",
    "feeding": "Compost top-dress; avoid heavy raw manure.",
    "pests": "Flea beetles, root maggots. Dust with diatomaceous earth.",
    "companions": "Peas, Vetch, Clover."
  },
  {
    "id": "rutabaga",
    "name": "Rutabaga / Swede (American Purple Top)",
    "scientific": "Brassica napus var. napobrassicata",
    "category": "root",
    "categoryName": "Root Vegetables",
    "targetMoisture": 62,
    "targetPh": 6.4,
    "targetN": 130,
    "targetP": 55,
    "targetK": 175,
    "tempRange": "12 - 19 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "85 - 100 days",
    "notes": "Yellow-fleshed sweet winter root vegetable. Sweetens significantly following several hard autumn frosts.",
    "soil": "Deep, fertile, stone-free loam",
    "sun": "Full Sun",
    "germination": "15 - 22 °C (5 - 9 days)",
    "irrigationTip": "Deep steady watering; drought causes tough woody texture.",
    "feeding": "High potassium and phosphorus.",
    "pests": "Clubroot, cabbage worms.",
    "companions": "Peas, Onions."
  },
  {
    "id": "parsnip",
    "name": "Parsnip (Hollow Crown)",
    "scientific": "Pastinaca sativa",
    "category": "root",
    "categoryName": "Root Vegetables",
    "targetMoisture": 56,
    "targetPh": 6.5,
    "targetN": 95,
    "targetP": 65,
    "targetK": 180,
    "tempRange": "12 - 20 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "105 - 120 days",
    "notes": "Very slow germination (14-25 days). Leave in ground through winter; freezing temperatures convert starches into rich sugars.",
    "soil": "Very deep, stone-free sandy loam",
    "sun": "Full Sun",
    "germination": "10 - 18 °C (14 - 24 days slow; use fresh seed every year)",
    "irrigationTip": "Slow deep irrigation encourages long taproot.",
    "feeding": "Phosphorus and potassium (greensand, bone meal).",
    "pests": "Carrot rust fly, canker.",
    "companions": "Radishes, Lettuce, Garlic."
  },
  {
    "id": "celeriac",
    "name": "Celeriac / Celery Root (Monarch)",
    "scientific": "Apium graveolens var. rapaceum",
    "category": "root",
    "categoryName": "Root Vegetables",
    "targetMoisture": 68,
    "targetPh": 6.5,
    "targetN": 145,
    "targetP": 50,
    "targetK": 180,
    "tempRange": "14 - 20 °C",
    "waterFreq": "High (Marshland heritage)",
    "waterLevel": "High",
    "daysToHarvest": "100 - 120 days",
    "notes": "Heavy moisture feeder from celery family grown for its knobby subterranean root bulb. Needs long cool season.",
    "soil": "Rich, moisture-retentive, heavy organic loam",
    "sun": "Full Sun to light partial shade",
    "germination": "15 - 21 °C (14 - 21 days; needs light to germinate)",
    "irrigationTip": "Soil must never dry out; keep consistently moist.",
    "feeding": "Heavy feeder: side dress with compost and kelp meal monthly.",
    "pests": "Celery fly, slug damage.",
    "companions": "Bush beans, Leeks, Tomatoes."
  },
  {
    "id": "horseradish",
    "name": "Horseradish (Bohemian)",
    "scientific": "Armoracia rusticana",
    "category": "root",
    "categoryName": "Root Vegetables",
    "targetMoisture": 55,
    "targetPh": 6.5,
    "targetN": 100,
    "targetP": 45,
    "targetK": 160,
    "tempRange": "10 - 24 °C",
    "waterFreq": "Low-Moderate (Vigorous perennial)",
    "waterLevel": "Low",
    "daysToHarvest": "140 - 160 days",
    "notes": "Perennial root packed with pungent sinigrin. Incredibly hardy; plant in root barriers or barrels to prevent invasive spreading.",
    "soil": "Deep, loose, fertile soil",
    "sun": "Full Sun",
    "germination": "Propagated via root cuttings (sets) planted at 45° angle",
    "irrigationTip": "Moderate watering; drought tolerant once roots delve deep.",
    "feeding": "Compost top-dress in early spring.",
    "pests": "Flea beetles (minimal effect on robust foliage).",
    "companions": "Potatoes (repels Colorado potato beetles)."
  },
  {
    "id": "onion_yellow",
    "name": "Yellow Storage Onion (Patterson)",
    "scientific": "Allium cepa",
    "category": "allium",
    "categoryName": "Alliums, Bulbs & Tubers",
    "targetMoisture": 52,
    "targetPh": 6.5,
    "targetN": 120,
    "targetP": 60,
    "targetK": 165,
    "tempRange": "14 - 24 °C",
    "waterFreq": "Low-Moderate",
    "waterLevel": "Low",
    "daysToHarvest": "100 - 115 days",
    "notes": "Shallow rooting system; sensitive to weed competition. Stop irrigation completely when 50% of the leaf tops fall over naturally.",
    "soil": "Porous, weed-free, well-draining sandy loam with high compost",
    "sun": "Full Sun (needs long daylight hours to trigger bulbing)",
    "germination": "10 - 24 °C (6 - 12 days)",
    "irrigationTip": "Regular shallow irrigation during leafy growth; strictly withhold water once necks soften and bend to cure skins.",
    "feeding": "Side dress with nitrogen every 3 weeks until bulbing begins; then stop.",
    "pests": "Onion thrips, downy mildew. Spray with neem oil or insecticidal soap.",
    "companions": "Carrots, Beets, Lettuce, Chamomile (repels carrot fly)."
  },
  {
    "id": "onion_red",
    "name": "Red Sweet Onion (Red Wethersfield)",
    "scientific": "Allium cepa",
    "category": "allium",
    "categoryName": "Alliums, Bulbs & Tubers",
    "targetMoisture": 52,
    "targetPh": 6.5,
    "targetN": 115,
    "targetP": 55,
    "targetK": 160,
    "tempRange": "15 - 25 °C",
    "waterFreq": "Low-Moderate",
    "waterLevel": "Low",
    "daysToHarvest": "95 - 105 days",
    "notes": "Sweet, mild flavor ideal for raw salads and burgers. Thinner skins require careful field curing in shade.",
    "soil": "Fertile, loose loam with great drainage",
    "sun": "Full Sun",
    "germination": "12 - 22 °C (6 - 10 days)",
    "irrigationTip": "Keep top 5 cm evenly moist during bulbing phase.",
    "feeding": "Balanced organic NPK.",
    "pests": "Thrips. Overhead watering early in morning dislodges thrips.",
    "companions": "Strawberries, Tomatoes, Cabbage."
  },
  {
    "id": "shallot",
    "name": "French Shallot (Jemor)",
    "scientific": "Allium cepa var. aggregatum",
    "category": "allium",
    "categoryName": "Alliums, Bulbs & Tubers",
    "targetMoisture": 50,
    "targetPh": 6.5,
    "targetN": 110,
    "targetP": 50,
    "targetK": 155,
    "tempRange": "13 - 22 °C",
    "waterFreq": "Low",
    "waterLevel": "Low",
    "daysToHarvest": "90 - 100 days",
    "notes": "Grows in clusters of multiple bulbs from a single mother clove. Gourmet sweet, subtle garlicky flavor prized in French gastronomy.",
    "soil": "Light, sandy, very fast-draining soil",
    "sun": "Full Sun",
    "germination": "Planted as sets in autumn or early spring",
    "irrigationTip": "Low water requirement; excessive moisture rots bulb clusters.",
    "feeding": "Light compost top-dressing; avoid high nitrogen.",
    "pests": "Onion fly. Row covers.",
    "companions": "Beets, Spinach, Strawberries."
  },
  {
    "id": "scallion",
    "name": "Spring Onion / Scallion (White Lisbon)",
    "scientific": "Allium fistulosum",
    "category": "allium",
    "categoryName": "Alliums, Bulbs & Tubers",
    "targetMoisture": 62,
    "targetPh": 6.5,
    "targetN": 135,
    "targetP": 40,
    "targetK": 145,
    "tempRange": "12 - 24 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "50 - 60 days",
    "notes": "Non-bulbing bunching onion. Hill soil around stems 2-3 times during growth to blanch long white tender shanks.",
    "soil": "Moist, loose, fertile garden loam",
    "sun": "Full Sun to light partial shade",
    "germination": "12 - 24 °C (5 - 9 days)",
    "irrigationTip": "Keep soil evenly moist for tender, succulent green stems.",
    "feeding": "Diluted fish hydrolysate every 14 days.",
    "pests": "Thrips, downy mildew.",
    "companions": "Carrots, Tomatoes, Lettuce."
  },
  {
    "id": "leek",
    "name": "Leek (American Flag / Giant Musselburgh)",
    "scientific": "Allium ampeloprasum var. porrum",
    "category": "allium",
    "categoryName": "Alliums, Bulbs & Tubers",
    "targetMoisture": 64,
    "targetPh": 6.7,
    "targetN": 145,
    "targetP": 45,
    "targetK": 170,
    "tempRange": "12 - 20 °C",
    "waterFreq": "Moderate-High",
    "waterLevel": "Moderate",
    "daysToHarvest": "100 - 120 days",
    "notes": "Cold hardy (overwinters in freezing soil). Plant in deep trenches and backfill gradually to produce long white blanched shafts.",
    "soil": "Deep, rich, loose loam with abundant well-rotted manure",
    "sun": "Full Sun",
    "germination": "13 - 22 °C (8 - 14 days)",
    "irrigationTip": "Regular steady moisture ensures thick succulent white stems.",
    "feeding": "High-nitrogen organic feed at monthly intervals.",
    "pests": "Leek moth, onion thrips. Fleece covers.",
    "companions": "Carrots, Celery, Cabbage."
  },
  {
    "id": "garlic_hardneck",
    "name": "Hardneck Garlic (Rocambole / German White)",
    "scientific": "Allium sativum var. ophioscorodon",
    "category": "allium",
    "categoryName": "Alliums, Bulbs & Tubers",
    "targetMoisture": 48,
    "targetPh": 6.5,
    "targetN": 120,
    "targetP": 55,
    "targetK": 165,
    "tempRange": "10 - 22 °C",
    "waterFreq": "Low",
    "waterLevel": "Low",
    "daysToHarvest": "210 - 240 days (Overwinter)",
    "notes": "Requires cold vernalization (4-8 weeks below 5°C) to differentiate into cloves. Produces delicious edible curling flower scapes in early summer.",
    "soil": "Loose, rich, highly permeable soil with excellent winter drainage",
    "sun": "Full Sun (min 6-8 hours)",
    "germination": "Cloves plant in autumn 5 cm deep; root before winter ground freeze",
    "irrigationTip": "Moderate spring watering during vegetative push; stop watering 3 weeks before harvest when lower 3-4 leaves brown.",
    "feeding": "Side dress with blood meal or alfalfa meal in early spring; snap scapes to direct energy into bulb.",
    "pests": "White rot, wireworms. Strictly rotate alliums on 4-year cycle.",
    "companions": "Roses, Tomatoes, Peppers (natural antifungal and insect-repellent properties)."
  },
  {
    "id": "garlic_softneck",
    "name": "Softneck Garlic (California Early / Silver White)",
    "scientific": "Allium sativum var. sativum",
    "category": "allium",
    "categoryName": "Alliums, Bulbs & Tubers",
    "targetMoisture": 48,
    "targetPh": 6.5,
    "targetN": 115,
    "targetP": 50,
    "targetK": 160,
    "tempRange": "12 - 25 °C",
    "waterFreq": "Low",
    "waterLevel": "Low",
    "daysToHarvest": "180 - 210 days",
    "notes": "Pliable stems can be braided into decorative hanging braids. Superior long-term shelf storage (9-12 months).",
    "soil": "Well-drained sandy loam",
    "sun": "Full Sun",
    "germination": "Plant cloves in late autumn or early spring",
    "irrigationTip": "Withhold water when leaves start drying down.",
    "feeding": "Bone meal and compost.",
    "pests": "Nematodes, thrips.",
    "companions": "Fruit trees, Tomatoes, Spinach."
  },
  {
    "id": "ginger",
    "name": "Culinary Ginger (Zingiber officinale)",
    "scientific": "Zingiber officinale",
    "category": "allium",
    "categoryName": "Alliums, Bulbs & Tubers",
    "targetMoisture": 72,
    "targetPh": 6.0,
    "targetN": 150,
    "targetP": 50,
    "targetK": 180,
    "tempRange": "24 - 32 °C",
    "waterFreq": "High (Tropical understory)",
    "waterLevel": "High",
    "daysToHarvest": "240 - 270 days",
    "notes": "Loves high humidity, warm soil, and indirect or filtered sunlight. Heavy feeder requiring periodic hilling of rich compost.",
    "soil": "Rich, loose, well-draining soil with 40% organic compost and sand",
    "sun": "Filtered dappled light to partial shade (intolerant of scorching direct sun)",
    "germination": "Rhizome buds sprout at 24 - 29 °C (2 - 4 weeks)",
    "irrigationTip": "Keep continuously moist but never soggy; rhizomes rot easily in cold waterlogged mud.",
    "feeding": "Monthly liquid seaweed and high-potassium compost tea to swell underground rhizomes.",
    "pests": "Bacterial wilt, root-knot nematodes. Clean planting stock.",
    "companions": "Turmeric, Hibiscus, Lemongrass."
  },
  {
    "id": "turmeric",
    "name": "Turmeric Rhizome (Curcuma longa)",
    "scientific": "Curcuma longa",
    "category": "allium",
    "categoryName": "Alliums, Bulbs & Tubers",
    "targetMoisture": 70,
    "targetPh": 6.2,
    "targetN": 140,
    "targetP": 50,
    "targetK": 190,
    "tempRange": "24 - 35 °C",
    "waterFreq": "High",
    "waterLevel": "High",
    "daysToHarvest": "250 - 280 days",
    "notes": "Vibrant golden rhizome containing medicinal curcumin. Needs 9 months of warm frost-free climate.",
    "soil": "Loose, humus-rich, well-aerated sandy loam",
    "sun": "Partial shade to morning sun",
    "germination": "Rhizome eyes sprout at 25 - 30 °C",
    "irrigationTip": "Consistent watering through growing season; withdraw water when broad leaves turn yellow and die down.",
    "feeding": "Vermicompost and wood ash.",
    "pests": "Shoot borer, leaf blotch.",
    "companions": "Ginger, Sweet potato, Cardamom."
  },
  {
    "id": "sweet_potato",
    "name": "Sweet Potato (Beauregard / Georgia Jet)",
    "scientific": "Ipomoea batatas",
    "category": "allium",
    "categoryName": "Alliums, Bulbs & Tubers",
    "targetMoisture": 56,
    "targetPh": 5.8,
    "targetN": 80,
    "targetP": 60,
    "targetK": 200,
    "tempRange": "24 - 35 °C",
    "waterFreq": "Low-Moderate (Drought tolerant)",
    "waterLevel": "Low",
    "daysToHarvest": "95 - 120 days",
    "notes": "Excessive nitrogen causes rampant sprawling vines with pencil-thin inedible roots. High potassium produces fat, sweet, smooth tubers.",
    "soil": "Warm, light, well-draining sandy loam with pH 5.5 - 6.5",
    "sun": "Full Sun (needs hot weather)",
    "germination": "Planted as rooted slips (cuttings) in warm soil (> 18°C)",
    "irrigationTip": "Consistent moisture during first 40 days; very drought-hardy afterward. Stop water 2 weeks before harvest.",
    "feeding": "Low nitrogen, high potassium (greensand, sulfate of potash).",
    "pests": "Sweet potato weevil, wireworms. Cure harvested tubers at 30°C and 85% humidity for 7 days to sweeten.",
    "companions": "Bush beans, Thyme, Marigolds."
  },
  {
    "id": "taro",
    "name": "Taro / Colocasia (Elephant Ear / Arbi)",
    "scientific": "Colocasia esculenta",
    "category": "allium",
    "categoryName": "Alliums, Bulbs & Tubers",
    "targetMoisture": 78,
    "targetPh": 6.0,
    "targetN": 150,
    "targetP": 45,
    "targetK": 180,
    "tempRange": "25 - 35 °C",
    "waterFreq": "Very High",
    "waterLevel": "High",
    "daysToHarvest": "200 - 240 days",
    "notes": "Starchy underground corms and tender leaves (must be cooked to break down calcium oxalate crystals). Thrives in boggy margins.",
    "soil": "Moist, heavy loam or clay rich in organic matter",
    "sun": "Full Sun to partial shade",
    "germination": "Corms sprout at 24 - 30 °C",
    "irrigationTip": "Abundant water; can be grown in standing shallow water.",
    "feeding": "High organic matter and potassium.",
    "pests": "Taro beetle, leaf blight.",
    "companions": "Water spinach, Lemongrass."
  },
  {
    "id": "cassava",
    "name": "Cassava / Yuca / Manioc",
    "scientific": "Manihot esculenta",
    "category": "allium",
    "categoryName": "Alliums, Bulbs & Tubers",
    "targetMoisture": 45,
    "targetPh": 5.8,
    "targetN": 70,
    "targetP": 50,
    "targetK": 170,
    "tempRange": "25 - 38 °C",
    "waterFreq": "Low (Extremely drought tolerant)",
    "waterLevel": "Low",
    "daysToHarvest": "240 - 300 days",
    "notes": "One of the world's most drought-resistant calorie crops. Heavy woody tuberous roots must be cooked.",
    "soil": "Poor to average sandy loam; excellent drainage required",
    "sun": "Full Sun",
    "germination": "Stem cuttings (stakes) planted horizontally or vertically",
    "irrigationTip": "Minimal watering needed once rooted; handles long dry seasons.",
    "feeding": "Low nutrient requirement; excess N causes vine growth with small tubers.",
    "pests": "Cassava mosaic virus (whiteflies). Resistant varieties.",
    "companions": "Cowpeas, Peanuts."
  },
  {
    "id": "bean_bush_green",
    "name": "Bush Green Bean (Blue Lake 274)",
    "scientific": "Phaseolus vulgaris",
    "category": "legume",
    "categoryName": "Legumes & Pods (Fabaceae)",
    "targetMoisture": 60,
    "targetPh": 6.5,
    "targetN": 60,
    "targetP": 50,
    "targetK": 140,
    "tempRange": "18 - 28 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "50 - 60 days",
    "notes": "Nitrogen-fixing legume (Rhizobium symbiosis). Do NOT apply synthetic high nitrogen, which suppresses nodulation and causes pod drop.",
    "soil": "Warm, well-aerated, light garden soil (pH 6.0 - 6.8)",
    "sun": "Full Sun (min 6-8 hours)",
    "germination": "18 - 29 °C (6 - 10 days; sow directly after frost)",
    "irrigationTip": "Consistent watering from blossom to harvest; avoid overhead sprinklers when flowering to prevent blossom drop.",
    "feeding": "Inoculate seed with Rhizobium bacteria; light phosphorus & potassium only.",
    "pests": "Mexican bean beetle (Epilachna varivestis), spider mites. Handpick beetles and larvae.",
    "companions": "Corn, Summer savory (deters bean beetles), Cucumbers, Carrots."
  },
  {
    "id": "bean_pole",
    "name": "Pole Runner Bean (Kentucky Wonder)",
    "scientific": "Phaseolus coccineus",
    "category": "legume",
    "categoryName": "Legumes & Pods (Fabaceae)",
    "targetMoisture": 62,
    "targetPh": 6.5,
    "targetN": 65,
    "targetP": 55,
    "targetK": 150,
    "tempRange": "16 - 26 °C",
    "waterFreq": "Moderate-High",
    "waterLevel": "Moderate",
    "daysToHarvest": "65 - 75 days",
    "notes": "Climbing vine requiring 2-meter trellis or bamboo teepee. Continuous harvest stimulates non-stop blooming through summer.",
    "soil": "Deep, fertile loam rich in compost",
    "sun": "Full Sun",
    "germination": "18 - 26 °C (7 - 12 days)",
    "irrigationTip": "Ample deep watering during pod development.",
    "feeding": "Compost mulching; low nitrogen.",
    "pests": "Aphids, bean beetles.",
    "companions": "Corn, Squash, Rosemary."
  },
  {
    "id": "pea_sugar_snap",
    "name": "Sugar Snap Pea (Sugar Ann)",
    "scientific": "Pisum sativum var. macrocarpon",
    "category": "legume",
    "categoryName": "Legumes & Pods (Fabaceae)",
    "targetMoisture": 64,
    "targetPh": 6.8,
    "targetN": 50,
    "targetP": 60,
    "targetK": 150,
    "tempRange": "12 - 20 °C",
    "waterFreq": "Moderate (Cool season)",
    "waterLevel": "Moderate",
    "daysToHarvest": "55 - 65 days",
    "notes": "Both pod and peas are juicy, crisp, and intensely sweet. Direct sow in early spring as soon as ground can be worked.",
    "soil": "Well-drained, lime-amended loam with pH 6.5 - 7.5",
    "sun": "Full Sun (cool season)",
    "germination": "7 - 18 °C (Cold tolerant; 7 - 14 days)",
    "irrigationTip": "Even moisture keeps pods sweet and crisp; water stress leads to tough, starchy pods.",
    "feeding": "Legume inoculant at planting; bone meal for phosphorus.",
    "pests": "Pea aphids, powdery mildew in late spring.",
    "companions": "Carrots, Radishes, Turnips, Spinach."
  },
  {
    "id": "pea_snow",
    "name": "Snow Pea / Mangetout (Mammoth Melting)",
    "scientific": "Pisum sativum var. saccharatum",
    "category": "legume",
    "categoryName": "Legumes & Pods (Fabaceae)",
    "targetMoisture": 62,
    "targetPh": 6.7,
    "targetN": 50,
    "targetP": 55,
    "targetK": 145,
    "tempRange": "12 - 20 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "55 - 65 days",
    "notes": "Flat, edible-podded pea harvested while interior peas are just tiny beads. Essential in Asian stir-fries.",
    "soil": "Fertile loam with great drainage",
    "sun": "Full Sun to partial shade",
    "germination": "8 - 18 °C (6 - 12 days)",
    "irrigationTip": "Light frequent irrigation at root level.",
    "feeding": "Wood ash and compost.",
    "pests": "Birds attacking seedlings; use netting.",
    "companions": "Cucumbers, Beans, Potatoes."
  },
  {
    "id": "edamame",
    "name": "Edamame / Soybean (Midori Giant)",
    "scientific": "Glycine max",
    "category": "legume",
    "categoryName": "Legumes & Pods (Fabaceae)",
    "targetMoisture": 58,
    "targetPh": 6.4,
    "targetN": 60,
    "targetP": 60,
    "targetK": 150,
    "tempRange": "21 - 30 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "75 - 85 days",
    "notes": "Harvest when pods are plump and bright green, before pods turn yellow and dry. Boil in salted water for healthy snack.",
    "soil": "Warm, well-draining garden soil",
    "sun": "Full Sun",
    "germination": "20 - 28 °C (5 - 8 days)",
    "irrigationTip": "Critical watering period is during flowering and pod fill.",
    "feeding": "Bradyrhizobium japonicum inoculant.",
    "pests": "Stink bugs, Japanese beetles.",
    "companions": "Corn, Cucumbers."
  },
  {
    "id": "broad_bean",
    "name": "Broad Bean / Fava Bean (Windsor)",
    "scientific": "Vicia faba",
    "category": "legume",
    "categoryName": "Legumes & Pods (Fabaceae)",
    "targetMoisture": 62,
    "targetPh": 6.8,
    "targetN": 50,
    "targetP": 55,
    "targetK": 145,
    "tempRange": "10 - 18 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "85 - 100 days",
    "notes": "Thrives in chilly spring/autumn weather (frost hardy down to -5°C). Pinch off growing tips once lower pods set to deter black aphids.",
    "soil": "Deep, moisture-retentive, heavy loam",
    "sun": "Full Sun",
    "germination": "8 - 18 °C (10 - 14 days)",
    "irrigationTip": "Even moisture during blooming; pinch shoot tips to speed pod filling.",
    "feeding": "Compost and bone meal.",
    "pests": "Black bean aphid (Aphis fabae). Companion plant with summer savory.",
    "companions": "Summer savory, Potatoes."
  },
  {
    "id": "chickpea",
    "name": "Chickpea / Garbanzo Bean",
    "scientific": "Cicer arietinum",
    "category": "legume",
    "categoryName": "Legumes & Pods (Fabaceae)",
    "targetMoisture": 48,
    "targetPh": 6.6,
    "targetN": 45,
    "targetP": 55,
    "targetK": 135,
    "tempRange": "18 - 28 °C",
    "waterFreq": "Low (Semi-arid crop)",
    "waterLevel": "Low",
    "daysToHarvest": "90 - 105 days",
    "notes": "Semi-arid legume covered in glandular hairs secreting malic acid. Highly drought resistant; hates heavy waterlogging.",
    "soil": "Dry, sandy, well-aerated soil",
    "sun": "Full Sun",
    "germination": "15 - 24 °C (6 - 10 days)",
    "irrigationTip": "Low watering; allow soil to dry between applications.",
    "feeding": "Mesorhizobium ciceri inoculant.",
    "pests": "Pod borer (Helicoverpa armigera). Pheromone traps.",
    "companions": "Mustard, Safflower."
  },
  {
    "id": "cowpea",
    "name": "Cowpea / Black-Eyed Pea (California Blackeye)",
    "scientific": "Vigna unguiculata",
    "category": "legume",
    "categoryName": "Legumes & Pods (Fabaceae)",
    "targetMoisture": 50,
    "targetPh": 6.2,
    "targetN": 50,
    "targetP": 50,
    "targetK": 140,
    "tempRange": "24 - 35 °C",
    "waterFreq": "Low",
    "waterLevel": "Low",
    "daysToHarvest": "65 - 75 days",
    "notes": "Heat-loving Southern staple that fixes massive nitrogen. Thrives in dry heat where standard green beans falter.",
    "soil": "Tolerates poor, sandy, infertile soils",
    "sun": "Full Sun",
    "germination": "21 - 32 °C (4 - 7 days)",
    "irrigationTip": "Moderate during early seedling establishment; drought hardy once taproot forms.",
    "feeding": "Low nutrient need; fixes own nitrogen.",
    "pests": "Cowpea curculio, aphids.",
    "companions": "Corn, Okra, Sweet potato."
  },
  {
    "id": "basil_sweet",
    "name": "Sweet Genovese Basil",
    "scientific": "Ocimum basilicum",
    "category": "herb",
    "categoryName": "Herbs & Aromatics",
    "targetMoisture": 58,
    "targetPh": 6.5,
    "targetN": 130,
    "targetP": 40,
    "targetK": 150,
    "tempRange": "22 - 30 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "40 - 55 days",
    "notes": "Pinch terminal flower buds immediately to prevent bitter leaf flavor and encourage dense bushy branching. Loves heat.",
    "soil": "Warm, fertile, well-draining soil rich in compost",
    "sun": "Full Sun (min 6-8 hours; highly frost sensitive)",
    "germination": "21 - 27 °C (5 - 8 days)",
    "irrigationTip": "Water early morning at soil level; wet leaves in cold evenings encourage fusarium wilt and downy mildew.",
    "feeding": "Diluted fish emulsion or balanced liquid organic feed every 2 weeks.",
    "pests": "Japanese beetles, aphids, downy mildew. Resistant cultivars (Prospera).",
    "companions": "Tomatoes, Peppers, Oregano (improves vigor and flavor of companion tomatoes)."
  },
  {
    "id": "basil_thai",
    "name": "Thai Holy Basil (Tulsi / Kaphrao)",
    "scientific": "Ocimum tenuiflorum",
    "category": "herb",
    "categoryName": "Herbs & Aromatics",
    "targetMoisture": 55,
    "targetPh": 6.5,
    "targetN": 120,
    "targetP": 38,
    "targetK": 145,
    "tempRange": "24 - 34 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "45 - 60 days",
    "notes": "Spicy, clove-like, peppery aroma. Revered across South and Southeast Asia for medicinal adaptogenic teas and stir-fries.",
    "soil": "Well-drained sandy loam",
    "sun": "Full Sun",
    "germination": "22 - 30 °C (7 - 12 days)",
    "irrigationTip": "Allow surface soil to dry slightly between waterings.",
    "feeding": "Vermicompost every month.",
    "pests": "Aphids, leafhoppers.",
    "companions": "Chili peppers, Eggplants."
  },
  {
    "id": "mint_spearmint",
    "name": "Spearmint (Mentha spicata)",
    "scientific": "Mentha spicata",
    "category": "herb",
    "categoryName": "Herbs & Aromatics",
    "targetMoisture": 70,
    "targetPh": 6.5,
    "targetN": 140,
    "targetP": 35,
    "targetK": 140,
    "tempRange": "15 - 25 °C",
    "waterFreq": "High (Invasive stolons)",
    "waterLevel": "High",
    "daysToHarvest": "35 - 50 days (Perennial)",
    "notes": "Aggressive subterranean rhizome runners will overrun gardens. Always grow in containers, buried pots, or dedicated barrier beds.",
    "soil": "Moist, rich, humusy soil",
    "sun": "Full Sun to partial shade",
    "germination": "Propagated reliably by stem cuttings or division (roots in 5-7 days)",
    "irrigationTip": "Keep continuously moist; tolerates wet feet.",
    "feeding": "Light balanced fertilizer once in spring.",
    "pests": "Mint rust. Cut plants back to ground if rust spots appear.",
    "companions": "Cabbage, Tomatoes (strong menthol scent repels cabbage moths)."
  },
  {
    "id": "cilantro",
    "name": "Cilantro / Coriander (Santo)",
    "scientific": "Coriandrum sativum",
    "category": "herb",
    "categoryName": "Herbs & Aromatics",
    "targetMoisture": 58,
    "targetPh": 6.5,
    "targetN": 120,
    "targetP": 35,
    "targetK": 130,
    "tempRange": "14 - 22 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "35 - 45 days (Leaves), 90 days (Seeds)",
    "notes": "Bolts quickly in heat (> 25°C). Plant slow-bolt varieties; allow bolted plants to produce fragrant coriander spice seeds.",
    "soil": "Light, fast-draining loamy soil",
    "sun": "Full Sun in cool weather; Partial afternoon shade in summer",
    "germination": "15 - 20 °C (7 - 14 days; gently crush double-seed husk before sowing)",
    "irrigationTip": "Regular watering prevents premature bolting.",
    "feeding": "Light compost; excess nitrogen reduces essential oil aroma.",
    "pests": "Aphids. Attracts beneficial syrphid flies and parasitic wasps when flowering.",
    "companions": "Tomatoes, Spinach, Jalapeños."
  },
  {
    "id": "parsley_flat",
    "name": "Italian Flat-Leaf Parsley (Giant of Italy)",
    "scientific": "Petroselinum crispum var. neapolitanum",
    "category": "herb",
    "categoryName": "Herbs & Aromatics",
    "targetMoisture": 62,
    "targetPh": 6.5,
    "targetN": 130,
    "targetP": 40,
    "targetK": 145,
    "tempRange": "14 - 22 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "60 - 75 days (Biennial)",
    "notes": "Far more flavorful in cooking than curly parsley. Slow germination (soak seed 24 hours in warm water). Host for swallowtail butterfly caterpillars.",
    "soil": "Deep, fertile, moisture-retentive loam",
    "sun": "Full Sun to partial shade",
    "germination": "15 - 22 °C (Slow: 14 - 28 days)",
    "irrigationTip": "Keep soil evenly moist throughout the season.",
    "feeding": "Fish emulsion every 4 weeks.",
    "pests": "Black swallowtail caterpillars (plant extra to share with butterflies!).",
    "companions": "Tomatoes, Asparagus, Roses."
  },
  {
    "id": "rosemary",
    "name": "Garden Rosemary (Tuscan Blue)",
    "scientific": "Salvia rosmarinus",
    "category": "herb",
    "categoryName": "Herbs & Aromatics",
    "targetMoisture": 40,
    "targetPh": 7.0,
    "targetN": 80,
    "targetP": 35,
    "targetK": 120,
    "tempRange": "15 - 28 °C",
    "waterFreq": "Low (Mediterranean shrub)",
    "waterLevel": "Low",
    "daysToHarvest": "80 - 100 days (Perennial)",
    "notes": "Woody Mediterranean perennial. Extremely susceptible to root rot if overwatered. Requires sandy, gritty, alkaline soil.",
    "soil": "Gritty, rocky, sharply draining alkaline soil (pH 6.5 - 7.5)",
    "sun": "Intense Full Sun",
    "germination": "Best grown from stem cuttings; seeds have low (<30%) germination",
    "irrigationTip": "Allow root ball to dry out substantially between irrigations; avoid wet feet.",
    "feeding": "Minimal feed; excess fertilizer causes floppy growth and weak fragrance.",
    "pests": "Powdery mildew if air circulation is poor, spittlebugs.",
    "companions": "Cabbage, Beans, Carrots (repels carrot rust fly and cabbage moths)."
  },
  {
    "id": "thyme",
    "name": "English Garden Thyme",
    "scientific": "Thymus vulgaris",
    "category": "herb",
    "categoryName": "Herbs & Aromatics",
    "targetMoisture": 42,
    "targetPh": 7.0,
    "targetN": 85,
    "targetP": 35,
    "targetK": 125,
    "tempRange": "15 - 26 °C",
    "waterFreq": "Low",
    "waterLevel": "Low",
    "daysToHarvest": "70 - 80 days (Perennial)",
    "notes": "Drought-hardy woody perennial rich in antiseptic thymol oil. Excellent living groundcover that suppresses weeds.",
    "soil": "Poor to average, fast-draining, gravelly soil",
    "sun": "Full Sun",
    "germination": "15 - 22 °C (10 - 18 days)",
    "irrigationTip": "Water deeply only when soil is completely dry.",
    "feeding": "Spring top-dress with bone meal.",
    "pests": "Root rot in wet clay soil.",
    "companions": "Eggplant, Potatoes, Tomatoes."
  },
  {
    "id": "oregano",
    "name": "Greek Oregano (True Origanum vulgare)",
    "scientific": "Origanum vulgare subsp. hirtum",
    "category": "herb",
    "categoryName": "Herbs & Aromatics",
    "targetMoisture": 42,
    "targetPh": 6.8,
    "targetN": 85,
    "targetP": 35,
    "targetK": 120,
    "tempRange": "16 - 28 °C",
    "waterFreq": "Low",
    "waterLevel": "Low",
    "daysToHarvest": "60 - 75 days (Perennial)",
    "notes": "Flavor intensifies under warm, dry, lean soil conditions. Over-watering and high fertility dilute the aromatic essential oils.",
    "soil": "Well-draining, moderately fertile soil",
    "sun": "Full Sun",
    "germination": "15 - 22 °C (8 - 14 days)",
    "irrigationTip": "Water sparingly; drought tolerant once established.",
    "feeding": "Low nutrient requirement.",
    "pests": "Aphids, spider mites in dry greenhouse conditions.",
    "companions": "Peppers, Tomatoes, Squash."
  },
  {
    "id": "fenugreek",
    "name": "Fenugreek / Methi",
    "scientific": "Trigonella foenum-graecum",
    "category": "herb",
    "categoryName": "Herbs & Aromatics",
    "targetMoisture": 55,
    "targetPh": 6.5,
    "targetN": 70,
    "targetP": 45,
    "targetK": 130,
    "tempRange": "15 - 25 °C",
    "waterFreq": "Moderate (Fast cycle)",
    "waterLevel": "Moderate",
    "daysToHarvest": "25 - 35 days (Greens), 80 days (Seeds)",
    "notes": "Aromatic legume with maple-syrup scent. Harvest young tender leaves as microgreens or mature pods for culinary spice seeds.",
    "soil": "Light, loamy, well-draining soil",
    "sun": "Full Sun to partial shade",
    "germination": "15 - 22 °C (3 - 6 days fast germination)",
    "irrigationTip": "Light regular watering; avoid waterlogging.",
    "feeding": "Fixes its own nitrogen; low phosphorus feed only.",
    "pests": "Aphids, powdery mildew.",
    "companions": "Spinach, Carrots, Coriander."
  },
  {
    "id": "lemongrass",
    "name": "West Indian Lemongrass",
    "scientific": "Cymbopogon citratus",
    "category": "herb",
    "categoryName": "Herbs & Aromatics",
    "targetMoisture": 65,
    "targetPh": 6.2,
    "targetN": 140,
    "targetP": 40,
    "targetK": 160,
    "tempRange": "22 - 35 °C",
    "waterFreq": "Moderate-High (Tropical clumping grass)",
    "waterLevel": "Moderate",
    "daysToHarvest": "80 - 100 days (Perennial)",
    "notes": "Large clumping tropical grass containing aromatic citronella. Swollen stalk bases are sliced into curries, soups, and herbal teas.",
    "soil": "Rich, moist, loamy soil with great drainage",
    "sun": "Full Sun (min 6-8 hours)",
    "germination": "Grown from rooted stalk cuttings in water (roots in 7-10 days)",
    "irrigationTip": "Ample moisture during active summer growth; reduce in winter.",
    "feeding": "High-nitrogen liquid feed every month in warm season.",
    "pests": "Virtually pest-free; natural mosquito deterrent.",
    "companions": "Ginger, Turmeric, Chili peppers."
  },
  {
    "id": "corn_sweet",
    "name": "Sweet Corn (Golden Bantam / Peaches & Cream)",
    "scientific": "Zea mays var. saccharata",
    "category": "specialty",
    "categoryName": "Stalks, Shoots & Specialties",
    "targetMoisture": 66,
    "targetPh": 6.5,
    "targetN": 180,
    "targetP": 60,
    "targetK": 170,
    "tempRange": "20 - 32 °C",
    "waterFreq": "High (Wind pollinated)",
    "waterLevel": "High",
    "daysToHarvest": "75 - 85 days",
    "notes": "Wind-pollinated: must always be planted in compact blocks (at least 4x4 grid) rather than single long rows to ensure full ear kernel set.",
    "soil": "Deep, warm, highly fertile soil with generous compost",
    "sun": "Full Sun (needs maximum sun and heat)",
    "germination": "18 - 32 °C (4 - 8 days)",
    "irrigationTip": "Crucial deep watering when tassels emerge and silks appear; dry stress causes missing kernels (blanking).",
    "feeding": "Heavy nitrogen feeder: side dress with blood meal when plants are knee-high and again at tasseling.",
    "pests": "Corn earworm (Helicoverpa zea). Apply drops of mineral oil to silk tips 4 days after silk emergence.",
    "companions": "Beans (climb corn stalk and fix N), Squash (shades ground) - 'Three Sisters'."
  },
  {
    "id": "asparagus",
    "name": "Asparagus (Mary Washington / Jersey Giant)",
    "scientific": "Asparagus officinalis",
    "category": "specialty",
    "categoryName": "Stalks, Shoots & Specialties",
    "targetMoisture": 58,
    "targetPh": 7.0,
    "targetN": 130,
    "targetP": 70,
    "targetK": 180,
    "tempRange": "15 - 25 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "2 - 3 years to first harvest (20+ year perennial)",
    "notes": "Long-lived perennial bed. Do not harvest spears during first 2 years; allow ferns to nourish massive crown storage roots.",
    "soil": "Very deep, highly permeable, stone-free sandy loam (pH 6.5 - 7.5)",
    "sun": "Full Sun",
    "germination": "Planted as 1-year-old dormant crowns in 20 cm trenches",
    "irrigationTip": "Regular watering during spear emergence and fern development.",
    "feeding": "Heavy annual top-dress with composted manure and rock phosphate in autumn.",
    "pests": "Asparagus beetle (Crioceris asparagi). Handpick beetles.",
    "companions": "Tomatoes (contain solanine which repels asparagus beetle), Parsley, Marigolds."
  },
  {
    "id": "celery",
    "name": "Celery (Tall Utah)",
    "scientific": "Apium graveolens var. dulce",
    "category": "specialty",
    "categoryName": "Stalks, Shoots & Specialties",
    "targetMoisture": 75,
    "targetPh": 6.5,
    "targetN": 160,
    "targetP": 55,
    "targetK": 185,
    "tempRange": "15 - 21 °C",
    "waterFreq": "Very High (Marsh native)",
    "waterLevel": "High",
    "daysToHarvest": "100 - 120 days",
    "notes": "Descended from wild marshland bog plants. Any moisture deficit results in tough, stringy, hollow, bitter stalks.",
    "soil": "Rich, moisture-retentive muck soil with high organic compost",
    "sun": "Full Sun to partial shade in warm zones",
    "germination": "15 - 21 °C (Slow: 14 - 21 days; needs light to germinate)",
    "irrigationTip": "Keep continuously wet; drip lines must run frequently.",
    "feeding": "Heavy nitrogen and calcium feed; calcium prevents blackheart disorder.",
    "pests": "Slugs, celery leaf tier. Mulch with straw.",
    "companions": "Bush beans, Tomatoes, Cabbage."
  },
  {
    "id": "okra",
    "name": "Okra / Ladyfinger (Clemson Spineless)",
    "scientific": "Abelmoschus esculentus",
    "category": "specialty",
    "categoryName": "Stalks, Shoots & Specialties",
    "targetMoisture": 58,
    "targetPh": 6.5,
    "targetN": 120,
    "targetP": 50,
    "targetK": 165,
    "tempRange": "24 - 36 °C",
    "waterFreq": "Moderate (Heat & drought tolerant)",
    "waterLevel": "Moderate",
    "daysToHarvest": "55 - 65 days",
    "notes": "Magnificent hibiscus-like flowers followed by tender pods. Harvest pods every 2 days when 7-10 cm long; oversized pods turn woody.",
    "soil": "Warm, well-aerated loam with good drainage",
    "sun": "Intense Full Sun (loves extreme tropical heat)",
    "germination": "24 - 32 °C (5 - 10 days; soak hard seeds in warm water 24 hours)",
    "irrigationTip": "Deep watering once or twice weekly; remarkably drought hardy.",
    "feeding": "Moderate compost; excess nitrogen delays pod formation.",
    "pests": "Corn earworm, root-knot nematodes. Wear gloves to harvest (spines irritate skin).",
    "companions": "Peppers, Eggplants, Melons, Sweet potatoes."
  },
  {
    "id": "moringa",
    "name": "Moringa / Drumstick Tree (Moringa oleifera)",
    "scientific": "Moringa oleifera",
    "category": "specialty",
    "categoryName": "Stalks, Shoots & Specialties",
    "targetMoisture": 45,
    "targetPh": 6.5,
    "targetN": 110,
    "targetP": 45,
    "targetK": 160,
    "tempRange": "25 - 40 °C",
    "waterFreq": "Low",
    "waterLevel": "Low",
    "daysToHarvest": "90 days (Leaves), 180 days (Drumstick pods)",
    "notes": "'Miracle Tree' with nutrient-dense edible leaves and long ridged drumstick pods. Fast growing; withstands severe dry spells.",
    "soil": "Sandy, fast-draining, poor to average soils",
    "sun": "Full Sun",
    "germination": "22 - 32 °C (7 - 14 days)",
    "irrigationTip": "Low water requirement; roots rot rapidly in waterlogged soil.",
    "feeding": "Prune tops at 1.5 meters to encourage bushy, harvestable branches.",
    "pests": "Caterpillars, aphids. Highly hardy.",
    "companions": "Legumes, Papaya, Banana."
  },
  {
    "id": "strawberry",
    "name": "Garden Strawberry (Albion Everbearing)",
    "scientific": "Fragaria × ananassa",
    "category": "specialty",
    "categoryName": "Stalks, Shoots & Specialties",
    "targetMoisture": 65,
    "targetPh": 6.0,
    "targetN": 110,
    "targetP": 55,
    "targetK": 175,
    "tempRange": "16 - 26 °C",
    "waterFreq": "Moderate-High (Shallow root system)",
    "waterLevel": "Moderate",
    "daysToHarvest": "60 - 75 days (Everbearing)",
    "notes": "Acidic soil preference (pH 5.5 - 6.5). Mulch with pine needles or clean straw to keep berries off bare soil and prevent fungal rot.",
    "soil": "Rich, acidic, sandy loam with 30% organic compost",
    "sun": "Full Sun (min 8 hours for high sugar content)",
    "germination": "Planted as bare-root crowns with crown bud set flush with soil line",
    "irrigationTip": "Consistent drip irrigation; avoid overhead watering to prevent gray mold (Botrytis).",
    "feeding": "Potassium sulfate and bone meal; avoid excess nitrogen which causes soft rotting fruit.",
    "pests": "Slugs, birds, spider mites. Bird netting and straw mulch.",
    "companions": "Borage (enhances flavor and attracts pollinators), Spinach, Thyme."
  },
  {
    "id": "rhubarb",
    "name": "Crimson Victoria Rhubarb",
    "scientific": "Rheum rhabarbarum",
    "category": "specialty",
    "categoryName": "Stalks, Shoots & Specialties",
    "targetMoisture": 62,
    "targetPh": 6.5,
    "targetN": 140,
    "targetP": 55,
    "targetK": 180,
    "tempRange": "12 - 20 °C",
    "waterFreq": "Moderate",
    "waterLevel": "Moderate",
    "daysToHarvest": "2nd year onward (Long-lived perennial)",
    "notes": "Tart crimson stalks used in pies and jams. CAUTION: Leaf blades contain toxic oxalic acid and must NEVER be eaten.",
    "soil": "Deep, highly fertile, well-draining soil",
    "sun": "Full Sun to partial afternoon shade",
    "germination": "Planted from dormant root crowns in spring",
    "irrigationTip": "Deep weekly watering; cut flower stalks as soon as they appear to preserve crown energy.",
    "feeding": "Heavy annual top-dress with aged steer manure in late autumn.",
    "pests": "Rhubarb curculio, crown rot. Excellent soil drainage.",
    "companions": "Garlic, Onions, Kale."
  },
  {
    "id": "artichoke_globe",
    "name": "Green Globe Artichoke",
    "scientific": "Cynara cardunculus var. scolymus",
    "category": "specialty",
    "categoryName": "Stalks, Shoots & Specialties",
    "targetMoisture": 60,
    "targetPh": 6.6,
    "targetN": 135,
    "targetP": 50,
    "targetK": 175,
    "tempRange": "15 - 24 °C",
    "waterFreq": "Moderate-High",
    "waterLevel": "Moderate",
    "daysToHarvest": "90 - 110 days (Perennial in zones 7+)",
    "notes": "Magnificent thistle producing edible immature flower buds. Silver architectural foliage up to 1.5 m wide.",
    "soil": "Deep, nutrient-rich, well-draining loam",
    "sun": "Full Sun",
    "germination": "18 - 25 °C (10 - 18 days)",
    "irrigationTip": "Deep watering twice weekly; mulch heavily to cool root zone in hot summers.",
    "feeding": "Heavy feeder: side dress with compost and organic kelp meal monthly.",
    "pests": "Artichoke plume moth, aphids. Insecticidal soap.",
    "companions": "Tarragon, Cucumbers, Sunflowers."
  }
];

    // ========================================================================
    // PART 1 & 2: MASTER FIELD CROPS DATABASE (50 COMMERCIAL & AGRONOMIC VARIETIES)
    // Values are general guidelines. Verify against local agricultural university / ICAR recommendations for your region and variety.
    // Country and season data is general guidance. Sowing windows vary by variety, altitude and local climate. Confirm with your local agricultural university / KVK.
    // ========================================================================
    const FIELD_CROP_DATABASE = [
  {
    "id": "wheat_aestivum",
    "name": "Wheat (Kanak / Gehun)",
    "scientific": "Triticum aestivum",
    "category": "cereal",
    "categoryName": "Cereals & Millets (Poaceae)",
    "hindiName": "गेहूं",
    "aliases": [
      "gehu",
      "gehun",
      "kanak",
      "godhumai",
      "wheat",
      "triticum"
    ],
    "targetMoisture": 55,
    "targetPh": 6.8,
    "targetN": 140,
    "targetP": 55,
    "targetK": 150,
    "tempRange": "15 - 25 °C",
    "waterFreq": "4-6 irrigations at critical stages",
    "waterLevel": "Moderate",
    "daysToHarvest": "115 - 135 days",
    "notes": "Staple cool-season cereal. Crown root initiation (CRI) at 20-25 days after sowing is the single most moisture-critical stage.",
    "soil": "Well-drained fertile clay loam or loam with neutral pH",
    "sun": "Full Sun (6-8+ hours/day)",
    "germination": "18 - 22 °C (4 - 7 days)",
    "irrigationTip": "Critical stages: Crown Root Initiation (21 DAS), Tillering (40 DAS), Jointing (60 DAS), Flowering (80 DAS), Milk stage (100 DAS). Avoid waterlogging.",
    "feeding": "120:60:40 kg/ha NPK. Apply 50% N + full P and K at sowing; split remaining N at CRI and boot leaf stages.",
    "pests": "Yellow rust, brown rust, aphids, termite. Seed treatment with Carbendazim (2g/kg) and Chlorpyrifos.",
    "companions": "Chickpea, Mustard (intercropping ratio 9:1), Field Pea.",
    "criticalStages": "Crown root initiation (CRI at 20-25 DAS), tillering, late jointing, flowering, milk, and dough filling.",
    "countries": [
      "India",
      "China",
      "Russia",
      "United States",
      "France",
      "Canada",
      "Australia",
      "Ukraine"
    ],
    "regions": [
      "Punjab",
      "Haryana",
      "Uttar Pradesh",
      "Madhya Pradesh",
      "Rajasthan",
      "Bihar"
    ],
    "season": "Rabi",
    "seasonGlobal": "Cool season / winter cereal",
    "sowingMonths": [
      10,
      11,
      12
    ],
    "harvestMonths": [
      3,
      4,
      5
    ],
    "climate": "Cool, dry winters; bright sunny days during grain ripening; 15 to 25 °C during vegetative growth.",
    "regionNote": "In north India sow late Oct to mid Dec; in the southern hemisphere (Australia, Argentina) sow Apr to Jun."
  },
  {
    "id": "barley_jau",
    "name": "Barley / Jau (Hordeum vulgare)",
    "scientific": "Hordeum vulgare",
    "category": "cereal",
    "categoryName": "Cereals & Millets (Poaceae)",
    "hindiName": "जौ",
    "aliases": [
      "jau",
      "jaw",
      "jow",
      "barley",
      "yava",
      "hordeum"
    ],
    "targetMoisture": 50,
    "targetPh": 7.2,
    "targetN": 90,
    "targetP": 45,
    "targetK": 120,
    "tempRange": "12 - 24 °C",
    "waterFreq": "2-3 irrigations during tillering and heading",
    "waterLevel": "Low",
    "daysToHarvest": "110 - 130 days",
    "notes": "Highly drought- and salinity-tolerant cool-season grain. Widely used for malt, brewing, feed, and diabetic food grain.",
    "soil": "Tolerant of saline, alkaline, and marginal sandy loam soils; pH 6.5 - 8.2",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "15 - 20 °C (3 - 6 days)",
    "irrigationTip": "Requires 2 to 3 irrigations: active tillering (30-35 DAS) and flag leaf/flowering stage. Extremely sensitive to waterlogging.",
    "feeding": "60:30:20 kg/ha NPK. Malt barley needs lower nitrogen to keep grain protein below 11.5%.",
    "pests": "Barley stripe rust, covered smut, aphids. Treat seed with Vitavax (2.5 g/kg).",
    "companions": "Gram (Chickpea), Mustard, Linseed.",
    "criticalStages": "Seedling emergence, tillering (30 DAS), flag leaf emergence, and grain filling.",
    "countries": [
      "Russia",
      "Germany",
      "France",
      "Canada",
      "Australia",
      "India",
      "Turkey",
      "United Kingdom"
    ],
    "regions": [
      "Rajasthan",
      "Uttar Pradesh",
      "Haryana",
      "Madhya Pradesh",
      "Punjab",
      "Bihar"
    ],
    "season": "Rabi",
    "seasonGlobal": "Cool season hardy cereal / malt grain",
    "sowingMonths": [
      10,
      11,
      12
    ],
    "harvestMonths": [
      3,
      4
    ],
    "climate": "Cool, dry weather during growth; warm, dry sunny weather at ripening.",
    "regionNote": "Sown Oct-Nov in the plains of northern India; sown Apr-May in European and Australian spring/winter cycles."
  },
  {
    "id": "rice_paddy",
    "name": "Rice / Paddy (Dhan)",
    "scientific": "Oryza sativa",
    "category": "cereal",
    "categoryName": "Cereals & Millets (Poaceae)",
    "hindiName": "धान / चावल",
    "aliases": [
      "dhan",
      "chawal",
      "paddy",
      "rice",
      "arisi",
      "oryza"
    ],
    "targetMoisture": 78,
    "targetPh": 6.2,
    "targetN": 160,
    "targetP": 60,
    "targetK": 160,
    "tempRange": "22 - 34 °C",
    "waterFreq": "Submerged/saturated root zone; AWD irrigation",
    "waterLevel": "High",
    "daysToHarvest": "110 - 150 days",
    "notes": "Primary monsoon staple. Alternate Wetting and Drying (AWD) saves up to 30% water without reducing yield compared to continuous flooding.",
    "soil": "Heavy clay or clay-loam with impermeable subsoil pan (puddled soil)",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "25 - 35 °C (3 - 5 days)",
    "irrigationTip": "Critical stages: Panicle initiation, booting, flowering, and early milk stage. Maintain 2-5 cm standing water during panicle development.",
    "feeding": "120:60:60 kg/ha NPK + 25 kg/ha ZnSO4. Apply Zinc in soil to prevent Khaira disease.",
    "pests": "Yellow stem borer, brown planthopper (BPH), bacterial leaf blight, blast.",
    "companions": "Azolla (bio-fertilizer), Dhaincha (green manure before puddling), Fish (rice-fish culture).",
    "criticalStages": "Tillering, panicle initiation (PI), heading, flowering, and dough stage.",
    "countries": [
      "China",
      "India",
      "Bangladesh",
      "Indonesia",
      "Vietnam",
      "Thailand",
      "Philippines",
      "Japan"
    ],
    "regions": [
      "West Bengal",
      "Punjab",
      "Uttar Pradesh",
      "Andhra Pradesh",
      "Telangana",
      "Odisha",
      "Tamil Nadu"
    ],
    "season": "Kharif",
    "seasonGlobal": "Warm season monsoon wetland crop",
    "sowingMonths": [
      6,
      7
    ],
    "harvestMonths": [
      10,
      11,
      12
    ],
    "climate": "Hot, humid climate with abundant rainfall (100-150 cm); 20 to 35 °C during growth.",
    "regionNote": "Main crop (Aman) sown Jun-Jul; Boro (summer rice) sown Nov-Dec in eastern India; Aus sown Mar-Apr."
  },
  {
    "id": "maize_corn",
    "name": "Maize / Corn (Makka)",
    "scientific": "Zea mays",
    "category": "cereal",
    "categoryName": "Cereals & Millets (Poaceae)",
    "hindiName": "मक्का",
    "aliases": [
      "makka",
      "corn",
      "maize",
      "makai",
      "cholam",
      "bhutta"
    ],
    "targetMoisture": 62,
    "targetPh": 6.5,
    "targetN": 180,
    "targetP": 65,
    "targetK": 170,
    "tempRange": "20 - 32 °C",
    "waterFreq": "5-6 irrigations; critical at tasseling and silking",
    "waterLevel": "Moderate",
    "daysToHarvest": "85 - 110 days",
    "notes": "Queen of cereals. High biomass producer with heavy nitrogen and potassium demand. Highly susceptible to moisture stress at tasseling and silking.",
    "soil": "Deep, fertile, well-drained sandy loam to silt loam; rich in organic matter",
    "sun": "Full Sun (min 6-8 hours daily)",
    "germination": "20 - 30 °C (4 - 6 days)",
    "irrigationTip": "Critical stages: Knee-high (30-35 DAS), Tasseling (45-50 DAS), Silking (55-60 DAS), Grain filling. Moisture stress at silking drops yield by 50%.",
    "feeding": "150:60:60 kg/ha NPK. 3-split N application: 20% basal, 40% knee-high, 40% tasseling.",
    "pests": "Fall Armyworm (FAW - Spodoptera frugiperda), stem borer, turcicum leaf blight.",
    "companions": "Soybean, Cowpea, Green gram, Groundnut.",
    "criticalStages": "Knee-high vegetative stage, tasseling, silking, blister, and physiological maturity.",
    "countries": [
      "United States",
      "China",
      "Brazil",
      "Argentina",
      "India",
      "Ukraine",
      "Mexico",
      "South Africa"
    ],
    "regions": [
      "Karnataka",
      "Madhya Pradesh",
      "Bihar",
      "Tamil Nadu",
      "Telangana",
      "Maharashtra",
      "Rajasthan"
    ],
    "season": "Kharif",
    "seasonGlobal": "Warm season high-energy cereal / grain & fodder",
    "sowingMonths": [
      6,
      7
    ],
    "harvestMonths": [
      9,
      10,
      11
    ],
    "climate": "Warm, sunny weather; 21 to 32 °C during growth; sensitive to frost and waterlogging.",
    "regionNote": "Grown in Kharif (Jun-Jul), Rabi (Oct-Nov in Bihar/South India), and Spring (Feb-Mar in Punjab/Haryana)."
  },
  {
    "id": "sorghum_jowar",
    "name": "Sorghum / Jowar (Great Millet)",
    "scientific": "Sorghum bicolor",
    "category": "cereal",
    "categoryName": "Cereals & Millets (Poaceae)",
    "hindiName": "ज्वार",
    "aliases": [
      "jowar",
      "jola",
      "cholam",
      "sorghum",
      "jonnalu",
      "milo"
    ],
    "targetMoisture": 45,
    "targetPh": 7.0,
    "targetN": 100,
    "targetP": 45,
    "targetK": 110,
    "tempRange": "24 - 35 °C",
    "waterFreq": "Drought-hardy; 1-2 supplemental irrigations if dry",
    "waterLevel": "Low",
    "daysToHarvest": "100 - 120 days",
    "notes": "Climate-smart ancient grain with profound drought tolerance. Deep rooting system; can go dormant during prolonged dry spells.",
    "soil": "Clayey, black cotton soils, or medium loams; tolerates poor fertility",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "22 - 32 °C (3 - 5 days)",
    "irrigationTip": "Critical stages: Flag leaf stage, flowering, and grain development. Withstands dry spells but responds very well to protective irrigation.",
    "feeding": "80:40:40 kg/ha NPK. Split nitrogen at sowing and 30-35 DAS.",
    "pests": "Shoot fly (Atherigona soccata), stem borer, head bug, grain mold.",
    "companions": "Pigeon pea (Arhar 2:1), Green gram, Cowpea.",
    "criticalStages": "Seedling (5-20 DAS - shoot fly risk), panicle initiation, flowering, and milk stage.",
    "countries": [
      "United States",
      "Nigeria",
      "India",
      "Sudan",
      "Mexico",
      "Ethiopia",
      "China",
      "Australia"
    ],
    "regions": [
      "Maharashtra",
      "Karnataka",
      "Rajasthan",
      "Madhya Pradesh",
      "Andhra Pradesh",
      "Tamil Nadu"
    ],
    "season": "Kharif",
    "seasonGlobal": "Warm, arid & semi-arid drought-resistant grain",
    "sowingMonths": [
      6,
      7
    ],
    "harvestMonths": [
      10,
      11
    ],
    "climate": "Hot, dry climate; 25 to 35 °C; highly efficient C4 photosynthesis.",
    "regionNote": "Kharif jowar sown Jun-Jul; Rabi jowar (celebrated Maldandi quality) sown Sep-Oct in Maharashtra & Karnataka."
  },
  {
    "id": "pearl_millet_bajra",
    "name": "Pearl Millet / Bajra",
    "scientific": "Pennisetum glaucum",
    "category": "cereal",
    "categoryName": "Cereals & Millets (Poaceae)",
    "hindiName": "बाजरा",
    "aliases": [
      "bajra",
      "bajri",
      "sajjalu",
      "kambu",
      "pearl millet",
      "pennisetum"
    ],
    "targetMoisture": 42,
    "targetPh": 7.5,
    "targetN": 80,
    "targetP": 40,
    "targetK": 90,
    "tempRange": "26 - 38 °C",
    "waterFreq": "Extremely low water requirement (rainfed staple)",
    "waterLevel": "Low",
    "daysToHarvest": "75 - 90 days",
    "notes": "Highest heat and drought tolerance among all cultivated cereals. Thrives in arid sandy desert soils where other crops fail.",
    "soil": "Sandy, sandy loam, light soils; can tolerate saline and marginal soils",
    "sun": "Full Sun (6-8+ hours/day)",
    "germination": "25 - 35 °C (3 - 5 days)",
    "irrigationTip": "Generally grown rainfed (250-450 mm rain). If irrigating: critical at boot leaf and flowering stages.",
    "feeding": "60:30:30 kg/ha NPK for rainfed hybrids; 80:40:40 for irrigated crops.",
    "pests": "Downy mildew (green ear disease), ergot, shoot fly.",
    "companions": "Moth bean, Cowpea, Cluster bean (Guar).",
    "criticalStages": "Tillering (20-25 DAS), boot leaf emergence (40 DAS), and flowering (50-55 DAS).",
    "countries": [
      "India",
      "Niger",
      "Nigeria",
      "Mali",
      "Burkina Faso",
      "Senegal",
      "Sudan"
    ],
    "regions": [
      "Rajasthan",
      "Gujarat",
      "Uttar Pradesh",
      "Haryana",
      "Maharashtra"
    ],
    "season": "Kharif",
    "seasonGlobal": "Ultra-hardy desert / semi-arid cereal",
    "sowingMonths": [
      6,
      7
    ],
    "harvestMonths": [
      9,
      10
    ],
    "climate": "Hot, arid to semi-arid; thrives even at 40 °C+ and in sandy desert conditions.",
    "regionNote": "Main crop sown with monsoon onset (late Jun to mid Jul); summer bajra sown Feb-Mar in Gujarat."
  },
  {
    "id": "finger_millet_ragi",
    "name": "Finger Millet / Ragi (Mandua)",
    "scientific": "Eleusine coracana",
    "category": "cereal",
    "categoryName": "Cereals & Millets (Poaceae)",
    "hindiName": "रागी / मडुआ",
    "aliases": [
      "ragi",
      "mandua",
      "kezhvaragu",
      "ragulu",
      "finger millet",
      "eleusine"
    ],
    "targetMoisture": 50,
    "targetPh": 6.5,
    "targetN": 90,
    "targetP": 45,
    "targetK": 100,
    "tempRange": "20 - 32 °C",
    "waterFreq": "Moderate drought tolerance; 3-4 irrigations",
    "waterLevel": "Low",
    "daysToHarvest": "95 - 120 days",
    "notes": "Nutrient powerhouse richest in calcium (344 mg/100g) and dietary fiber. Excellent for rainfed hill and plateau agriculture.",
    "soil": "Red sandy loam, laterite, or black soils with good drainage; pH 5.5 - 7.5",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "20 - 30 °C (4 - 6 days)",
    "irrigationTip": "Critical stages: Tillering, flowering, and grain filling. Avoid prolonged dry spells during finger emergence.",
    "feeding": "60:30:30 kg/ha NPK for rainfed; 100:50:50 for irrigated transplanted ragi.",
    "pests": "Blast disease (Pyricularia grisea), stem borer, grasshoppers.",
    "companions": "Pigeon pea, Field bean (Avare), Soybean.",
    "criticalStages": "Seedling establishment, tillering, panicle initiation, and dough stage.",
    "countries": [
      "India",
      "Ethiopia",
      "Kenya",
      "Uganda",
      "Tanzania",
      "Nepal"
    ],
    "regions": [
      "Karnataka",
      "Tamil Nadu",
      "Uttarakhand",
      "Odisha",
      "Andhra Pradesh",
      "Maharashtra"
    ],
    "season": "Kharif",
    "seasonGlobal": "High-calcium tropical hill & dryland millet",
    "sowingMonths": [
      6,
      7,
      8
    ],
    "harvestMonths": [
      10,
      11,
      12
    ],
    "climate": "Warm, sub-humid to semi-arid tropical and subtropical climates; thrives from sea level up to 2100 m altitude.",
    "regionNote": "Sown Jun-Jul in South India (Kharif) and Sep-Oct in Rabi (irrigated); sown Apr-May in Uttarakhand hills."
  },
  {
    "id": "oats_field",
    "name": "Oats / Jai (Field Grain & Forage)",
    "scientific": "Avena sativa",
    "category": "cereal",
    "categoryName": "Cereals & Millets (Poaceae)",
    "hindiName": "जई",
    "aliases": [
      "jai",
      "oats",
      "oat",
      "avena",
      "jaee"
    ],
    "targetMoisture": 54,
    "targetPh": 6.4,
    "targetN": 120,
    "targetP": 50,
    "targetK": 130,
    "tempRange": "12 - 22 °C",
    "waterFreq": "3-4 irrigations; moist soil preferred",
    "waterLevel": "Moderate",
    "daysToHarvest": "100 - 125 days",
    "notes": "Rich in beta-glucan soluble fiber. Excellent dual-purpose cereal for high-quality breakfast grain and succulent green fodder.",
    "soil": "Fertile, well-drained loam or clay-loam; tolerates slight soil acidity",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "12 - 20 °C (4 - 7 days)",
    "irrigationTip": "Irrigate immediately after sowing, then at crown root stage (25-30 DAS), panicle initiation, and flowering.",
    "feeding": "80:40:40 kg/ha NPK. For multi-cut fodder, apply 30 kg N/ha after each cut.",
    "pests": "Crown rust, powdery mildew, loose smut, aphids.",
    "companions": "Berseem, Vetch, Mustard.",
    "criticalStages": "Tillering, flag leaf, panicle emergence, and milk stage.",
    "countries": [
      "Russia",
      "Canada",
      "Poland",
      "Finland",
      "Australia",
      "United States",
      "India"
    ],
    "regions": [
      "Punjab",
      "Haryana",
      "Uttar Pradesh",
      "Himachal Pradesh",
      "Madhya Pradesh"
    ],
    "season": "Rabi",
    "seasonGlobal": "Cool temperate winter cereal & premium forage",
    "sowingMonths": [
      10,
      11,
      12
    ],
    "harvestMonths": [
      3,
      4
    ],
    "climate": "Cool, moist climate with temperatures between 10 and 22 °C during growth.",
    "regionNote": "Sown mid Oct to Nov across northern India; sown Mar-May in Canada, Northern Europe, and Scandinavia."
  },
  {
    "id": "foxtail_millet",
    "name": "Foxtail Millet / Kangni (Kakun)",
    "scientific": "Setaria italica",
    "category": "cereal",
    "categoryName": "Cereals & Millets (Poaceae)",
    "hindiName": "कंगनी / काकुन",
    "aliases": [
      "kangni",
      "kakun",
      "tenai",
      "korra",
      "foxtail millet",
      "setaria"
    ],
    "targetMoisture": 44,
    "targetPh": 6.8,
    "targetN": 70,
    "targetP": 35,
    "targetK": 80,
    "tempRange": "20 - 32 °C",
    "waterFreq": "Very low; 1-2 irrigations if dry",
    "waterLevel": "Low",
    "daysToHarvest": "70 - 85 days",
    "notes": "One of the oldest cultivated millets. Short growth duration (75 days) makes it ideal for contingent drought cropping.",
    "soil": "Light sandy loam to red loams with moderate drainage",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "20 - 28 °C (3 - 5 days)",
    "irrigationTip": "Drought-tolerant; irrigate at tillering (25 DAS) and flowering if rainfall fails.",
    "feeding": "40:20:20 kg/ha NPK.",
    "pests": "Rust, smut, shoot fly, armyworm.",
    "companions": "Pigeon pea, Black gram, Groundnut.",
    "criticalStages": "Tillering, heading, and grain development.",
    "countries": [
      "China",
      "India",
      "Nigeria",
      "Niger",
      "Japan"
    ],
    "regions": [
      "Andhra Pradesh",
      "Karnataka",
      "Telangana",
      "Rajasthan",
      "Maharashtra"
    ],
    "season": "Kharif",
    "seasonGlobal": "Short-duration fast-maturing dryland grain",
    "sowingMonths": [
      6,
      7
    ],
    "harvestMonths": [
      9,
      10
    ],
    "climate": "Warm, semi-arid conditions; 20 to 32 °C; low water footprint.",
    "regionNote": "Sown Jun-Jul with monsoon rains; also grown as summer catch crop (Feb-Mar) under irrigation."
  },
  {
    "id": "proso_millet",
    "name": "Proso Millet / Cheena (Broomcorn)",
    "scientific": "Panicum miliaceum",
    "category": "cereal",
    "categoryName": "Cereals & Millets (Poaceae)",
    "hindiName": "चीना",
    "aliases": [
      "cheena",
      "barri",
      "proso millet",
      "broomcorn",
      "variga",
      "panicum"
    ],
    "targetMoisture": 44,
    "targetPh": 6.5,
    "targetN": 65,
    "targetP": 30,
    "targetK": 75,
    "tempRange": "18 - 30 °C",
    "waterFreq": "Lowest water requirement among cereals (60-70 days)",
    "waterLevel": "Low",
    "daysToHarvest": "60 - 75 days",
    "notes": "Fastest-growing cereal grain on Earth (60-70 days from seed to harvest). Lowest water requirement per unit grain produced.",
    "soil": "Well-drained sandy loam or alluvial soil",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "18 - 28 °C (3 - 5 days)",
    "irrigationTip": "1 to 2 light irrigations at 25-30 DAS (tillering) and panicle emergence.",
    "feeding": "40:20:20 kg/ha NPK.",
    "pests": "Shoot fly, head smut.",
    "companions": "Green gram, Sesame.",
    "criticalStages": "Panicle emergence and seed fill.",
    "countries": [
      "Russia",
      "United States",
      "China",
      "India",
      "Ukraine",
      "Kazakhstan"
    ],
    "regions": [
      "Bihar",
      "Uttar Pradesh",
      "Madhya Pradesh",
      "Karnataka",
      "Andhra Pradesh"
    ],
    "season": "Zaid",
    "seasonGlobal": "Ultra short-duration summer catch cereal",
    "sowingMonths": [
      3,
      4
    ],
    "harvestMonths": [
      5,
      6
    ],
    "climate": "Warm, sunny, low-humidity summer weather; 20 to 32 °C.",
    "regionNote": "Ideal Zaid / summer crop between Rabi harvest and Kharif sowing; also grown Kharif in drylands."
  },
  {
    "id": "barnyard_millet",
    "name": "Barnyard Millet / Sanwa (Jhangora)",
    "scientific": "Echinochloa frumentacea",
    "category": "cereal",
    "categoryName": "Cereals & Millets (Poaceae)",
    "hindiName": "सांवा / झंगोरा",
    "aliases": [
      "sanwa",
      "jhangora",
      "kuthiraivali",
      "udalu",
      "barnyard millet"
    ],
    "targetMoisture": 46,
    "targetPh": 6.5,
    "targetN": 60,
    "targetP": 30,
    "targetK": 70,
    "tempRange": "18 - 30 °C",
    "waterFreq": "Low water demand; tolerates moisture stress and flooding",
    "waterLevel": "Low",
    "daysToHarvest": "70 - 90 days",
    "notes": "Traditional Himalayan hill staple and fasting grain (Vrat food). High iron and zinc bioavailability.",
    "soil": "Marginal, sandy loam, hill slopes, and shallow soils",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "18 - 26 °C (4 - 6 days)",
    "irrigationTip": "Rainfed in hills; 1-2 irrigations at panicle emergence if grown on plains.",
    "feeding": "40:20:20 kg/ha NPK.",
    "pests": "Smut, shoot fly.",
    "companions": "Cowpea, Soybean (hill terracing rotations).",
    "criticalStages": "Tillering and panicle development.",
    "countries": [
      "India",
      "Japan",
      "China",
      "Korea",
      "Nepal"
    ],
    "regions": [
      "Uttarakhand",
      "Himachal Pradesh",
      "Tamil Nadu",
      "Andhra Pradesh",
      "Madhya Pradesh"
    ],
    "season": "Kharif",
    "seasonGlobal": "Himalayan & sub-tropical high-iron millet",
    "sowingMonths": [
      6,
      7
    ],
    "harvestMonths": [
      9,
      10
    ],
    "climate": "Warm, humid hill climate or plains; wide adaptability from hill terraces to plains.",
    "regionNote": "Sown with monsoon onset in Uttarakhand (Jun); sown Aug-Sep in Tamil Nadu."
  },
  {
    "id": "rye_grain",
    "name": "Rye (Cereal Rye)",
    "scientific": "Secale cereale",
    "category": "cereal",
    "categoryName": "Cereals & Millets (Poaceae)",
    "hindiName": "राई (अनाज)",
    "aliases": [
      "rye",
      "cereal rye",
      "secale",
      "rye grain"
    ],
    "targetMoisture": 50,
    "targetPh": 6.0,
    "targetN": 90,
    "targetP": 40,
    "targetK": 100,
    "tempRange": "10 - 20 °C",
    "waterFreq": "Low to moderate; winter rainfall",
    "waterLevel": "Low",
    "daysToHarvest": "120 - 145 days",
    "notes": "Most cold-hardy winter cereal. Can germinate at near-freezing temperatures (2 °C) and survive down to -30 °C under snow cover.",
    "soil": "Poor, acidic, sandy, or marginal soils where wheat cannot grow; pH 5.0 - 7.0",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "5 - 18 °C (4 - 8 days)",
    "irrigationTip": "Requires 2-3 irrigations; tolerant of dry winter soils.",
    "feeding": "60:30:30 kg/ha NPK.",
    "pests": "Ergot (Claviceps purpurea), rust.",
    "companions": "Winter Vetch, Clover.",
    "criticalStages": "Tillering, heading, and flowering.",
    "countries": [
      "Poland",
      "Germany",
      "Russia",
      "Belarus",
      "Ukraine",
      "Canada",
      "United States"
    ],
    "regions": [
      "Himachal Pradesh",
      "Jammu & Kashmir",
      "Ladakh",
      "Uttarakhand"
    ],
    "season": "Rabi",
    "seasonGlobal": "Extreme cold-tolerant boreal winter cereal",
    "sowingMonths": [
      9,
      10,
      11
    ],
    "harvestMonths": [
      4,
      5,
      6
    ],
    "climate": "Cold temperate climate; survives freezing winters; needs cool growing temperatures.",
    "regionNote": "Sown early autumn (Sep-Oct) in cold temperate climates; autumn sown in high Indian Himalayas."
  },
  {
    "id": "chickpea_chana",
    "name": "Chickpea / Bengal Gram (Chana)",
    "scientific": "Cicer arietinum",
    "category": "pulse",
    "categoryName": "Pulses & Legumes (Fabaceae)",
    "hindiName": "चना",
    "aliases": [
      "chana",
      "chole",
      "gram",
      "bengal gram",
      "chickpea",
      "cicer",
      "kadale"
    ],
    "targetMoisture": 48,
    "targetPh": 7.0,
    "targetN": 65,
    "targetP": 60,
    "targetK": 100,
    "tempRange": "15 - 26 °C",
    "waterFreq": "1-2 light irrigations; avoids excess moisture",
    "waterLevel": "Low",
    "daysToHarvest": "95 - 120 days",
    "notes": "King of pulses. Atmospheric nitrogen fixer via Mesorhizobium symbiosis. Root exudates contain malic and oxalic acids which solubilize bound soil phosphorus.",
    "soil": "Deep, well-drained loam or clay-loam; sensitive to salinity and waterlogging",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "18 - 25 °C (4 - 7 days)",
    "irrigationTip": "Critical stages: Pre-flowering branching (40-45 DAS) and pod development (70-75 DAS). Never irrigate during peak flowering (causes flower drop).",
    "feeding": "20:50:20 kg/ha NPK + Rhizobium seed inoculation. High phosphorus is critical for root nodule formation.",
    "pests": "Gram pod borer (Helicoverpa armigera), Fusarium wilt, collar rot. Install pheromone traps (5/ha).",
    "companions": "Wheat (intercrop 4:1 or 6:2), Mustard, Barley, Coriander.",
    "criticalStages": "Branching, pre-flowering, pod development, and pod filling.",
    "countries": [
      "India",
      "Australia",
      "Myanmar",
      "Ethiopia",
      "Turkey",
      "Russia",
      "Pakistan",
      "Canada"
    ],
    "regions": [
      "Madhya Pradesh",
      "Rajasthan",
      "Maharashtra",
      "Uttar Pradesh",
      "Karnataka",
      "Andhra Pradesh"
    ],
    "season": "Rabi",
    "seasonGlobal": "Cool season protein pulse / nitrogen-fixing legume",
    "sowingMonths": [
      10,
      11
    ],
    "harvestMonths": [
      2,
      3,
      4
    ],
    "climate": "Cool, dry weather; bright sunshine; 15 to 25 °C; frost during flowering is disastrous.",
    "regionNote": "Sown mid Oct to mid Nov across central & northern India; sown May-Jun in Australia (southern hemisphere winter)."
  },
  {
    "id": "pigeonpea_arhar",
    "name": "Pigeon Pea / Red Gram (Arhar / Tur)",
    "scientific": "Cajanus cajan",
    "category": "pulse",
    "categoryName": "Pulses & Legumes (Fabaceae)",
    "hindiName": "अरहर / तुवर",
    "aliases": [
      "arhar",
      "tur",
      "tuvar",
      "toor",
      "red gram",
      "pigeon pea",
      "cajanus"
    ],
    "targetMoisture": 52,
    "targetPh": 6.8,
    "targetN": 70,
    "targetP": 60,
    "targetK": 110,
    "tempRange": "22 - 35 °C",
    "waterFreq": "Deep taproot; 1-2 irrigations if dry",
    "waterLevel": "Low",
    "daysToHarvest": "140 - 180 days",
    "notes": "Deep-rooted semi-perennial pulse. Powerful soil subsoil-breaker and atmospheric nitrogen fixer (adds ~40 kg N/ha to subsequent crop).",
    "soil": "Deep, well-drained loamy to black cotton soils; strictly intolerant of waterlogging",
    "sun": "Full Sun (6-8+ hours/day)",
    "germination": "22 - 30 °C (5 - 8 days)",
    "irrigationTip": "Critical stages: Flower bud initiation (70-80 DAS) and pod development (100-110 DAS). Prevent stagnant water during early seedling stage.",
    "feeding": "20:50:20 kg/ha NPK basal + 20 kg/ha Sulphur. Inoculate with Rhizobium culture.",
    "pests": "Pod borer (Helicoverpa), pod fly (Melanagromyza obtusa), sterility mosaic disease (SMD).",
    "companions": "Sorghum, Pearl millet, Maize, Soybean (excellent intercropping partner).",
    "criticalStages": "Branching, flower initiation, pod formation, and grain filling.",
    "countries": [
      "India",
      "Myanmar",
      "Malawi",
      "Tanzania",
      "Kenya",
      "Uganda",
      "Haiti"
    ],
    "regions": [
      "Maharashtra",
      "Madhya Pradesh",
      "Karnataka",
      "Uttar Pradesh",
      "Gujarat",
      "Telangana"
    ],
    "season": "Kharif",
    "seasonGlobal": "Warm tropical deep-rooted leguminous protein pulse",
    "sowingMonths": [
      6,
      7
    ],
    "harvestMonths": [
      11,
      12,
      1
    ],
    "climate": "Warm, sunny tropical weather; 22 to 35 °C; frost kills plants.",
    "regionNote": "Main crop sown with June monsoon; short-duration varieties (120 days) allow wheat rotation in northern India."
  },
  {
    "id": "lentil_masoor",
    "name": "Lentil / Masoor (Lens culinaris)",
    "scientific": "Lens culinaris",
    "category": "pulse",
    "categoryName": "Pulses & Legumes (Fabaceae)",
    "hindiName": "मसूर",
    "aliases": [
      "masoor",
      "masur",
      "lentil",
      "lens",
      "red lentil"
    ],
    "targetMoisture": 48,
    "targetPh": 6.8,
    "targetN": 60,
    "targetP": 50,
    "targetK": 90,
    "tempRange": "12 - 25 °C",
    "waterFreq": "1-2 light irrigations; very low water need",
    "waterLevel": "Low",
    "daysToHarvest": "110 - 130 days",
    "notes": "Ancient cool-season pulse prized for high protein, iron, and prebiotic carbohydrates. Highly suitable for rainfed and residual moisture cropping (paira/utera cropping).",
    "soil": "Light loam, alluvial, or clay-loam with neutral pH; tolerates slight acidity",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "15 - 22 °C (5 - 8 days)",
    "irrigationTip": "Critical stages: Flower initiation (40-45 DAS) and pod filling (65-70 DAS). Excess moisture promotes collar rot.",
    "feeding": "20:40:20 kg/ha NPK. Inoculate with Rhizobium leguminosarum.",
    "pests": "Rust (Uromyces viciae-fabae), wilt (Fusarium), aphids.",
    "companions": "Barley, Mustard, Linseed.",
    "criticalStages": "Flowering initiation and early pod filling.",
    "countries": [
      "Canada",
      "India",
      "Australia",
      "Turkey",
      "United States",
      "Nepal",
      "Bangladesh"
    ],
    "regions": [
      "Madhya Pradesh",
      "Uttar Pradesh",
      "West Bengal",
      "Bihar",
      "Rajasthan"
    ],
    "season": "Rabi",
    "seasonGlobal": "Cool season high-protein delicate lens pulse",
    "sowingMonths": [
      10,
      11
    ],
    "harvestMonths": [
      2,
      3,
      4
    ],
    "climate": "Cool, dry winter weather; 15 to 25 °C; requires dry sunny harvest weather.",
    "regionNote": "Sown mid Oct to Nov in India; spring sown (Apr-May) in Canada and northern US."
  },
  {
    "id": "greengram_moong",
    "name": "Green Gram / Moong Bean (Mung)",
    "scientific": "Vigna radiata",
    "category": "pulse",
    "categoryName": "Pulses & Legumes (Fabaceae)",
    "hindiName": "मूंग",
    "aliases": [
      "moong",
      "mung",
      "green gram",
      "pesalu",
      "payaru",
      "vigna"
    ],
    "targetMoisture": 52,
    "targetPh": 6.8,
    "targetN": 60,
    "targetP": 50,
    "targetK": 85,
    "tempRange": "25 - 35 °C",
    "waterFreq": "2-3 irrigations for summer crop; rainfed in Kharif",
    "waterLevel": "Low",
    "daysToHarvest": "60 - 75 days",
    "notes": "Rapid-maturing legume (60-70 days). Premier catch crop for Summer/Zaid between wheat and rice crops, restoring soil fertility.",
    "soil": "Well-drained sandy loam to clay loam; pH 6.2 - 7.5; waterlogging sensitive",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "22 - 32 °C (3 - 5 days)",
    "irrigationTip": "Critical stages: Pre-flowering (30 DAS) and pod filling (45 DAS). Stop irrigation 10 days before harvest.",
    "feeding": "20:40:20 kg/ha NPK + Rhizobium seed inoculation.",
    "pests": "Yellow mosaic virus (MYMV - spread by whitefly), thrips, pod borer.",
    "companions": "Maize, Pearl millet, Sorghum, Cotton (intercropping).",
    "criticalStages": "Flower bud initiation, peak flowering, and pod development.",
    "countries": [
      "India",
      "Myanmar",
      "China",
      "Indonesia",
      "Thailand",
      "Australia",
      "Kenya"
    ],
    "regions": [
      "Rajasthan",
      "Madhya Pradesh",
      "Maharashtra",
      "Gujarat",
      "Karnataka",
      "Punjab"
    ],
    "season": "Zaid",
    "seasonGlobal": "Fast-growing warm-season protein catch legume",
    "sowingMonths": [
      3,
      4,
      6,
      7
    ],
    "harvestMonths": [
      5,
      6,
      8,
      9
    ],
    "climate": "Warm, sunny, humid to semi-arid tropical climate; 25 to 35 °C.",
    "regionNote": "Grown in both Kharif (sow Jun-Jul) and Summer/Zaid (sow Mar-Apr across Indo-Gangetic plains)."
  },
  {
    "id": "blackgram_urad",
    "name": "Black Gram / Urad Dal (Mash)",
    "scientific": "Vigna mungo",
    "category": "pulse",
    "categoryName": "Pulses & Legumes (Fabaceae)",
    "hindiName": "उड़द",
    "aliases": [
      "urad",
      "mash",
      "black gram",
      "minumulu",
      "ulundu",
      "vigna mungo"
    ],
    "targetMoisture": 52,
    "targetPh": 6.8,
    "targetN": 60,
    "targetP": 50,
    "targetK": 90,
    "tempRange": "25 - 35 °C",
    "waterFreq": "2-3 irrigations if dry; otherwise rainfed",
    "waterLevel": "Low",
    "daysToHarvest": "70 - 85 days",
    "notes": "Essential pulse for fermentation (Idli/Dosa batter) due to unique mucilaginous protein characteristics. Adds high organic matter to soil.",
    "soil": "Heavier soils than green gram; black cotton soils, loams; good drainage",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "22 - 32 °C (3 - 5 days)",
    "irrigationTip": "Critical stages: Flower initiation and pod filling. Keep field free of standing water.",
    "feeding": "20:40:20 kg/ha NPK + Rhizobium seed treatment.",
    "pests": "Yellow mosaic virus (transmitted by whitefly Bemisia tabaci), pod borer, powdery mildew.",
    "companions": "Pigeon pea, Maize, Cotton.",
    "criticalStages": "Flowering, pod development, and grain hardening.",
    "countries": [
      "India",
      "Myanmar",
      "Pakistan",
      "Thailand",
      "Bangladesh"
    ],
    "regions": [
      "Madhya Pradesh",
      "Uttar Pradesh",
      "Andhra Pradesh",
      "Tamil Nadu",
      "Maharashtra"
    ],
    "season": "Kharif",
    "seasonGlobal": "Warm-season high-protein black legume",
    "sowingMonths": [
      6,
      7
    ],
    "harvestMonths": [
      9,
      10
    ],
    "climate": "Hot, humid tropical climate; 25 to 35 °C; needs dry weather during pod maturity.",
    "regionNote": "Sown Jun-Jul in northern India; sown Oct-Nov (rice fallows) in coastal Andhra Pradesh and Tamil Nadu."
  },
  {
    "id": "fieldpea_matar",
    "name": "Field Pea / Dry Pea (Desi Matar)",
    "scientific": "Pisum sativum var. arvense",
    "category": "pulse",
    "categoryName": "Pulses & Legumes (Fabaceae)",
    "hindiName": "देशी मटर",
    "aliases": [
      "matar",
      "field pea",
      "dry pea",
      "vatana",
      "pisum",
      "chickling"
    ],
    "targetMoisture": 52,
    "targetPh": 6.8,
    "targetN": 60,
    "targetP": 50,
    "targetK": 90,
    "tempRange": "12 - 22 °C",
    "waterFreq": "1-2 light irrigations",
    "waterLevel": "Low",
    "daysToHarvest": "100 - 120 days",
    "notes": "Grown for dry seed/split pulse (dhal/besan). Distinct from table garden pea. High nitrogen fixing capability in cool season.",
    "soil": "Fertile, light loam or silt loam with good subsoil drainage; sensitive to alkaline soil",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "12 - 20 °C (5 - 8 days)",
    "irrigationTip": "Critical stages: Pre-flowering (35-40 DAS) and pod filling (60-65 DAS). Never irrigate during full bloom.",
    "feeding": "20:50:20 kg/ha NPK.",
    "pests": "Powdery mildew (Erysiphe pisi), pea leaf miner, pod borer.",
    "companions": "Wheat, Barley, Mustard.",
    "criticalStages": "Tendril development, flowering, and pod swell.",
    "countries": [
      "Canada",
      "Russia",
      "China",
      "India",
      "Australia",
      "United States",
      "France"
    ],
    "regions": [
      "Uttar Pradesh",
      "Madhya Pradesh",
      "Bihar",
      "Punjab",
      "Haryana"
    ],
    "season": "Rabi",
    "seasonGlobal": "Cool temperate dry grain legume",
    "sowingMonths": [
      10,
      11
    ],
    "harvestMonths": [
      2,
      3
    ],
    "climate": "Cool, dry winter weather; 12 to 22 °C; sensitive to frost and early summer heat.",
    "regionNote": "Sown mid Oct to Nov in India; spring sown (Apr-May) in Canada and northern Europe."
  },
  {
    "id": "kidneybean_rajma",
    "name": "Kidney Bean / Rajma",
    "scientific": "Phaseolus vulgaris",
    "category": "pulse",
    "categoryName": "Pulses & Legumes (Fabaceae)",
    "hindiName": "राजमा",
    "aliases": [
      "rajma",
      "kidney bean",
      "phaseolus",
      "french bean grain",
      "haricot"
    ],
    "targetMoisture": 58,
    "targetPh": 6.5,
    "targetN": 100,
    "targetP": 60,
    "targetK": 110,
    "tempRange": "15 - 25 °C",
    "waterFreq": "3-4 regular irrigations; shallow root system",
    "waterLevel": "Moderate",
    "daysToHarvest": "100 - 125 days",
    "notes": "Does NOT nodulate with native Indian Rhizobium species, so requires substantial basal nitrogen fertilizer compared to other pulses.",
    "soil": "Deep, fertile, well-drained loam; highly sensitive to saline and waterlogged soil",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "18 - 25 °C (5 - 8 days)",
    "irrigationTip": "Critical stages: Vegetative branching (25 DAS), flowering (50 DAS), and pod development (75 DAS). Moisture stress severely reduces seed size.",
    "feeding": "100:60:40 kg/ha NPK (requires higher N than other pulses as nodulation is poor).",
    "pests": "Anthracnose, angular leaf spot, bean aphid, root rot.",
    "companions": "Corn, Potato, Carrots.",
    "criticalStages": "Flowering, pod initiation, and seed fill.",
    "countries": [
      "India",
      "Myanmar",
      "Brazil",
      "United States",
      "Mexico",
      "China",
      "Tanzania"
    ],
    "regions": [
      "Jammu & Kashmir",
      "Himachal Pradesh",
      "Uttarakhand",
      "Maharashtra",
      "Bihar",
      "Uttar Pradesh"
    ],
    "season": "Rabi",
    "seasonGlobal": "Cool-season high-yield culinary bean",
    "sowingMonths": [
      10,
      11
    ],
    "harvestMonths": [
      2,
      3,
      4
    ],
    "climate": "Mild, cool weather without extreme frost or scorching heat; 15 to 25 °C.",
    "regionNote": "Grown as Rabi crop in northern plains (Oct-Nov); grown Kharif/Summer (May-Jun) in Himalayan valleys."
  },
  {
    "id": "horsegram_kulthi",
    "name": "Horse Gram / Kulthi",
    "scientific": "Macrotyloma uniflorum",
    "category": "pulse",
    "categoryName": "Pulses & Legumes (Fabaceae)",
    "hindiName": "कुलथी",
    "aliases": [
      "kulthi",
      "horse gram",
      "kollu",
      "huruli",
      "ulavalu",
      "macrotyloma"
    ],
    "targetMoisture": 42,
    "targetPh": 6.5,
    "targetN": 50,
    "targetP": 40,
    "targetK": 70,
    "tempRange": "20 - 34 °C",
    "waterFreq": "Extremely drought-tolerant; strictly rainfed",
    "waterLevel": "Low",
    "daysToHarvest": "110 - 130 days",
    "notes": "Ultimate famine crop. Renowned in Ayurveda for dissolving kidney stones and managing metabolic health.",
    "soil": "Poor, shallow, gravelly, marginal red and laterite soils; tolerates poor fertility",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "20 - 30 °C (3 - 6 days)",
    "irrigationTip": "Almost exclusively grown rainfed; tolerates severe mid-season drought.",
    "feeding": "20:40:20 kg/ha NPK.",
    "pests": "Powdery mildew, yellow mosaic, pod borer.",
    "companions": "Ragi (Finger millet), Sorghum, Pearl millet.",
    "criticalStages": "Flowering and pod filling.",
    "countries": [
      "India",
      "Nepal",
      "Sri Lanka",
      "Myanmar",
      "Kenya"
    ],
    "regions": [
      "Karnataka",
      "Tamil Nadu",
      "Andhra Pradesh",
      "Odisha",
      "Chhattisgarh",
      "Uttarakhand"
    ],
    "season": "Kharif",
    "seasonGlobal": "Drought-hardy famine pulse & kidney restorative",
    "sowingMonths": [
      7,
      8,
      9
    ],
    "harvestMonths": [
      11,
      12,
      1
    ],
    "climate": "Warm, semi-arid tropical dryland climate; 20 to 34 °C.",
    "regionNote": "Sown late Kharif (Aug-Sep) in peninsular India; sown Jun-Jul in Uttarakhand hills."
  },
  {
    "id": "cowpea_lobia",
    "name": "Cowpea / Lobia (Black-eyed Pea)",
    "scientific": "Vigna unguiculata",
    "category": "pulse",
    "categoryName": "Pulses & Legumes (Fabaceae)",
    "hindiName": "लोबिया / चौलाई",
    "aliases": [
      "lobia",
      "chawli",
      "karamani",
      "alasandalu",
      "cowpea",
      "black-eyed pea"
    ],
    "targetMoisture": 52,
    "targetPh": 6.5,
    "targetN": 60,
    "targetP": 50,
    "targetK": 80,
    "tempRange": "22 - 35 °C",
    "waterFreq": "2-3 irrigations; high heat tolerance",
    "waterLevel": "Low",
    "daysToHarvest": "70 - 90 days",
    "notes": "Dual-purpose grain, vegetable pod, and soil-enriching cover crop. Excellent nodulator in tropical soils.",
    "soil": "Wide range: sandy loam to heavy clay; pH 5.5 - 7.5; waterlogging sensitive",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "20 - 32 °C (3 - 5 days)",
    "irrigationTip": "Critical stages: Flowering and pod setting. Stop irrigation before pod drying.",
    "feeding": "20:40:20 kg/ha NPK.",
    "pests": "Aphids (Aphis craccivora), pod borer, root knot nematode.",
    "companions": "Maize, Sorghum, Pearl millet (classic intercrop).",
    "criticalStages": "Flowering, pod development, and seed hardening.",
    "countries": [
      "Nigeria",
      "Niger",
      "Burkina Faso",
      "India",
      "Myanmar",
      "Brazil",
      "United States"
    ],
    "regions": [
      "Rajasthan",
      "Gujarat",
      "Uttar Pradesh",
      "Karnataka",
      "Tamil Nadu"
    ],
    "season": "Kharif",
    "seasonGlobal": "Heat-tolerant tropical multipurpose grain & cover legume",
    "sowingMonths": [
      3,
      4,
      6,
      7
    ],
    "harvestMonths": [
      6,
      7,
      9,
      10
    ],
    "climate": "Warm, sunny, semi-arid to humid tropical weather; 22 to 35 °C.",
    "regionNote": "Sown Jun-Jul for Kharif grain; sown Mar-Apr for Summer/Zaid vegetable and fodder."
  },
  {
    "id": "mothbean_matki",
    "name": "Moth Bean / Matki",
    "scientific": "Vigna aconitifolia",
    "category": "pulse",
    "categoryName": "Pulses & Legumes (Fabaceae)",
    "hindiName": "मोठ",
    "aliases": [
      "moth",
      "matki",
      "moth bean",
      "turkish gram",
      "vigna aconitifolia"
    ],
    "targetMoisture": 40,
    "targetPh": 7.5,
    "targetN": 50,
    "targetP": 35,
    "targetK": 70,
    "tempRange": "26 - 40 °C",
    "waterFreq": "Extremely drought-hardy; thrives on 200 mm rainfall",
    "waterLevel": "Low",
    "daysToHarvest": "75 - 90 days",
    "notes": "Most drought-hardy Indian legume. Prostrate creeping habit covers dry soil, preventing wind and water erosion in Thar desert dunes.",
    "soil": "Sandy, sandy loam, desert dune soils; tolerates high temperature and low organic matter",
    "sun": "Full Sun (6-8+ hours/day)",
    "germination": "25 - 35 °C (3 - 5 days)",
    "irrigationTip": "Exclusively rainfed. Highly sensitive to waterlogging and cloudy weather.",
    "feeding": "15:30:15 kg/ha NPK.",
    "pests": "Yellow mosaic virus, whitefly, jassids.",
    "companions": "Pearl millet (Bajra), Cluster bean (Guar), Sesame.",
    "criticalStages": "Branching and pod formation.",
    "countries": [
      "India",
      "Pakistan",
      "United States",
      "Australia"
    ],
    "regions": [
      "Rajasthan",
      "Gujarat",
      "Haryana",
      "Maharashtra",
      "Punjab"
    ],
    "season": "Kharif",
    "seasonGlobal": "Arid desert soil-binding protein pulse",
    "sowingMonths": [
      6,
      7
    ],
    "harvestMonths": [
      9,
      10
    ],
    "climate": "Hot, arid desert climate; 25 to 40 °C; thrives in extreme summer heat.",
    "regionNote": "Sown with monsoon onset in western Rajasthan and Gujarat."
  },
  {
    "id": "mustard_sarson",
    "name": "Mustard / Sarson (Indian Mustard)",
    "scientific": "Brassica juncea",
    "category": "oilseed",
    "categoryName": "Oilseeds (Brassicaceae & others)",
    "hindiName": "सरसों / राई",
    "aliases": [
      "sarson",
      "rai",
      "toria",
      "mustard",
      "indian mustard",
      "brassica juncea"
    ],
    "targetMoisture": 52,
    "targetPh": 6.8,
    "targetN": 120,
    "targetP": 50,
    "targetK": 100,
    "tempRange": "12 - 25 °C",
    "waterFreq": "2-3 irrigations; sensitive to waterlogging",
    "waterLevel": "Low",
    "daysToHarvest": "105 - 135 days",
    "notes": "Premier cool-season oilseed. High erucic acid and allyl isothiocyanate give oil its pungency. High sulphur requirement for oil synthesis.",
    "soil": "Well-drained light loam to heavy loam with good depth; pH 6.0 - 7.5",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "15 - 24 °C (3 - 6 days)",
    "irrigationTip": "Critical stages: Pre-flowering (Rosette stage, 30-35 DAS) and siliqua (pod) development (60-65 DAS). Avoid waterlogging.",
    "feeding": "80:40:40 kg/ha NPK + 30 kg/ha elemental Sulphur or Gypsum (vital for oil content).",
    "pests": "Mustard aphid (Lipaphis erysimi - serious pest), white rust (Albugo candida), Alternaria blight.",
    "companions": "Wheat (intercropped 9:1), Gram (Chickpea 4:1), Barley.",
    "criticalStages": "Flowering, siliqua formation, and seed filling.",
    "countries": [
      "India",
      "Canada",
      "China",
      "Australia",
      "France",
      "Germany",
      "Poland",
      "United States"
    ],
    "regions": [
      "Rajasthan",
      "Madhya Pradesh",
      "Haryana",
      "Uttar Pradesh",
      "West Bengal",
      "Gujarat"
    ],
    "season": "Rabi",
    "seasonGlobal": "Cool season high-sulphur pungent oilseed",
    "sowingMonths": [
      10,
      11
    ],
    "harvestMonths": [
      2,
      3,
      4
    ],
    "climate": "Cool, dry winter climate; 10 to 25 °C; clear sunny skies during seed development.",
    "regionNote": "Sown Oct in north-west India; Canadian canola/mustard sown May-Jun in northern hemisphere spring."
  },
  {
    "id": "groundnut_peanut",
    "name": "Groundnut / Peanut (Mungphali)",
    "scientific": "Arachis hypogaea",
    "category": "oilseed",
    "categoryName": "Oilseeds (Fabaceae & others)",
    "hindiName": "मूंगफली",
    "aliases": [
      "mungphali",
      "moongphali",
      "groundnut",
      "peanut",
      "kadalai",
      "verusanaga",
      "arachis"
    ],
    "targetMoisture": 56,
    "targetPh": 6.5,
    "targetN": 70,
    "targetP": 60,
    "targetK": 110,
    "tempRange": "22 - 32 °C",
    "waterFreq": "3-5 irrigations; critical during peg penetration",
    "waterLevel": "Moderate",
    "daysToHarvest": "105 - 130 days",
    "notes": "Unique geocarpic legume: flowers above ground, then 'pegs' elongate and penetrate soil where pods develop underground. Gypsum provides essential calcium for pod filling.",
    "soil": "Friable, loose, sandy loam well-draining soil; calcium-rich; pH 6.0 - 7.0",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "22 - 30 °C (4 - 7 days)",
    "irrigationTip": "Critical stages: Flowering (30-35 DAS), pegging (45-50 DAS), and pod development (65-80 DAS). Soil crusting must be avoided so pegs can penetrate.",
    "feeding": "25:50:40 kg/ha NPK + 400 kg/ha Gypsum at pegging stage (essential for pod filling and avoiding 'pops').",
    "pests": "Tikka leaf spot (Cercospora), rust, collar rot, white grub, leaf miner.",
    "companions": "Pigeon pea (6:1), Castor, Sunflower, Pearl millet.",
    "criticalStages": "Flowering, peg penetration, pod initiation, and pod maturity.",
    "countries": [
      "China",
      "India",
      "Nigeria",
      "United States",
      "Sudan",
      "Argentina",
      "Myanmar"
    ],
    "regions": [
      "Gujarat",
      "Rajasthan",
      "Tamil Nadu",
      "Andhra Pradesh",
      "Karnataka",
      "Maharashtra"
    ],
    "season": "Kharif",
    "seasonGlobal": "Warm-season geocarpic underground oil-pulse",
    "sowingMonths": [
      6,
      7
    ],
    "harvestMonths": [
      10,
      11
    ],
    "climate": "Warm, sunny climate; 22 to 32 °C; requires loose moist soil during pegging.",
    "regionNote": "Main crop Kharif (Jun-Jul in Gujarat); summer groundnut grown Jan-Feb in Gujarat, Odisha, and Tamil Nadu."
  },
  {
    "id": "soybean_field",
    "name": "Soybean (Golden Bean)",
    "scientific": "Glycine max",
    "category": "oilseed",
    "categoryName": "Oilseeds (Fabaceae & others)",
    "hindiName": "सोयाबीन",
    "aliases": [
      "soybean",
      "soya",
      "soy",
      "glycine max",
      "golden bean"
    ],
    "targetMoisture": 60,
    "targetPh": 6.6,
    "targetN": 80,
    "targetP": 65,
    "targetK": 120,
    "tempRange": "22 - 32 °C",
    "waterFreq": "3-4 irrigations; moisture stress at pod fill cuts yield",
    "waterLevel": "Moderate",
    "daysToHarvest": "90 - 110 days",
    "notes": "Miracle crop: contains 40% protein and 20% oil. Dominant kharif crop of Central India (Malwa plateau). Bradyrhizobium japonicum nodulation.",
    "soil": "Deep, well-drained fertile clay loam or black cotton soil; pH 6.5 - 7.5",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "20 - 30 °C (4 - 6 days)",
    "irrigationTip": "Critical stages: Pod initiation (45-50 DAS) and seed development (65-75 DAS). Water stress during pod fill leads to shriveled beans.",
    "feeding": "30:60:40 kg/ha NPK + 20 kg/ha Sulphur + Bradyrhizobium seed treatment.",
    "pests": "Girdle beetle (Obereopsis brevis), stem fly, spodoptera litura, yellow mosaic.",
    "companions": "Pigeon pea (intercropped 4:2), Maize, Sorghum.",
    "criticalStages": "Flowering, pod setting, and bean enlargement.",
    "countries": [
      "Brazil",
      "United States",
      "Argentina",
      "China",
      "India",
      "Paraguay",
      "Canada"
    ],
    "regions": [
      "Madhya Pradesh",
      "Maharashtra",
      "Rajasthan",
      "Karnataka",
      "Telangana"
    ],
    "season": "Kharif",
    "seasonGlobal": "Warm-season global high-protein oil legume",
    "sowingMonths": [
      6,
      7
    ],
    "harvestMonths": [
      9,
      10
    ],
    "climate": "Warm, humid summer climate; 22 to 32 °C; sensitive to prolonged drought during flowering.",
    "regionNote": "Sown mid Jun to early Jul with monsoon in India; sown Oct-Nov in Brazil and Argentina (southern hemisphere)."
  },
  {
    "id": "sunflower_field",
    "name": "Sunflower (Commercial Oilseed)",
    "scientific": "Helianthus annuus",
    "category": "oilseed",
    "categoryName": "Oilseeds (Asteraceae & others)",
    "hindiName": "सूरजमुखी",
    "aliases": [
      "surajmukhi",
      "sunflower",
      "helianthus",
      "suraj mukhi"
    ],
    "targetMoisture": 55,
    "targetPh": 6.8,
    "targetN": 100,
    "targetP": 60,
    "targetK": 120,
    "tempRange": "18 - 30 °C",
    "waterFreq": "4-5 irrigations; critical at bud and ray floret stage",
    "waterLevel": "Moderate",
    "daysToHarvest": "85 - 105 days",
    "notes": "Photo-insensitive day-neutral crop: can be grown in Kharif, Rabi, or Zaid. Rich in healthy polyunsaturated fatty acids (linoleic acid).",
    "soil": "Deep, fertile loam or black soil with good water-holding capacity; pH 6.5 - 8.0",
    "sun": "Full Sun (6-8+ hours/day)",
    "germination": "18 - 28 °C (4 - 7 days)",
    "irrigationTip": "Critical stages: Buttoning/bud stage (30-35 DAS), flowering (50-55 DAS), and seed development (70-75 DAS). Moisture stress causes seed blankness.",
    "feeding": "60:60:40 kg/ha NPK + 20 kg/ha Sulphur + Boron spray (0.2% Borax at ray floret stage to improve seed set).",
    "pests": "Helicoverpa head borer, stem rot, Alternaria blight, necrotic disease.",
    "companions": "Groundnut, Pigeon pea, Soybean.",
    "criticalStages": "Star bud stage, flowering, and seed fill.",
    "countries": [
      "Ukraine",
      "Russia",
      "European Union",
      "Argentina",
      "Turkey",
      "China",
      "India"
    ],
    "regions": [
      "Karnataka",
      "Andhra Pradesh",
      "Maharashtra",
      "Punjab",
      "Haryana"
    ],
    "season": "Rabi",
    "seasonGlobal": "Day-neutral high-polyunsaturated oilseed",
    "sowingMonths": [
      10,
      11,
      1,
      2
    ],
    "harvestMonths": [
      2,
      3,
      4,
      5
    ],
    "climate": "Warm, sunny, low-humidity conditions; 18 to 30 °C.",
    "regionNote": "Grown in Rabi/Spring in Punjab/Haryana; grown Kharif/Rabi in Karnataka and Maharashtra."
  },
  {
    "id": "sesame_til",
    "name": "Sesame / Til (Gingelly)",
    "scientific": "Sesamum indicum",
    "category": "oilseed",
    "categoryName": "Oilseeds (Pedaliaceae & others)",
    "hindiName": "तिल",
    "aliases": [
      "til",
      "sesame",
      "gingelly",
      "ellu",
      "nuvvulu",
      "sesamum"
    ],
    "targetMoisture": 45,
    "targetPh": 6.8,
    "targetN": 60,
    "targetP": 40,
    "targetK": 60,
    "tempRange": "25 - 35 °C",
    "waterFreq": "Low water requirement; 1-2 irrigations",
    "waterLevel": "Low",
    "daysToHarvest": "75 - 90 days",
    "notes": "Queen of oilseeds. Oil contains sesamol and sesamolin, natural antioxidants giving exceptional oxidative stability and shelf life.",
    "soil": "Well-drained light loam or sandy loam; highly sensitive to waterlogging and saline soils",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "22 - 32 °C (3 - 5 days)",
    "irrigationTip": "Critical stages: Pre-flowering (30 DAS) and pod setting (45-50 DAS). Extreme sensitivity to waterlogging: standing water kills plants in 12 hours.",
    "feeding": "40:20:20 kg/ha NPK + 20 kg/ha Sulphur.",
    "pests": "Phyllody (transmitted by leafhopper - floral parts turn green and leafy), shoot and leaf roller, blight.",
    "companions": "Pearl millet, Sorghum, Cotton, Pigeon pea.",
    "criticalStages": "Flowering, capsule formation, and seed development.",
    "countries": [
      "Sudan",
      "Myanmar",
      "India",
      "Nigeria",
      "Tanzania",
      "China",
      "Ethiopia"
    ],
    "regions": [
      "Gujarat",
      "West Bengal",
      "Rajasthan",
      "Tamil Nadu",
      "Madhya Pradesh",
      "Uttar Pradesh"
    ],
    "season": "Kharif",
    "seasonGlobal": "Warm tropical ancient antioxidant oilseed",
    "sowingMonths": [
      6,
      7,
      2,
      3
    ],
    "harvestMonths": [
      9,
      10,
      5,
      6
    ],
    "climate": "Hot, sunny, dry to sub-humid tropical weather; 25 to 35 °C.",
    "regionNote": "Kharif crop sown Jun-Jul; Summer crop sown Feb-Mar in West Bengal and coastal regions."
  },
  {
    "id": "linseed_alsi",
    "name": "Linseed / Flaxseed (Alsi)",
    "scientific": "Linum usitatissimum",
    "category": "oilseed",
    "categoryName": "Oilseeds (Linaceae & others)",
    "hindiName": "अलसी",
    "aliases": [
      "alsi",
      "flax",
      "flaxseed",
      "linseed",
      "linum",
      "tisi"
    ],
    "targetMoisture": 50,
    "targetPh": 6.5,
    "targetN": 80,
    "targetP": 40,
    "targetK": 80,
    "tempRange": "12 - 24 °C",
    "waterFreq": "2-3 light irrigations; highly drought-tolerant",
    "waterLevel": "Low",
    "daysToHarvest": "115 - 135 days",
    "notes": "Richest plant source of Omega-3 fatty acid (alpha-linolenic acid, ALA > 50%). Dual-use for seed oil and bast fiber (linen).",
    "soil": "Deep, moisture-retentive clay loam or black cotton soil; tolerates residual moisture",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "15 - 22 °C (4 - 7 days)",
    "irrigationTip": "Critical stages: Branching (30-35 DAS) and flowering/capsule formation (55-65 DAS).",
    "feeding": "60:30:30 kg/ha NPK for irrigated; 40:20:20 for rainfed.",
    "pests": "Linseed bud fly (Dasyneura lini - serious pest that damages flower buds), rust, wilt.",
    "companions": "Gram, Mustard, Lentil, Wheat.",
    "criticalStages": "Branching, flowering, and capsule filling.",
    "countries": [
      "Kazakhstan",
      "Russia",
      "Canada",
      "China",
      "India",
      "United States",
      "France"
    ],
    "regions": [
      "Madhya Pradesh",
      "Uttar Pradesh",
      "Chhattisgarh",
      "Maharashtra",
      "Bihar"
    ],
    "season": "Rabi",
    "seasonGlobal": "Cool temperate high-Omega-3 functional oilseed",
    "sowingMonths": [
      10,
      11
    ],
    "harvestMonths": [
      2,
      3,
      4
    ],
    "climate": "Cool, dry winter weather; 12 to 24 °C; sunny skies during capsule ripening.",
    "regionNote": "Sown mid Oct to mid Nov across central/northern India; spring sown (Apr-May) in Canada and Kazakhstan."
  },
  {
    "id": "safflower_kusum",
    "name": "Safflower / Kardi (Kusum)",
    "scientific": "Carthamus tinctorius",
    "category": "oilseed",
    "categoryName": "Oilseeds (Asteraceae & others)",
    "hindiName": "कुसुम",
    "aliases": [
      "kusum",
      "kardi",
      "safflower",
      "carthamus"
    ],
    "targetMoisture": 45,
    "targetPh": 7.2,
    "targetN": 70,
    "targetP": 40,
    "targetK": 80,
    "tempRange": "15 - 28 °C",
    "waterFreq": "Very deep taproot (2-3 meters); highly drought tolerant",
    "waterLevel": "Low",
    "daysToHarvest": "125 - 145 days",
    "notes": "Deep taproot extracts subsoil moisture from 2-3 meters depth. High linoleic acid content (78%) makes it premier heart-healthy edible oil.",
    "soil": "Deep moisture-retentive black cotton soils with good drainage; tolerates salinity",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "15 - 24 °C (5 - 8 days)",
    "irrigationTip": "Critical stages: Rosette elongation (45-50 DAS) and flowering (75-80 DAS). Intolerant of standing water or soggy root zones.",
    "feeding": "50:40:20 kg/ha NPK.",
    "pests": "Safflower aphid (Uroleucon carthami), wilt, Alternaria blight.",
    "companions": "Gram (Chickpea), Wheat, Coriander.",
    "criticalStages": "Rosette elongation, branching, and capitulum (head) fill.",
    "countries": [
      "Russia",
      "Kazakhstan",
      "India",
      "United States",
      "Mexico",
      "Argentina",
      "Turkey"
    ],
    "regions": [
      "Maharashtra",
      "Karnataka",
      "Andhra Pradesh",
      "Madhya Pradesh"
    ],
    "season": "Rabi",
    "seasonGlobal": "Deep-rooted semi-arid high-linoleic oilseed",
    "sowingMonths": [
      9,
      10,
      11
    ],
    "harvestMonths": [
      2,
      3,
      4
    ],
    "climate": "Cool, dry climate with low atmospheric humidity; 15 to 28 °C; sensitive to frost and rain during flowering.",
    "regionNote": "Sown late Sep to Oct in Maharashtra and Karnataka drylands on conserved soil moisture."
  },
  {
    "id": "castor_arandi",
    "name": "Castor / Arandi",
    "scientific": "Ricinus communis",
    "category": "oilseed",
    "categoryName": "Oilseeds (Euphorbiaceae & others)",
    "hindiName": "अरंडी",
    "aliases": [
      "arandi",
      "castor",
      "erand",
      "ricinus",
      "amudamu",
      "amanakku"
    ],
    "targetMoisture": 48,
    "targetPh": 6.8,
    "targetN": 90,
    "targetP": 45,
    "targetK": 80,
    "tempRange": "20 - 35 °C",
    "waterFreq": "Drought-hardy; 3-4 irrigations for hybrid spikes",
    "waterLevel": "Low",
    "daysToHarvest": "140 - 180 days",
    "notes": "Industrial oil prized for ricinoleic acid used in aviation lubricants, cosmetics, and biodiesel. India produces >80% of world castor oil.",
    "soil": "Well-drained sandy loam, red loam, or medium black soils",
    "sun": "Full Sun (6-8+ hours/day)",
    "germination": "22 - 32 °C (6 - 10 days)",
    "irrigationTip": "Critical stages: Emergence of primary, secondary, and tertiary spikes. Avoid excessive watering during peak vegetative growth.",
    "feeding": "80:40:40 kg/ha NPK. Apply nitrogen in splits matching spike emergence.",
    "pests": "Semilooper (Achaea janata), shoot and capsule borer, wilt, gray rot.",
    "companions": "Groundnut, Pigeon pea, Green gram (intercropping).",
    "criticalStages": "Primary spike initiation, flowering, and capsule maturation.",
    "countries": [
      "India",
      "Mozambique",
      "China",
      "Brazil",
      "Myanmar",
      "Ethiopia"
    ],
    "regions": [
      "Gujarat",
      "Rajasthan",
      "Andhra Pradesh",
      "Telangana",
      "Karnataka"
    ],
    "season": "Kharif",
    "seasonGlobal": "Industrial lubrication & polymer oilseed",
    "sowingMonths": [
      7,
      8
    ],
    "harvestMonths": [
      11,
      12,
      1,
      2
    ],
    "climate": "Warm, sunny, semi-arid tropical climate; 20 to 35 °C; clear dry skies during capsule maturation.",
    "regionNote": "Sown Jul-Aug in Gujarat and Rajasthan; multiple spike harvests continue through February."
  },
  {
    "id": "canola_rapeseed",
    "name": "Canola / Gobhi Sarson (Oilseed Rape)",
    "scientific": "Brassica napus",
    "category": "oilseed",
    "categoryName": "Oilseeds (Brassicaceae & others)",
    "hindiName": "कैनोला / गोभी सरसों",
    "aliases": [
      "canola",
      "gobhi sarson",
      "rapeseed",
      "brassica napus",
      "oilseed rape"
    ],
    "targetMoisture": 54,
    "targetPh": 6.5,
    "targetN": 130,
    "targetP": 50,
    "targetK": 100,
    "tempRange": "10 - 22 °C",
    "waterFreq": "3-4 irrigations; moist cool soil",
    "waterLevel": "Moderate",
    "daysToHarvest": "130 - 160 days",
    "notes": "Low erucic acid (<2%) and low glucosinolate edible oil. Higher yield potential and longer duration than Indian mustard (B. juncea).",
    "soil": "Deep, fertile loam or clay loam with high organic matter; pH 6.0 - 7.5",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "10 - 20 °C (4 - 7 days)",
    "irrigationTip": "Critical stages: Rosette elongation, flowering, and early pod fill. Requires more uniform moisture than Indian mustard.",
    "feeding": "100:50:40 kg/ha NPK + 35 kg/ha Sulphur.",
    "pests": "Mustard aphid, white rust, Sclerotinia stem rot.",
    "companions": "Wheat, Chickpea.",
    "criticalStages": "Stem elongation, full flower, and pod development.",
    "countries": [
      "Canada",
      "European Union",
      "China",
      "India",
      "Australia",
      "United States"
    ],
    "regions": [
      "Punjab",
      "Haryana",
      "Himachal Pradesh",
      "Jammu & Kashmir",
      "Uttar Pradesh"
    ],
    "season": "Rabi",
    "seasonGlobal": "Cool-season low-erucic premium edible oilseed",
    "sowingMonths": [
      10,
      11
    ],
    "harvestMonths": [
      3,
      4
    ],
    "climate": "Cool temperate or cool winter climate; 10 to 22 °C during growth.",
    "regionNote": "Sown Oct-Nov in north India; sown May-Jun in Canada and Australia."
  },
  {
    "id": "niger_ramtil",
    "name": "Niger Seed / Ramtil",
    "scientific": "Guizotia abyssinica",
    "category": "oilseed",
    "categoryName": "Oilseeds (Asteraceae & others)",
    "hindiName": "रामतिल",
    "aliases": [
      "ramtil",
      "niger",
      "niger seed",
      "guizotia",
      "valisalu",
      "uchchellu"
    ],
    "targetMoisture": 44,
    "targetPh": 6.2,
    "targetN": 50,
    "targetP": 35,
    "targetK": 60,
    "tempRange": "18 - 30 °C",
    "waterFreq": "Low water; grown on marginal rainfed soils",
    "waterLevel": "Low",
    "daysToHarvest": "90 - 110 days",
    "notes": "Important tribal rainfed oilseed. Excellent soil rejuvenator that leaves field free of weeds due to allelopathic root exudates.",
    "soil": "Poor, marginal, stony hill soils, gravelly red soils; tolerates poor fertility",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "18 - 28 °C (4 - 7 days)",
    "irrigationTip": "Almost entirely rainfed; tolerates periodic moisture stress.",
    "feeding": "30:20:20 kg/ha NPK.",
    "pests": "Semi-looper, Alternaria leaf spot, powdery mildew.",
    "companions": "Finger millet, Pigeon pea, Horse gram.",
    "criticalStages": "Flowering and achene filling.",
    "countries": [
      "India",
      "Ethiopia",
      "Myanmar",
      "Nepal"
    ],
    "regions": [
      "Madhya Pradesh",
      "Chhattisgarh",
      "Odisha",
      "Maharashtra",
      "Karnataka",
      "Jharkhand"
    ],
    "season": "Kharif",
    "seasonGlobal": "Tribal dryland high-linoleic oilseed & birdseed",
    "sowingMonths": [
      6,
      7,
      8
    ],
    "harvestMonths": [
      10,
      11,
      12
    ],
    "climate": "Warm, sunny, sub-humid tropical hill climate; 18 to 30 °C.",
    "regionNote": "Sown Jul-Aug in tribal plateau regions of central and eastern India."
  },
  {
    "id": "sugarcane_commercial",
    "name": "Sugarcane (Ganna)",
    "scientific": "Saccharum officinarum",
    "category": "cash",
    "categoryName": "Cash & Fiber Crops",
    "hindiName": "गन्ना",
    "aliases": [
      "ganna",
      "sugarcane",
      "cane",
      "karumbu",
      "cheruku",
      "saccharum"
    ],
    "targetMoisture": 70,
    "targetPh": 6.8,
    "targetN": 200,
    "targetP": 70,
    "targetK": 220,
    "tempRange": "24 - 36 °C",
    "waterFreq": "Heavy water demand; 1500-2500 mm / season; drip recommended",
    "waterLevel": "High",
    "daysToHarvest": "300 - 365 days",
    "notes": "Giant C4 grass with massive biomass. Requires heavy potassium for sugar translocation and high nitrogen during formative tillering phase.",
    "soil": "Deep, fertile, well-drained loams, clay loams, or heavy black soils; rich in organic matter",
    "sun": "Full Sun (6-8+ hours/day)",
    "germination": "25 - 35 °C (10 - 20 days)",
    "irrigationTip": "Critical stages: Formative tillering phase (60-120 DAP) and grand growth phase (120-240 DAP). Withhold irrigation 15-20 days before harvest to concentrate sucrose.",
    "feeding": "250:80:120 kg/ha NPK. Complete N application within 90-100 days; late N lowers sucrose juice purity.",
    "pests": "Early shoot borer (Chilo infuscatellus), top borer, red rot (Colletotrichum falcatum), pyrilla.",
    "companions": "Short-duration intercrops during early growth: Potato, Mustard, Onion, Garlic, Green gram.",
    "criticalStages": "Sprouting, tillering/formative phase (60-120 days), grand growth elongation, and sucrose accumulation.",
    "countries": [
      "Brazil",
      "India",
      "China",
      "Thailand",
      "Pakistan",
      "United States",
      "Mexico",
      "Australia"
    ],
    "regions": [
      "Uttar Pradesh",
      "Maharashtra",
      "Karnataka",
      "Tamil Nadu",
      "Gujarat",
      "Bihar",
      "Punjab"
    ],
    "season": "Year-round",
    "seasonGlobal": "Tropical long-duration high-sucrose perennial biomass crop",
    "sowingMonths": [
      10,
      11,
      2,
      3
    ],
    "harvestMonths": [
      11,
      12,
      1,
      2,
      3,
      4
    ],
    "climate": "Hot, sunny, humid tropical or subtropical climate; 25 to 38 °C; cool dry ripening season.",
    "regionNote": "Autumn planting (Oct-Nov) gives 15-20% higher yield in north India; Spring planting (Feb-Mar); Adsali (Jul-Aug) in Maharashtra takes 16-18 months."
  },
  {
    "id": "cotton_fiber",
    "name": "Cotton / Kapas (White Gold)",
    "scientific": "Gossypium hirsutum",
    "category": "cash",
    "categoryName": "Cash & Fiber Crops",
    "hindiName": "कपास",
    "aliases": [
      "kapas",
      "cotton",
      "ruyi",
      "patti",
      "paruthi",
      "gossypium"
    ],
    "targetMoisture": 58,
    "targetPh": 6.5,
    "targetN": 150,
    "targetP": 60,
    "targetK": 180,
    "tempRange": "22 - 35 °C",
    "waterFreq": "4-6 irrigations; critical during boll formation",
    "waterLevel": "Moderate",
    "daysToHarvest": "150 - 180 days",
    "notes": "King of natural fibers. High potassium is essential for boll retention, fiber strength, and micronaire fineness. Sensitive to waterlogging.",
    "soil": "Deep black cotton soils (Vertisols) or fertile alluvial loams; good drainage essential",
    "sun": "Full Sun (min 6-8 hours daily)",
    "germination": "22 - 32 °C (4 - 7 days)",
    "irrigationTip": "Critical stages: Square formation (40-45 DAS), flowering (65-75 DAS), and boll development (90-110 DAS). Stop irrigation when 10% bolls open.",
    "feeding": "120:60:60 kg/ha NPK for hybrids. Foliar spray 2% Potassium Nitrate (KNO3) during boll swell.",
    "pests": "Pink bollworm (Pectinophora gossypiella), American bollworm, whitefly, jassids, leaf curl virus.",
    "companions": "Pigeon pea (refuge border rows for Bt cotton), Cowpea, Green gram, Marigold.",
    "criticalStages": "Squaring (flower bud initiation), flowering, boll development, and boll bursting.",
    "countries": [
      "India",
      "China",
      "United States",
      "Brazil",
      "Pakistan",
      "Uzbekistan",
      "Turkey",
      "Australia"
    ],
    "regions": [
      "Gujarat",
      "Maharashtra",
      "Telangana",
      "Andhra Pradesh",
      "Rajasthan",
      "Punjab",
      "Haryana",
      "Karnataka"
    ],
    "season": "Kharif",
    "seasonGlobal": "Warm tropical natural textile fiber & cottonseed oil",
    "sowingMonths": [
      4,
      5,
      6
    ],
    "harvestMonths": [
      10,
      11,
      12,
      1
    ],
    "climate": "Warm, sunny, semi-arid tropical climate; 22 to 35 °C; needs minimum 180-200 frost-free days.",
    "regionNote": "Sown Apr-May under canal irrigation in Punjab/Haryana; sown Jun-Jul with monsoon in Gujarat and Maharashtra."
  },
  {
    "id": "potato_field",
    "name": "Potato (Commercial Field Crop)",
    "scientific": "Solanum tuberosum",
    "category": "cash",
    "categoryName": "Cash & Fiber Crops",
    "hindiName": "आलू (व्यावसायिक)",
    "aliases": [
      "aalu",
      "aloo",
      "potato",
      "solanum tuberosum",
      "batata",
      "urulaikizhangu"
    ],
    "targetMoisture": 68,
    "targetPh": 5.8,
    "targetN": 160,
    "targetP": 80,
    "targetK": 200,
    "tempRange": "15 - 22 °C",
    "waterFreq": "6-8 light, frequent irrigations (drip or furrow)",
    "waterLevel": "Moderate",
    "daysToHarvest": "80 - 110 days",
    "notes": "Major commercial cash tuber. Tuberization requires night temperatures of 15-18 °C. Above 25 °C tuber formation drastically declines.",
    "soil": "Loose, friable, fertile sandy loam; rich in humus; well-aerated; pH 5.2 - 6.5",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "15 - 22 °C (10 - 15 days for sprout emergence)",
    "irrigationTip": "Critical stages: Stolon formation (20-25 DAP), tuber initiation (35-45 DAP), and tuber bulking (55-75 DAP). Keep soil evenly moist; avoid ridge waterlogging.",
    "feeding": "150:80:120 kg/ha NPK. Use Sulphate of Potash (SOP) instead of MOP for processing varieties to increase dry matter.",
    "pests": "Late blight (Phytophthora infestans), early blight, potato aphid, cutworm, potato tuber moth (PTM).",
    "companions": "Maize, Radish, Coriander, Mustard.",
    "criticalStages": "Sprout emergence, stolon formation, tuber initiation, and tuber enlargement.",
    "countries": [
      "China",
      "India",
      "Russia",
      "Ukraine",
      "United States",
      "Germany",
      "Poland",
      "Netherlands"
    ],
    "regions": [
      "Uttar Pradesh",
      "West Bengal",
      "Bihar",
      "Gujarat",
      "Madhya Pradesh",
      "Punjab"
    ],
    "season": "Rabi",
    "seasonGlobal": "Cool-season high-yield carbohydrate tuber cash crop",
    "sowingMonths": [
      10,
      11
    ],
    "harvestMonths": [
      1,
      2,
      3
    ],
    "climate": "Cool, sunny winter climate; daytime 18-24 °C and cool night temperatures (15-18 °C) essential for tuberization.",
    "regionNote": "Sown Oct-Nov in the northern Indian plains; sown Mar-Apr in hills of Himachal, Kashmir, and Nilgiris."
  },
  {
    "id": "jute_fiber",
    "name": "Jute / Pat (Golden Fiber)",
    "scientific": "Corchorus olitorius",
    "category": "cash",
    "categoryName": "Cash & Fiber Crops",
    "hindiName": "जूट / पटसन",
    "aliases": [
      "jute",
      "pat",
      "patson",
      "golden fiber",
      "corchorus",
      "nalita"
    ],
    "targetMoisture": 72,
    "targetPh": 6.5,
    "targetN": 80,
    "targetP": 40,
    "targetK": 80,
    "tempRange": "24 - 36 °C",
    "waterFreq": "High water and humidity requirement; rainfed wetland",
    "waterLevel": "High",
    "daysToHarvest": "110 - 130 days",
    "notes": "Biodegradable golden fiber used for burlap, hessian, and eco-textiles. Stems retting in slow clean water separates the bast fiber bundles.",
    "soil": "New alluvial fertile silt loam in river floodplains (Ganges-Brahmaputra delta)",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "24 - 32 °C (3 - 5 days)",
    "irrigationTip": "Critical stages: Seedling emergence and early vegetative growth. Tolerates standing water after plants reach 1.5 m height.",
    "feeding": "60:30:30 kg/ha NPK. Nitrogen split at sowing and 30 DAS.",
    "pests": "Yellow mite (Polyphagotarsonemus latus), semilooper, stem rot, root rot.",
    "companions": "Rice (grown in rotation before paddy), Dhaincha.",
    "criticalStages": "Early seedling, vegetative stem elongation, and pre-budding harvest.",
    "countries": [
      "India",
      "Bangladesh",
      "China",
      "Uzbekistan",
      "Nepal",
      "Myanmar"
    ],
    "regions": [
      "West Bengal",
      "Bihar",
      "Assam",
      "Odisha",
      "Meghalaya"
    ],
    "season": "Kharif",
    "seasonGlobal": "Warm, humid floodplain biodegradable bast fiber",
    "sowingMonths": [
      3,
      4,
      5
    ],
    "harvestMonths": [
      7,
      8,
      9
    ],
    "climate": "Hot, humid tropical climate; 24 to 36 °C; relative humidity 70-90%; abundant pre-monsoon rain.",
    "regionNote": "Sown Mar-May in Bengal/Assam delta; harvested at small pod stage before full flowering for finest fiber quality."
  },
  {
    "id": "turmeric_commercial",
    "name": "Turmeric / Haldi (Commercial Curcumin)",
    "scientific": "Curcuma longa",
    "category": "cash",
    "categoryName": "Cash & Fiber Crops",
    "hindiName": "हल्दी",
    "aliases": [
      "haldi",
      "turmeric",
      "manjal",
      "pasupu",
      "curcuma",
      "haridra"
    ],
    "targetMoisture": 68,
    "targetPh": 6.2,
    "targetN": 150,
    "targetP": 60,
    "targetK": 180,
    "tempRange": "22 - 34 °C",
    "waterFreq": "Regular irrigation; 15-20 irrigations in plains; drip recommended",
    "waterLevel": "High",
    "daysToHarvest": "210 - 270 days",
    "notes": "High-value medicinal rhizome rich in curcumin (2-6%). Heavy feeder requiring rich organic manure and high potassium for rhizome expansion.",
    "soil": "Rich, loose, well-drained sandy loam or clay loam with high organic matter; strictly avoids waterlogging",
    "sun": "Partial Shade to Full Sun (tolerates 30% shade)",
    "germination": "24 - 32 °C (15 - 25 days for sprout emergence from seed rhizomes)",
    "irrigationTip": "Critical stages: Sprouting (15-30 DAP), tillering (60-90 DAP), and rhizome bulking (120-180 DAP). Heavy mulching with green leaves (15 t/ha) preserves moisture.",
    "feeding": "150:60:150 kg/ha NPK + 25 t/ha FYM. Heavy potassium split at 60, 90, and 120 DAP.",
    "pests": "Shoot borer (Conogethes punctiferalis), rhizome scale, leaf blotch, rhizome rot.",
    "companions": "Maize, Chili, French bean, Pigeon pea (intercropping on borders).",
    "criticalStages": "Rhizome sprout, tillering, rhizome multiplication, and rhizome maturation.",
    "countries": [
      "India",
      "Myanmar",
      "Nigeria",
      "Indonesia",
      "China",
      "Bangladesh"
    ],
    "regions": [
      "Telangana",
      "Maharashtra",
      "Tamil Nadu",
      "Andhra Pradesh",
      "Odisha",
      "Kerala",
      "Karnataka"
    ],
    "season": "Kharif",
    "seasonGlobal": "Tropical long-season medicinal curcumin rhizome",
    "sowingMonths": [
      5,
      6,
      7
    ],
    "harvestMonths": [
      1,
      2,
      3
    ],
    "climate": "Warm, humid tropical climate; 20 to 35 °C; 1500 mm rainfall or assured irrigation.",
    "regionNote": "Planted May-Jul with pre-monsoon showers; harvested Jan-Mar when leaves turn yellow and dry."
  },
  {
    "id": "ginger_commercial",
    "name": "Ginger / Adrak (Commercial Spices)",
    "scientific": "Zingiber officinale",
    "category": "cash",
    "categoryName": "Cash & Fiber Crops",
    "hindiName": "अदरक",
    "aliases": [
      "adrak",
      "ginger",
      "inji",
      "allam",
      "zingiber",
      "sonth"
    ],
    "targetMoisture": 70,
    "targetPh": 6.0,
    "targetN": 120,
    "targetP": 50,
    "targetK": 150,
    "tempRange": "20 - 32 °C",
    "waterFreq": "Frequent light irrigations; requires high humidity & mulching",
    "waterLevel": "High",
    "daysToHarvest": "210 - 240 days",
    "notes": "High-value spice and medicinal rhizome. Extremely sensitive to rhizome rot (Pythium) caused by poor soil drainage. Requires heavy mulching.",
    "soil": "Rich, loose, well-aerated sandy loam, red loam, or laterite with 2.5%+ organic carbon",
    "sun": "Partial Shade (thrives under 25-35% shade / intercropped under trees)",
    "germination": "22 - 30 °C (15 - 25 days for sprout emergence)",
    "irrigationTip": "Critical stages: Sprouting (15-30 DAP), tillering, and rhizome development (90-150 DAP). Avoid stagnant water; keep raised beds well drained.",
    "feeding": "100:50:100 kg/ha NPK + 25-30 t/ha farmyard manure. Apply green leaf mulch (12 t/ha at planting, 5 t/ha at 45 and 90 DAP).",
    "pests": "Soft rot / rhizome rot (Pythium aphanidermatum), bacterial wilt, shoot borer.",
    "companions": "Turmeric, Pigeon pea, Coconut / Arecanut plantation undercrop.",
    "criticalStages": "Sprouting, tiller emergence, rhizome swelling, and maturation.",
    "countries": [
      "India",
      "Nigeria",
      "China",
      "Indonesia",
      "Nepal",
      "Thailand"
    ],
    "regions": [
      "Kerala",
      "Assam",
      "Sikkim",
      "Meghalaya",
      "Odisha",
      "Himachal Pradesh",
      "Karnataka"
    ],
    "season": "Kharif",
    "seasonGlobal": "Warm, humid tropical shade-tolerant spice rhizome",
    "sowingMonths": [
      4,
      5,
      6
    ],
    "harvestMonths": [
      12,
      1,
      2
    ],
    "climate": "Warm, humid tropical and sub-tropical hill climate; 20 to 32 °C; high rainfall.",
    "regionNote": "Planted Apr-Jun in southern and north-eastern India; harvested Dec-Feb for dry ginger."
  },
  {
    "id": "tobacco_cash",
    "name": "Tobacco (Commercial Nicotiana)",
    "scientific": "Nicotiana tabacum",
    "category": "cash",
    "categoryName": "Cash & Fiber Crops",
    "hindiName": "तंबाकू",
    "aliases": [
      "tambaku",
      "tobacco",
      "nicotiana",
      "pogaku"
    ],
    "targetMoisture": 58,
    "targetPh": 6.2,
    "targetN": 120,
    "targetP": 50,
    "targetK": 160,
    "tempRange": "20 - 32 °C",
    "waterFreq": "Regulated irrigation; overwatering ruins leaf quality",
    "waterLevel": "Moderate",
    "daysToHarvest": "100 - 130 days",
    "notes": "Industrial cash crop. 'Topping' (removal of flower buds) and 'desuckering' (removal of side shoots) divert plant energy into massive leaf expansion.",
    "soil": "Light sandy loam for Flue-Cured Virginia (FCV) tobacco; heavier soils for Bidi/chewing types",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "20 - 28 °C (5 - 8 days in nursery)",
    "irrigationTip": "Critical stages: Knee-high vegetative elongation and topping stage. Chlorine in irrigation water must be <50 ppm to prevent poor leaf burning.",
    "feeding": "80:50:100 kg/ha NPK. Avoid MOP; use Sulphate of Potash (SOP) because chloride impairs leaf burning.",
    "pests": "Tobacco caterpillar (Spodoptera litura), root-knot nematode, mosaic virus (TMV), broomrape (Orobanche parasite).",
    "companions": "Castor (trap crop on borders).",
    "criticalStages": "Transplanting establishment, grand vegetative leaf phase, and leaf ripening.",
    "countries": [
      "China",
      "India",
      "Brazil",
      "United States",
      "Indonesia",
      "Zimbabwe",
      "Malawi"
    ],
    "regions": [
      "Andhra Pradesh",
      "Gujarat",
      "Karnataka",
      "Uttar Pradesh",
      "Bihar"
    ],
    "season": "Rabi",
    "seasonGlobal": "Industrial specialized leaf cash crop",
    "sowingMonths": [
      9,
      10,
      11
    ],
    "harvestMonths": [
      1,
      2,
      3
    ],
    "climate": "Warm, sub-tropical climate; 20 to 32 °C; requires bright sunshine and absence of frost.",
    "regionNote": "Nursery raised Aug-Sep; transplanted Oct-Nov in Andhra Pradesh black soils."
  },
  {
    "id": "tea_plantation",
    "name": "Tea (Camellia sinensis)",
    "scientific": "Camellia sinensis",
    "category": "cash",
    "categoryName": "Cash & Fiber Crops",
    "hindiName": "चाय",
    "aliases": [
      "chai",
      "tea",
      "camellia",
      "chaya",
      "teeleaf"
    ],
    "targetMoisture": 72,
    "targetPh": 5.0,
    "targetN": 180,
    "targetP": 40,
    "targetK": 140,
    "tempRange": "15 - 28 °C",
    "waterFreq": "High rainfall (1500-2500 mm); supplemental sprinkler in dry spells",
    "waterLevel": "High",
    "daysToHarvest": "Perennial (first harvest 3 years; then plucked every 7-10 days)",
    "notes": "Perennial acidophilic evergreen shrub. Needs strongly acidic soil (pH 4.5 - 5.5). Aluminum accumulator. Plucking standard is 'two leaves and a bud'.",
    "soil": "Deep, well-drained acidic forest loam or laterite; rich in organic matter; pH 4.5 - 5.5",
    "sun": "Dappled sunlight (30-40% shade trees: Albizia lebbeck, Grevillea robusta)",
    "germination": "Vegetative clonal cuttings (VP) in polythene sleeves (90 days)",
    "irrigationTip": "Critical during dry spring season (Feb-Apr) before monsoon; sprinkler irrigation prevents leaf scorch and promotes early flush.",
    "feeding": "150:30:100 kg/ha NPK + Zinc foliar spray (ZnSO4 2%) four times annually.",
    "pests": "Tea mosquito bug (Helopeltis theivora), red spider mite, blister blight (Exobasidium vexans).",
    "companions": "Silver oak, Albizia (shade trees & nitrogen addition), Citronella.",
    "criticalStages": "Spring first flush, summer second flush, monsoon flush, and autumn flush.",
    "countries": [
      "China",
      "India",
      "Kenya",
      "Sri Lanka",
      "Vietnam",
      "Turkey",
      "Indonesia"
    ],
    "regions": [
      "Assam",
      "West Bengal (Darjeeling/Dooars)",
      "Tamil Nadu (Nilgiris)",
      "Kerala (Munnar)",
      "Himachal Pradesh (Kangra)"
    ],
    "season": "Year-round",
    "seasonGlobal": "Perennial high-rainfall acidophilic plantation beverage",
    "sowingMonths": [
      6,
      7,
      8,
      9
    ],
    "harvestMonths": [
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11
    ],
    "climate": "Warm, humid hill climate with well-distributed rainfall (150-300 cm); 15 to 30 °C; high relative humidity.",
    "regionNote": "Planted during monsoon; plucking starts in March (prestigious First Flush) and runs through November in Darjeeling and Assam."
  },
  {
    "id": "coffee_plantation",
    "name": "Coffee (Arabica & Robusta)",
    "scientific": "Coffea arabica / canephora",
    "category": "cash",
    "categoryName": "Cash & Fiber Crops",
    "hindiName": "कॉफ़ी",
    "aliases": [
      "coffee",
      "kaapi",
      "kapi",
      "coffea",
      "arabica",
      "robusta"
    ],
    "targetMoisture": 68,
    "targetPh": 6.0,
    "targetN": 160,
    "targetP": 50,
    "targetK": 180,
    "tempRange": "18 - 28 °C",
    "waterFreq": "Blossom showers essential in Feb-Mar; otherwise monsoon rainfed",
    "waterLevel": "Moderate",
    "daysToHarvest": "Perennial (first commercial harvest in year 4; berries take 7-9 months to ripen)",
    "notes": "Understory shade-grown perennial plantation bush. 'Blossom showers' (25-40 mm rain or overhead sprinkler in Feb-Mar) trigger mass flowering.",
    "soil": "Deep, fertile, volcanic or forest loam rich in organic matter; well-drained hill slopes; pH 5.5 - 6.5",
    "sun": "Filtered Shade (two-tier shade canopy: Dadap, Silver oak, Fig)",
    "germination": "Seed germination takes 45-60 days; seedlings nursery-raised for 10-12 months",
    "irrigationTip": "Critical: 'Blossom shower' (25 mm) in Feb-Mar followed by 'backing shower' (25 mm) 15-20 days later ensures uniform fruit set.",
    "feeding": "120:90:120 kg/ha NPK in 3-4 splits matching blossom, post-monsoon, and berry swell.",
    "pests": "Coffee berry borer (Hypothenemus hampei), white stem borer (Xylotrechus quadripes), coffee rust (Hemileia vastatrix).",
    "companions": "Black pepper (trained on shade trees), Cardamom, Orange/Mandarin.",
    "criticalStages": "Blossom initiation, fruit set, berry expansion, and ripening to ruby red cherries.",
    "countries": [
      "Brazil",
      "Vietnam",
      "Colombia",
      "Indonesia",
      "Ethiopia",
      "Honduras",
      "India",
      "Uganda"
    ],
    "regions": [
      "Karnataka (Kodagu, Chikkamagaluru, Hassan)",
      "Kerala (Wayanad)",
      "Tamil Nadu (Nilgiris)",
      "Andhra Pradesh (Araku Valley)"
    ],
    "season": "Year-round",
    "seasonGlobal": "Tropical perennial shade-grown hill beverage plantation",
    "sowingMonths": [
      6,
      7,
      8
    ],
    "harvestMonths": [
      11,
      12,
      1,
      2
    ],
    "climate": "Cool, humid tropical hill climate; 15 to 28 °C; altitude 800-1600 m for Arabica, 500-1000 m for Robusta.",
    "regionNote": "Planted with monsoon rains in Western Ghats; berries harvested Nov-Jan (Arabica) and Jan-Mar (Robusta)."
  },
  {
    "id": "rubber_tree",
    "name": "Natural Rubber (Para Rubber)",
    "scientific": "Hevea brasiliensis",
    "category": "cash",
    "categoryName": "Cash & Fiber Crops",
    "hindiName": "रबर",
    "aliases": [
      "rubber",
      "hevea",
      "para rubber",
      "latex"
    ],
    "targetMoisture": 72,
    "targetPh": 5.2,
    "targetN": 100,
    "targetP": 50,
    "targetK": 100,
    "tempRange": "22 - 34 °C",
    "waterFreq": "High rainfall (2000-3000 mm); no prolonged dry season",
    "waterLevel": "High",
    "daysToHarvest": "Perennial (tapping starts in 7th year; productive life 25-30 years)",
    "notes": "Major industrial plantation tree. Milky latex is tapped from the bark laticifer vessels in early morning when turgor pressure is highest.",
    "soil": "Deep, well-drained laterite or sedimentary soils; pH 4.5 - 6.0; intolerant of water stagnation",
    "sun": "Full Sun to Open Plantation",
    "germination": "Budded stumps or polybag budded plants transplanted at onset of monsoon",
    "irrigationTip": "High rainfall crop; young saplings require protective irrigation during first two dry summer seasons.",
    "feeding": "30:30:30 g/plant NPK in early years; mature trees 30:30:30 kg/ha NPK annually.",
    "pests": "Abnormal leaf fall (Phytophthora), pink disease, powdery mildew, bark rot.",
    "companions": "Mucuna bracteata / Pueraria phaseoloides (leguminous cover crops).",
    "criticalStages": "Sapling establishment, wintering/defoliation, and peak latex flow period.",
    "countries": [
      "Thailand",
      "Indonesia",
      "Vietnam",
      "India",
      "China",
      "Malaysia",
      "Ivory Coast"
    ],
    "regions": [
      "Kerala",
      "Tamil Nadu (Kanyakumari)",
      "Tripura",
      "Assam",
      "Karnataka"
    ],
    "season": "Year-round",
    "seasonGlobal": "Humid tropical perennial industrial latex tree",
    "sowingMonths": [
      6,
      7,
      8
    ],
    "harvestMonths": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12
    ],
    "climate": "Hot, humid equatorial or tropical climate; 22 to 34 °C; rainfall 200-300 cm with high humidity.",
    "regionNote": "Transplanted with June monsoon; tapping done year-round except during heavy monsoon rains (rain-guarding used)."
  },
  {
    "id": "berseem_clover",
    "name": "Berseem / Egyptian Clover (King of Fodders)",
    "scientific": "Trifolium alexandrinum",
    "category": "fodder",
    "categoryName": "Fodder & Green Manure",
    "hindiName": "बरसीम",
    "aliases": [
      "berseem",
      "egyptian clover",
      "barseem",
      "trifolium",
      "clover"
    ],
    "targetMoisture": 65,
    "targetPh": 7.2,
    "targetN": 50,
    "targetP": 70,
    "targetK": 100,
    "tempRange": "12 - 25 °C",
    "waterFreq": "High water requirement; irrigate every 10-15 days after each cut",
    "waterLevel": "High",
    "daysToHarvest": "Multi-cut (1st cut at 50-55 DAS, then every 25-30 days; 5-6 cuts total)",
    "notes": "King of winter green fodders. Highly nutritious with 20% crude protein and 70% dry matter digestibility. Fixes up to 200 kg atmospheric N/ha.",
    "soil": "Rich clay-loam, loam with good water retention; tolerates alkaline soils; sensitive to acidity",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "15 - 24 °C (3 - 5 days)",
    "irrigationTip": "Critical stages: Irrigate immediately after sowing, then at 5-7 days for seedling establishment. Irrigate immediately after each fodder cutting.",
    "feeding": "20:80:40 kg/ha NPK basal + Trifolium alexandrinum Rhizobium culture.",
    "pests": "Crown rot, stem rot, caterpillars, aphids.",
    "companions": "Oats, Mustard (sown mixed with berseem in first cut for higher green biomass).",
    "criticalStages": "Seedling establishment, vegetative regeneration after each cut, and spring seed setting.",
    "countries": [
      "Egypt",
      "India",
      "Pakistan",
      "Turkey",
      "Italy",
      "United States"
    ],
    "regions": [
      "Punjab",
      "Haryana",
      "Uttar Pradesh",
      "Rajasthan",
      "Madhya Pradesh",
      "Bihar"
    ],
    "season": "Rabi",
    "seasonGlobal": "Cool-season multi-cut high-protein legume forage",
    "sowingMonths": [
      10,
      11
    ],
    "harvestMonths": [
      12,
      1,
      2,
      3,
      4,
      5
    ],
    "climate": "Cool, dry winter weather with bright sunshine; 12 to 25 °C; growth slows below 8 °C.",
    "regionNote": "Sown Oct-Nov in north India; provides continuous lush green cuts from December through May."
  },
  {
    "id": "lucerne_alfalfa",
    "name": "Lucerne / Alfalfa (Queen of Fodders)",
    "scientific": "Medicago sativa",
    "category": "fodder",
    "categoryName": "Fodder & Green Manure",
    "hindiName": "रिजका / अल्फला",
    "aliases": [
      "lucerne",
      "alfalfa",
      "rijka",
      "rajko",
      "medicago",
      "queen of fodders"
    ],
    "targetMoisture": 58,
    "targetPh": 7.2,
    "targetN": 50,
    "targetP": 80,
    "targetK": 120,
    "tempRange": "15 - 30 °C",
    "waterFreq": "Deep taproot (up to 4-6 m); irrigate every 12-15 days after cutting",
    "waterLevel": "Moderate",
    "daysToHarvest": "Perennial multi-cut (1st cut at 60 DAS; subsequent cuts every 25-30 days for 3-4 years)",
    "notes": "Queen of fodders. Deepest rooting forage crop (up to 6 meters). High protein (22%) and mineral content. Perennial lifespan of 3-4 years.",
    "soil": "Deep, fertile, well-drained loamy soil with neutral to alkaline pH (6.8 - 8.0); strictly intolerant of acidity",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "15 - 25 °C (4 - 7 days)",
    "irrigationTip": "Critical stages: Irrigate immediately after each cutting. Highly sensitive to waterlogging or standing water (causes crown root rot).",
    "feeding": "25:100:50 kg/ha NPK basal + 20 kg/ha Sulphur + Sinorhizobium meliloti seed culture.",
    "pests": "Alfalfa weevil (Hypera postica), aphids, leaf spot, rust.",
    "companions": "Bromegrass, Orchardgrass, Timothy.",
    "criticalStages": "Crown development, early bud stage (best cutting time for maximum protein).",
    "countries": [
      "United States",
      "Argentina",
      "Canada",
      "France",
      "Australia",
      "India",
      "South Africa"
    ],
    "regions": [
      "Gujarat",
      "Maharashtra",
      "Rajasthan",
      "Punjab",
      "Haryana",
      "Madhya Pradesh"
    ],
    "season": "Year-round",
    "seasonGlobal": "Perennial multi-cut deep-rooted legume forage",
    "sowingMonths": [
      10,
      11
    ],
    "harvestMonths": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12
    ],
    "climate": "Warm, dry, sunny semi-arid climate with cool winters; 15 to 30 °C.",
    "regionNote": "Sown Oct-Nov in northern and western India; yields 8-10 cuts per year under assured irrigation."
  },
  {
    "id": "sorghum_fodder",
    "name": "Sorghum Fodder / Chari",
    "scientific": "Sorghum bicolor (forage type)",
    "category": "fodder",
    "categoryName": "Fodder & Green Manure",
    "hindiName": "ज्वार चारा / चरी",
    "aliases": [
      "chari",
      "sorghum fodder",
      "jowar chari",
      "forage sorghum"
    ],
    "targetMoisture": 52,
    "targetPh": 7.0,
    "targetN": 120,
    "targetP": 50,
    "targetK": 100,
    "tempRange": "25 - 35 °C",
    "waterFreq": "Drought-hardy; 2-3 irrigations if dry",
    "waterLevel": "Low",
    "daysToHarvest": "Single cut: 65 - 75 days (at 50% flowering); Multi-cut: cuts every 40 days",
    "notes": "Most popular summer and kharif fodder in dry areas. CAUTION: Young plants (<45-50 days or under drought) contain toxic HCN (hydrocyanic / prussic acid). Never feed young stunted crop to livestock.",
    "soil": "Wide range: loams to heavy clay; tolerant of drought and poor fertility",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "22 - 32 °C (3 - 5 days)",
    "irrigationTip": "Critical stages: Tillering and pre-boot stage. Protective irrigation during dry summer spells.",
    "feeding": "80:40:40 kg/ha NPK. For multi-cut varieties, apply 40 kg N/ha after each cut.",
    "pests": "Shoot fly, stem borer, leaf blight.",
    "companions": "Cowpea (Lobia - intercropping 2:1 balances fodder energy with protein).",
    "criticalStages": "Knee-high, 50% flowering stage (optimal harvest time when HCN is negligible).",
    "countries": [
      "India",
      "United States",
      "Sudan",
      "Australia",
      "Mexico",
      "Nigeria"
    ],
    "regions": [
      "Haryana",
      "Punjab",
      "Rajasthan",
      "Uttar Pradesh",
      "Gujarat",
      "Maharashtra"
    ],
    "season": "Kharif",
    "seasonGlobal": "Warm-season high-biomass drought-hardy summer forage",
    "sowingMonths": [
      3,
      4,
      5,
      6,
      7
    ],
    "harvestMonths": [
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "climate": "Hot, dry to semi-arid tropical summer; 25 to 35 °C; high C4 photosynthetic efficiency.",
    "regionNote": "Sown Mar-May for early summer green forage; sown Jun-Jul with monsoon for main kharif fodder."
  },
  {
    "id": "dhaincha_greenmanure",
    "name": "Dhaincha / Sesbania (Green Manure)",
    "scientific": "Sesbania bispinosa / aculeata",
    "category": "fodder",
    "categoryName": "Fodder & Green Manure",
    "hindiName": "ढैंचा",
    "aliases": [
      "dhaincha",
      "sesbania",
      "dancha",
      "green manure",
      "bispinosa"
    ],
    "targetMoisture": 65,
    "targetPh": 7.5,
    "targetN": 40,
    "targetP": 50,
    "targetK": 60,
    "tempRange": "25 - 38 °C",
    "waterFreq": "Tolerates waterlogging and drought; wetland pioneer",
    "waterLevel": "Moderate",
    "daysToHarvest": "45 - 55 days (incorporated into soil before flowering)",
    "notes": "Premier green manure and soil reclamation legume. Highly tolerant of sodicity (pH up to 9.5) and waterlogging. Adds 20-25 tonnes green biomass and 80-120 kg N/ha to subsequent paddy crop.",
    "soil": "Wide range: saline, sodic, waterlogged, marshy, or clayey soils; pH 6.0 - 9.5",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "24 - 35 °C (3 - 5 days)",
    "irrigationTip": "1-2 light irrigations if rainfall is delayed. Tolerates stagnant floodwater.",
    "feeding": "15:40:0 kg/ha NPK. Phosphorus application accelerates nodulation and nitrogen fixation.",
    "pests": "Semi-looper, flea beetle.",
    "companions": "Rice / Paddy (incorporated 7-10 days before paddy transplanting).",
    "criticalStages": "Succulent vegetative stage at 45-55 DAS (incorporate before woody stem development).",
    "countries": [
      "India",
      "Bangladesh",
      "Pakistan",
      "China",
      "Vietnam"
    ],
    "regions": [
      "Punjab",
      "Haryana",
      "Uttar Pradesh",
      "West Bengal",
      "Bihar",
      "Odisha",
      "Tamil Nadu"
    ],
    "season": "Zaid",
    "seasonGlobal": "Fast-growing nitrogen-fixing soil reclamation green manure",
    "sowingMonths": [
      4,
      5,
      6
    ],
    "harvestMonths": [
      6,
      7
    ],
    "climate": "Hot, humid summer weather; 25 to 38 °C; fast biomass accumulation.",
    "regionNote": "Sown Apr-May in rice fields after wheat harvest; ploughed in-situ in June before transplanting paddy."
  },
  {
    "id": "sunnhemp_greenmanure",
    "name": "Sunn Hemp / Sanai (Green Manure & Fiber)",
    "scientific": "Crotalaria juncea",
    "category": "fodder",
    "categoryName": "Fodder & Green Manure",
    "hindiName": "सनई",
    "aliases": [
      "sanai",
      "sunnhemp",
      "sunn hemp",
      "crotalaria",
      "indian hemp"
    ],
    "targetMoisture": 55,
    "targetPh": 6.8,
    "targetN": 30,
    "targetP": 50,
    "targetK": 50,
    "tempRange": "22 - 35 °C",
    "waterFreq": "Low; fast-growing summer crop",
    "waterLevel": "Low",
    "daysToHarvest": "45 - 60 days (green manure) / 110 days (bast fiber)",
    "notes": "Dual-purpose rapid green manure and bast fiber crop. Potent bio-nematicide: root exudates suppress root-knot nematodes (Meloidogyne spp.).",
    "soil": "Well-drained light sandy loam, alluvial soil; highly intolerant of waterlogging",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "22 - 32 °C (3 - 5 days)",
    "irrigationTip": "Critical stages: Early establishment. Intolerant of standing water (unlike Dhaincha).",
    "feeding": "15:40:0 kg/ha NPK.",
    "pests": "Sunn hemp hairy caterpillar (Utetheisa pulchella), pod borer.",
    "companions": "Sugarcane (green manure before planting), Wheat, Potato.",
    "criticalStages": "50-60 DAS pre-flowering stage for soil incorporation.",
    "countries": [
      "India",
      "Brazil",
      "United States",
      "Bangladesh",
      "South Africa"
    ],
    "regions": [
      "Uttar Pradesh",
      "Madhya Pradesh",
      "Bihar",
      "Rajasthan",
      "Maharashtra"
    ],
    "season": "Zaid",
    "seasonGlobal": "Nematode-suppressing rapid green manure & fiber legume",
    "sowingMonths": [
      4,
      5,
      6
    ],
    "harvestMonths": [
      6,
      7
    ],
    "climate": "Warm, sunny, well-drained tropical summer; 22 to 35 °C.",
    "regionNote": "Sown Apr-May in well-drained soils; incorporated into soil after 50 days before Kharif sowing."
  },
  {
    "id": "napier_grass",
    "name": "Hybrid Napier Grass / Bajra Napier (BN Hybrid)",
    "scientific": "Pennisetum purpureum x P. glaucum",
    "category": "fodder",
    "categoryName": "Fodder & Green Manure",
    "hindiName": "नेपियर घास",
    "aliases": [
      "napier",
      "hybrid napier",
      "elephant grass",
      "bajra napier",
      "bn hybrid"
    ],
    "targetMoisture": 65,
    "targetPh": 6.8,
    "targetN": 150,
    "targetP": 60,
    "targetK": 120,
    "tempRange": "20 - 35 °C",
    "waterFreq": "High biomass requires irrigation every 10-15 days during dry periods",
    "waterLevel": "High",
    "daysToHarvest": "Perennial multi-cut (1st cut at 65-75 DAP; subsequent cuts every 35-45 days; 6-8 cuts/yr for 4-5 yrs)",
    "notes": "Highest yielding perennial green fodder (200-300 tonnes green fodder/ha/year). Sterile hybrid propagated by root slips or stem cuttings.",
    "soil": "Deep, fertile loam or clay loam with good drainage; heavy feeder",
    "sun": "Full Sun (6-8+ hours/day)",
    "germination": "Propagated vegetatively via stem cuttings (two-bud setts) or root rooted slips",
    "irrigationTip": "Critical stages: Irrigate immediately after planting rooted slips; irrigate immediately after each cutting.",
    "feeding": "75:50:40 kg/ha NPK basal + 40 kg N/ha after every cut.",
    "pests": "Grasshoppers, stem borer, eyespot.",
    "companions": "Lucerne, Cowpea (interplanted between rows in early months).",
    "criticalStages": "Vegetative regrowth after cutting; cut when plants reach 1.2-1.5 m height.",
    "countries": [
      "India",
      "Kenya",
      "Brazil",
      "Uganda",
      "Colombia",
      "China"
    ],
    "regions": [
      "Punjab",
      "Haryana",
      "Karnataka",
      "Tamil Nadu",
      "Maharashtra",
      "Andhra Pradesh",
      "Kerala"
    ],
    "season": "Year-round",
    "seasonGlobal": "Perennial high-tonnage giant tropical grass forage",
    "sowingMonths": [
      2,
      3,
      6,
      7,
      8
    ],
    "harvestMonths": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12
    ],
    "climate": "Warm, sunny, humid to semi-arid tropical and subtropical climate; 20 to 38 °C.",
    "regionNote": "Planted in Feb-Mar or Jun-Jul; yields continuous high-tonnage cuts across the year."
  },
  {
    "id": "guinea_grass",
    "name": "Guinea Grass (Panicum maximum)",
    "scientific": "Megathyrsus maximus / Panicum maximum",
    "category": "fodder",
    "categoryName": "Fodder & Green Manure",
    "hindiName": "गिनी घास",
    "aliases": [
      "guinea grass",
      "panicum",
      "megathyrsus",
      "ginni ghas"
    ],
    "targetMoisture": 60,
    "targetPh": 6.5,
    "targetN": 120,
    "targetP": 50,
    "targetK": 100,
    "tempRange": "22 - 35 °C",
    "waterFreq": "Moderate to high; responds strongly to rainfall and irrigation",
    "waterLevel": "Moderate",
    "daysToHarvest": "Perennial multi-cut (1st cut 60-70 DAP; then every 30-40 days; 5-7 cuts/yr for 3-4 yrs)",
    "notes": "Excellent shade-tolerant perennial bunchgrass. Widely grown in orchard and coconut/arecanut agroforestry systems for dairy cattle fodder.",
    "soil": "Fertile loam or sandy loam with good drainage; tolerates acidic and light soils",
    "sun": "Tolerates Partial Shade (ideal for intercropping under tree canopies)",
    "germination": "Seed (20-28 °C, 7-14 days) or root slips",
    "irrigationTip": "Irrigate after every cut during dry season; drought hardy once established.",
    "feeding": "60:40:40 kg/ha NPK basal + 30 kg N/ha after each cut.",
    "pests": "Armyworm, leaf spot.",
    "companions": "Centrosema, Siratro, Stylosanthes (pasture legume mix).",
    "criticalStages": "Tiller regrowth and pre-flowering foliage stage.",
    "countries": [
      "Brazil",
      "Colombia",
      "Australia",
      "India",
      "Nigeria",
      "Kenya"
    ],
    "regions": [
      "Kerala",
      "Tamil Nadu",
      "Karnataka",
      "Odisha",
      "West Bengal"
    ],
    "season": "Year-round",
    "seasonGlobal": "Shade-tolerant perennial tussock grass for agroforestry",
    "sowingMonths": [
      6,
      7,
      8
    ],
    "harvestMonths": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12
    ],
    "climate": "Warm, humid tropical and sub-tropical climate; 22 to 35 °C.",
    "regionNote": "Planted with monsoon; thrives under coconut groves in southern and eastern India."
  },
  {
    "id": "oats_fodder",
    "name": "Fodder Oats (Kent / JHO-822)",
    "scientific": "Avena sativa (forage cultivars)",
    "category": "fodder",
    "categoryName": "Fodder & Green Manure",
    "hindiName": "जई (चारा)",
    "aliases": [
      "oats fodder",
      "chara jai",
      "fodder oat",
      "avena forage"
    ],
    "targetMoisture": 56,
    "targetPh": 6.5,
    "targetN": 100,
    "targetP": 50,
    "targetK": 100,
    "tempRange": "12 - 22 °C",
    "waterFreq": "3-4 irrigations; moist soil",
    "waterLevel": "Moderate",
    "daysToHarvest": "Single cut at 50% flowering (80-90 DAS) or multi-cut (1st cut 55 DAS, 2nd cut 95 DAS)",
    "notes": "Premier succulent winter green fodder for milk-producing dairy cattle and equines. High soluble carbohydrates and palatability.",
    "soil": "Fertile loam or clay loam with good drainage; tolerates slight soil acidity",
    "sun": "Full Sun (6-8 hours/day)",
    "germination": "12 - 20 °C (4 - 7 days)",
    "irrigationTip": "Critical stages: Crown root initiation (25-30 DAS) and tillering. Water immediately after first cut in multi-cut varieties.",
    "feeding": "80:40:40 kg/ha NPK. Apply 30 kg N/ha after first cut.",
    "pests": "Crown rust, powdery mildew, aphids.",
    "companions": "Berseem, Vetch, Pea.",
    "criticalStages": "Tillering, boot leaf, and 50% flowering (peak nutrition for silage or green feed).",
    "countries": [
      "India",
      "Pakistan",
      "United States",
      "Australia",
      "New Zealand",
      "United Kingdom"
    ],
    "regions": [
      "Punjab",
      "Haryana",
      "Uttar Pradesh",
      "Madhya Pradesh",
      "Rajasthan",
      "Himachal Pradesh"
    ],
    "season": "Rabi",
    "seasonGlobal": "Cool-season high-sugar winter dairy forage",
    "sowingMonths": [
      10,
      11,
      12
    ],
    "harvestMonths": [
      1,
      2,
      3,
      4
    ],
    "climate": "Cool, moist winter climate; 10 to 22 °C during vegetative growth.",
    "regionNote": "Sown mid Oct to Nov across northern India; provides high-sugar milk-boosting forage in peak winter."
  }
];

    // Country flags dictionary
    const COUNTRY_FLAGS = {
      "India": "🇮🇳", "China": "🇨🇳", "United States": "🇺🇸", "Russia": "🇷🇺", "France": "🇫🇷",
      "Canada": "🇨🇦", "Australia": "🇦🇺", "Ukraine": "🇺🇦", "Germany": "🇩🇪", "Turkey": "🇹🇷",
      "United Kingdom": "🇬🇧", "Bangladesh": "🇧🇩", "Indonesia": "🇮🇩", "Vietnam": "🇻🇳",
      "Thailand": "🇹🇭", "Philippines": "🇵🇭", "Japan": "🇯🇵", "Brazil": "🇧🇷", "Argentina": "🇦🇷",
      "Mexico": "🇲🇽", "South Africa": "🇿🇦", "Nigeria": "🇳🇬", "Sudan": "🇸🇩", "Ethiopia": "🇪🇹",
      "Niger": "🇳🇪", "Mali": "🇲🇱", "Burkina Faso": "🇧🇫", "Senegal": "🇸🇳", "Kenya": "🇰🇪",
      "Uganda": "🇺🇬", "Tanzania": "🇹🇿", "Nepal": "🇳🇵", "Poland": "🇵🇱", "Finland": "🇫🇮",
      "Kazakhstan": "🇰🇿", "Korea": "🇰🇷", "South Korea": "🇰🇷", "Belarus": "🇧🇾", "Myanmar": "🇲🇲",
      "Pakistan": "🇵🇰", "Malawi": "🇲🇼", "Haiti": "🇭🇹", "Sri Lanka": "🇱🇰", "Italy": "🇮🇹",
      "Spain": "🇪🇸", "Egypt": "🇪🇬", "European Union": "🇪🇺", "Morocco": "🇲🇦", "Mozambique": "🇲🇿",
      "Netherlands": "🇳🇱", "Uzbekistan": "🇺🇿", "Colombia": "🇨🇴", "Honduras": "🇭🇳", "Ivory Coast": "🇨🇮",
      "Malaysia": "🇲🇾", "New Zealand": "🇳🇿", "Zimbabwe": "🇿🇼"
    };

    // Enrich existing 121 vegetables with Part 1 and Part 2 data
    const CATEGORY_DEFAULTS = {
      nightshade: {
        countries: ["China", "India", "United States", "Turkey", "Egypt", "Italy", "Spain", "Mexico"],
        regions: ["Andhra Pradesh", "Madhya Pradesh", "Karnataka", "Gujarat", "Odisha", "Maharashtra"],
        season: "Rabi",
        seasonGlobal: "Warm season tender fruiting crop",
        sowingMonths: [6, 7, 10, 11],
        harvestMonths: [9, 10, 1, 2],
        climate: "Warm, sunny weather; 20 to 30 °C; sensitive to frost.",
        regionNote: "In northern India sown Jun-Jul (Kharif) and Oct-Nov (Rabi); in cool temperate zones (US/Europe) sown indoors Mar-Apr.",
        criticalStages: "Early vegetative, first flowering cluster, fruit set, and fruit expansion.",
        hindiName: "टमाटर / बैंगन / मिर्च",
        aliases: ["nightshade", "solanaceae"]
      },
      cucurbit: {
        countries: ["China", "India", "Turkey", "Russia", "Ukraine", "Iran", "United States", "Mexico"],
        regions: ["Uttar Pradesh", "Punjab", "Bihar", "West Bengal", "Rajasthan", "Madhya Pradesh"],
        season: "Zaid",
        seasonGlobal: "Warm season / summer vine crop",
        sowingMonths: [2, 3, 6, 7],
        harvestMonths: [4, 5, 8, 9],
        climate: "Hot, dry to humid sunny climate; 24 to 35 °C; frost sensitive.",
        regionNote: "Planted Feb-Mar on riverbeds and plains for summer harvest; planted Jun-Jul with monsoon.",
        criticalStages: "Vine elongation, staminate/pistillate flowering, and fruit development.",
        hindiName: "लौकी / तोरी / खीरा / कद्दू",
        aliases: ["cucurbit", "gourd", "melon"]
      },
      greens: {
        countries: ["China", "India", "United States", "Japan", "Turkey", "Italy", "Spain"],
        regions: ["Uttar Pradesh", "West Bengal", "Punjab", "Maharashtra", "Karnataka", "Tamil Nadu"],
        season: "Rabi",
        seasonGlobal: "Cool to warm quick-growing leafy greens",
        sowingMonths: [9, 10, 11, 2, 3],
        harvestMonths: [10, 11, 12, 1, 3, 4],
        climate: "Cool to mild weather; 15 to 25 °C; partial to full sun.",
        regionNote: "Spinach/Fenugreek sown Sep-Nov in India; Amaranth sown in warm monsoon months.",
        criticalStages: "Seedling emergence, rosette leaf development, and vegetative leaf cutting.",
        hindiName: "पालक / मेथी / साग",
        aliases: ["greens", "saag", "leafy"]
      },
      brassica: {
        countries: ["China", "India", "Russia", "South Korea", "Ukraine", "United States", "Japan"],
        regions: ["West Bengal", "Bihar", "Uttar Pradesh", "Odisha", "Gujarat", "Himachal Pradesh"],
        season: "Rabi",
        seasonGlobal: "Cool season cole & brassica crop",
        sowingMonths: [9, 10, 11],
        harvestMonths: [12, 1, 2, 3],
        climate: "Cool, crisp winter weather; 12 to 20 °C; high humidity.",
        regionNote: "Sown Sep-Nov in plains; sown Mar-Jun in temperate climates and mountain valleys.",
        criticalStages: "Head/curd initiation, compacting, and pre-maturity.",
        hindiName: "गोभी / पत्तागोभी",
        aliases: ["brassica", "cole", "crucifer"]
      },
      root: {
        countries: ["China", "India", "United States", "Russia", "Poland", "Germany", "United Kingdom"],
        regions: ["Punjab", "Haryana", "Uttar Pradesh", "Karnataka", "Tamil Nadu", "Bihar"],
        season: "Rabi",
        seasonGlobal: "Cool season root & tuber crop",
        sowingMonths: [9, 10, 11],
        harvestMonths: [11, 12, 1, 2],
        climate: "Cool weather; 12 to 20 °C; deep loose friable soil.",
        regionNote: "Sown Sep-Nov in north India; Asiatic radishes can also be sown through warm summer.",
        criticalStages: "Root elongation, secondary root thickening, and root bulking.",
        hindiName: "गाजर / मूली / शलजम",
        aliases: ["root", "tuber"]
      },
      allium: {
        countries: ["China", "India", "United States", "Egypt", "Turkey", "Iran", "Pakistan", "Russia"],
        regions: ["Maharashtra (Nashik)", "Madhya Pradesh", "Karnataka", "Gujarat", "Rajasthan", "Bihar"],
        season: "Rabi",
        seasonGlobal: "Cool to warm allium bulb crop",
        sowingMonths: [10, 11, 12],
        harvestMonths: [3, 4, 5],
        climate: "Cool vegetative growth (13-24 °C); dry sunny conditions (25-32 °C) for bulb ripening.",
        regionNote: "Rabi onion sown Oct-Dec and harvested Apr-May; Kharif onion sown Jun-Jul in Maharashtra.",
        criticalStages: "Bulb initiation, bulb swelling, and neck fall / curing.",
        hindiName: "प्याज / लहसुन",
        aliases: ["allium", "onion", "garlic"]
      },
      legume: {
        countries: ["China", "India", "United States", "France", "United Kingdom", "Russia"],
        regions: ["Himachal Pradesh", "Punjab", "Uttar Pradesh", "Karnataka", "Uttarakhand"],
        season: "Rabi",
        seasonGlobal: "Cool season nitrogen-fixing tender pod vegetable",
        sowingMonths: [10, 11],
        harvestMonths: [1, 2, 3],
        climate: "Cool, crisp climate; 12 to 22 °C; sensitive to high heat during flowering.",
        regionNote: "Sown Oct-Nov in plains; sown Apr-Jun in high altitude mountain valleys.",
        criticalStages: "Vegetative branching, flowering, and pod fill.",
        hindiName: "मटर / बीन्स",
        aliases: ["legume", "pod", "bean"]
      },
      herb: {
        countries: ["India", "China", "United States", "Egypt", "Morocco", "Italy", "France", "Spain"],
        regions: ["Uttar Pradesh", "Punjab", "Madhya Pradesh", "Rajasthan", "Tamil Nadu"],
        season: "Year-round",
        seasonGlobal: "Aromatic culinary & essential oil herb",
        sowingMonths: [2, 3, 9, 10],
        harvestMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
        climate: "Mild to warm temperate and sub-tropical climate; 18 to 28 °C.",
        regionNote: "Mentha planted Jan-Feb in UP; Coriander sown Oct-Nov for seeds, year-round for leaves.",
        criticalStages: "Foliage flush, pre-flowering essential oil accumulation.",
        hindiName: "धनिया / पुदीना / जड़ी-बूटी",
        aliases: ["herb", "aromatic"]
      },
      specialty: {
        countries: ["India", "Nigeria", "Sudan", "Mali", "United States", "China"],
        regions: ["Gujarat", "West Bengal", "Bihar", "Odisha", "Andhra Pradesh", "Maharashtra"],
        season: "Kharif",
        seasonGlobal: "Warm season specialty vegetable",
        sowingMonths: [2, 3, 6, 7],
        harvestMonths: [4, 5, 8, 9, 10],
        climate: "Warm, sunny tropical weather; 24 to 35 °C; frost sensitive.",
        regionNote: "Summer okra sown Feb-Mar; monsoon okra sown Jun-Jul.",
        criticalStages: "Flowering, continuous pod set, and harvesting.",
        hindiName: "भिंडी / विशेष सब्जियां",
        aliases: ["specialty", "exotic"]
      }
    };

    // Specific vegetable overrides for major crops
    const SPECIFIC_CROP_OVERRIDES = {
      tomato: {
        hindiName: "टमाटर",
        aliases: ["tamatar", "tomato", "thakkali", "tamata"],
        countries: ["China", "India", "United States", "Turkey", "Italy", "Egypt", "Spain", "Mexico"],
        regions: ["Andhra Pradesh", "Madhya Pradesh", "Karnataka", "Gujarat", "Odisha", "Maharashtra"],
        season: "Rabi",
        seasonGlobal: "Warm season tender solanaceous fruit",
        sowingMonths: [6, 7, 10, 11],
        harvestMonths: [9, 10, 1, 2, 3],
        criticalStages: "First flower cluster, fruit set, fruit enlargement, and breaker ripening stage."
      },
      onion: {
        hindiName: "प्याज",
        aliases: ["pyaz", "piaz", "onion", "kanda", "vengayam", "ullipayalu"],
        countries: ["India", "China", "United States", "Egypt", "Turkey", "Iran", "Pakistan"],
        regions: ["Maharashtra (Nashik)", "Madhya Pradesh", "Karnataka", "Gujarat", "Rajasthan", "Bihar"],
        season: "Rabi",
        seasonGlobal: "Cool to warm biennial bulb vegetable",
        sowingMonths: [10, 11, 12],
        harvestMonths: [3, 4, 5],
        criticalStages: "Transplanting (35-45 day old seedlings), bulb initiation (60-70 DAT), and bulb swelling."
      },
      potato: {
        hindiName: "आलू",
        aliases: ["aalu", "aloo", "potato", "batata", "urulaikizhangu"],
        countries: ["China", "India", "Russia", "Ukraine", "United States", "Germany", "Poland"],
        regions: ["Uttar Pradesh", "West Bengal", "Bihar", "Gujarat", "Madhya Pradesh", "Punjab"],
        season: "Rabi",
        seasonGlobal: "Cool season carbohydrate tuber",
        sowingMonths: [10, 11],
        harvestMonths: [1, 2, 3],
        criticalStages: "Sprout emergence, stolon formation, tuber initiation, and tuber bulking."
      },
      carrot: {
        hindiName: "गाजर",
        aliases: ["gajar", "carrot"],
        countries: ["China", "India", "United States", "Russia", "Poland", "Germany"],
        regions: ["Punjab", "Haryana", "Uttar Pradesh", "Karnataka", "Tamil Nadu"],
        season: "Rabi",
        sowingMonths: [9, 10, 11],
        harvestMonths: [11, 12, 1, 2]
      },
      spinach: {
        hindiName: "पालक",
        aliases: ["palak", "spinach", "palakura"],
        countries: ["China", "United States", "India", "Japan", "Turkey"],
        regions: ["Uttar Pradesh", "West Bengal", "Punjab", "Delhi", "Maharashtra"],
        season: "Rabi",
        sowingMonths: [9, 10, 11, 2, 3],
        harvestMonths: [10, 11, 12, 1, 3, 4]
      },
      cucumber: {
        hindiName: "खीरा",
        aliases: ["kheera", "cucumber", "dosakaya", "kakdi"],
        countries: ["China", "Turkey", "Russia", "India", "Ukraine", "United States"],
        regions: ["Uttar Pradesh", "Punjab", "Bihar", "West Bengal", "Maharashtra"],
        season: "Zaid",
        sowingMonths: [2, 3, 6, 7],
        harvestMonths: [4, 5, 8, 9]
      },
      okra: {
        hindiName: "भिंडी",
        aliases: ["bhindi", "okra", "ladyfinger", "bendakaya", "vendakkai"],
        countries: ["India", "Nigeria", "Sudan", "Mali", "United States", "Pakistan"],
        regions: ["Gujarat", "West Bengal", "Bihar", "Odisha", "Andhra Pradesh", "Maharashtra"],
        season: "Kharif",
        sowingMonths: [2, 3, 6, 7],
        harvestMonths: [4, 5, 8, 9, 10]
      },
      cauliflower: {
        hindiName: "फूलगोभी",
        aliases: ["phoolgobhi", "gobhi", "cauliflower"],
        countries: ["China", "India", "United States", "Spain", "Mexico", "Italy"],
        regions: ["West Bengal", "Bihar", "Uttar Pradesh", "Odisha", "Gujarat", "Punjab"],
        season: "Rabi",
        sowingMonths: [9, 10, 11],
        harvestMonths: [12, 1, 2, 3]
      },
      cabbage: {
        hindiName: "पत्तागोभी",
        aliases: ["pattagobhi", "bandhgobhi", "cabbage"],
        countries: ["China", "India", "Russia", "South Korea", "Ukraine", "United States"],
        regions: ["West Bengal", "Odisha", "Bihar", "Gujarat", "Maharashtra", "Punjab"],
        season: "Rabi",
        sowingMonths: [9, 10, 11],
        harvestMonths: [12, 1, 2, 3]
      },
      eggplant: {
        hindiName: "बैंगन",
        aliases: ["baingan", "brinjal", "eggplant", "aubergine", "vankaya", "kathirikai"],
        countries: ["China", "India", "Egypt", "Turkey", "Iran", "Indonesia"],
        regions: ["West Bengal", "Odisha", "Gujarat", "Bihar", "Madhya Pradesh", "Karnataka"],
        season: "Kharif",
        sowingMonths: [6, 7, 10, 11],
        harvestMonths: [9, 10, 1, 2, 3]
      }
    };

    // Apply defaults & overrides to all 121 existing vegetables
    VEGETABLE_DATABASE.forEach(v => {
      const def = CATEGORY_DEFAULTS[v.category] || CATEGORY_DEFAULTS.nightshade;
      v.countries = v.countries || [...def.countries];
      v.regions = v.regions || [...def.regions];
      v.season = v.season || def.season;
      v.seasonGlobal = v.seasonGlobal || def.seasonGlobal;
      v.sowingMonths = v.sowingMonths || [...def.sowingMonths];
      v.harvestMonths = v.harvestMonths || [...def.harvestMonths];
      v.climate = v.climate || def.climate;
      v.regionNote = v.regionNote || def.regionNote;
      v.criticalStages = v.criticalStages || def.criticalStages;
      v.hindiName = v.hindiName || def.hindiName;
      v.aliases = v.aliases || [v.name.toLowerCase(), v.category];

      // Check specific overrides
      for (const [key, ovr] of Object.entries(SPECIFIC_CROP_OVERRIDES)) {
        if (v.id.includes(key) || v.name.toLowerCase().includes(key)) {
          if (ovr.hindiName) v.hindiName = ovr.hindiName;
          if (ovr.aliases) v.aliases = [...new Set([...v.aliases, ...ovr.aliases])];
          if (ovr.countries) v.countries = [...ovr.countries];
          if (ovr.regions) v.regions = [...ovr.regions];
          if (ovr.season) v.season = ovr.season;
          if (ovr.seasonGlobal) v.seasonGlobal = ovr.seasonGlobal;
          if (ovr.sowingMonths) v.sowingMonths = [...ovr.sowingMonths];
          if (ovr.harvestMonths) v.harvestMonths = [...ovr.harvestMonths];
          if (ovr.criticalStages) v.criticalStages = ovr.criticalStages;
          break;
        }
      }
    });

    // MASTER CROP UNIFICATION
    const ALL_CROPS = [...VEGETABLE_DATABASE, ...FIELD_CROP_DATABASE];

    // Startup Validator
    let cropsMissingData = 0;
    ALL_CROPS.forEach(c => {
      if (!c.countries || !c.season || !c.sowingMonths || !c.harvestMonths) {
        console.warn(`[Crop Data Warning] Crop "${c.name}" (id: ${c.id}) is missing country/season data.`);
        cropsMissingData++;
      }
    });
    if (cropsMissingData === 0) {
      console.log(`[AgriAI Data] All ${ALL_CROPS.length} crops verified with full Country & Season calendars.`);
    }

    // 2. SYSTEM STATE STORE



// Global lookup helper
window.getCropById = function(id) {
  if (!id) return null;
  return ALL_CROPS.find(c => c.id === id) || null;
};


// ========================================================================
// CROP LIBRARY RENDERING, FILTERING, SORTING & MODAL GUIDES (RESTORED)
// ========================================================================
    // ========================================================================
    function showToast(msg) {
      const container = document.getElementById('toast-container');
      const toast = document.createElement('div');
      if (!container) return; while (container.children.length >= 2) { container.removeChild(container.firstElementChild); } toast.className = "glass-card border border-emerald-500/40 text-xs px-3.5 py-2.5 rounded-xl shadow-lg flex items-center gap-2";
      toast.innerHTML = `<span class="text-base">🌱</span> <span class="font-medium">${msg}</span>`;
      container.appendChild(toast);
      setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.5s ease';
        setTimeout(() => toast.remove(), 500);
      }, 3500);
    }

    // ========================================================================
    // 6. CROP LIBRARY RENDERING & FILTERING
    // ========================================================================
    let currentFilterCategory = 'all';
    let currentWaterFilter = 'all';
    let currentSeasonFilter = 'all';
    let currentCountryFilter = 'all';
    let currentMonthFilter = 'all';
    let currentSearchTerm = '';
    let currentSort = 'name';
    let displayedCropLimit = 24;
    let isSowNowActive = false;

    function filterCrops(cat) {
      displayedCropLimit = 24;
      currentFilterCategory = cat;
      document.querySelectorAll('.crop-filter-chip').forEach(btn => {
        const text = btn.textContent.toLowerCase();
        const active = (cat === 'all' && text.includes('all')) || 
                       (cat === 'cereal' && text.includes('cereal')) ||
                       (cat === 'pulse' && text.includes('pulse')) ||
                       (cat === 'oilseed' && text.includes('oilseed')) ||
                       (cat === 'cash' && text.includes('cash')) ||
                       (cat === 'fodder' && text.includes('fodder')) ||
                       text.includes(cat);
        if (active) {
          btn.className = "crop-filter-chip px-3 py-1.5 rounded-xl bg-emerald-500 text-black font-bold transition-all shadow-sm";
        } else {
          btn.className = "crop-filter-chip px-3 py-1.5 rounded-xl bg-slate-800/90 text-slate-300 hover:bg-slate-700 transition-all";
        }
      });
      renderVegetableGrid();
    }

    function filterWater(level) {
      displayedCropLimit = 24;
      currentWaterFilter = level;
      document.querySelectorAll('.water-filter-chip').forEach(btn => {
        if ((level === 'all' && btn.textContent === 'All') || btn.textContent.includes(level)) {
          btn.className = "water-filter-chip px-2.5 py-1 rounded-xl bg-slate-800 text-emerald-400 font-semibold";
        } else {
          btn.className = "water-filter-chip px-2.5 py-1 rounded-xl bg-slate-800 text-slate-400 hover:text-white";
        }
      });
      renderVegetableGrid();
    }

    function filterSeason(season) {
      displayedCropLimit = 24;
      currentSeasonFilter = season;
      document.querySelectorAll('.season-filter-chip').forEach(btn => {
        if ((season === 'all' && btn.textContent === 'All') || btn.textContent.includes(season)) {
          btn.className = "season-filter-chip px-2.5 py-1 rounded-xl bg-slate-800 text-emerald-400 font-semibold";
        } else {
          btn.className = "season-filter-chip px-2.5 py-1 rounded-xl bg-slate-800 text-slate-400 hover:text-white";
        }
      });
      renderVegetableGrid();
    }

    function filterCountry(country) {
      displayedCropLimit = 24;
      currentCountryFilter = country;
      renderVegetableGrid();
    }

    function filterMonth(month) {
      displayedCropLimit = 24;
      currentMonthFilter = month;
      renderVegetableGrid();
    }

    function toggleSowNow() {
      isSowNowActive = !isSowNowActive;
      const btn = document.getElementById('btn-sow-now');
      if (isSowNowActive) {
        btn.className = "px-3 py-1 rounded-xl text-xs font-bold bg-emerald-500 text-black shadow-md shadow-emerald-500/20 flex items-center gap-1.5";
      } else {
        btn.className = "px-3 py-1 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700 transition-all border border-slate-700 flex items-center gap-1.5";
      }
      renderVegetableGrid();
    }

    document.getElementById('input-crop-search').addEventListener('input', (e) => {
      displayedCropLimit = 24;
      currentSearchTerm = e.target.value.toLowerCase().trim();
      renderVegetableGrid();
    });

    function sortCrops(criteria) {
      currentSort = criteria;
      renderVegetableGrid();
    }

    // Populate country dropdown once
    function populateCountryDropdown() {
      const select = document.getElementById('select-crop-country');
      if (!select) return;
      const countriesSet = new Set();
      ALL_CROPS.forEach(c => {
        if (c.countries && Array.isArray(c.countries)) {
          c.countries.forEach(co => countriesSet.add(co));
        }
      });
      const sorted = Array.from(countriesSet).sort((a, b) => {
        if (a === 'India') return -1;
        if (b === 'India') return 1;
        return a.localeCompare(b);
      });
      select.innerHTML = '<option value="all">All Countries</option>';
      sorted.forEach(co => {
        const flag = COUNTRY_FLAGS[co] || '🌐';
        const opt = document.createElement('option');
        opt.value = co;
        opt.textContent = `${flag} ${co}`;
        select.appendChild(opt);
      });
    }

    // Render "Best to Sow Now" banner
    function renderSowNowBanner() {
      const currentMonth = new Date().getMonth() + 1; // 1 to 12
      const monthNames = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      const title = document.getElementById('banner-sow-title');
      const container = document.getElementById('banner-sow-chips');
      if (title) title.textContent = `Best to Sow Now (${monthNames[currentMonth]}):`;
      if (!container) return;
      container.innerHTML = '';

      const suitable = ALL_CROPS.filter(c => c.sowingMonths && c.sowingMonths.includes(currentMonth)).slice(0, 8);
      suitable.forEach(c => {
        const chip = document.createElement('button');
        chip.className = "px-2.5 py-1 rounded-xl text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 transition-all flex items-center gap-1";
        chip.innerHTML = `<span>${c.name.split(' ')[0]}</span>`;
        chip.onclick = () => openCropGuide(c.id);
        container.appendChild(chip);
      });
    }

    
    const CATEGORY_EMOJIS = {
      cereal: "🌾",
      pulse: "🫘",
      oilseed: "🌻",
      cash: "💰",
      fodder: "🐄",
      nightshade: "🍅",
      cucurbit: "🥒",
      greens: "🥬",
      leafy: "🥬",
      brassica: "🥦",
      crucifer: "🥦",
      root: "🥕",
      allium: "🧅",
      legume: "🫛",
      herb: "🌿",
      specialty: "🌱"
    };

    const CROP_THUMBNAILS = {
      wheat: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&auto=format&fit=crop&q=80",
      rice: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&auto=format&fit=crop&q=80",
      maize: "https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=400&auto=format&fit=crop&q=80",
      corn: "https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=400&auto=format&fit=crop&q=80",
      barley: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=400&auto=format&fit=crop&q=80",
      oats: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=400&auto=format&fit=crop&q=80",
      sorghum: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=400&auto=format&fit=crop&q=80",
      millet: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=400&auto=format&fit=crop&q=80",
      chickpea: "https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?w=400&auto=format&fit=crop&q=80",
      lentil: "https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?w=400&auto=format&fit=crop&q=80",
      pea: "https://images.unsplash.com/photo-1563865436874-9aef32095fad?w=400&auto=format&fit=crop&q=80",
      soybean: "https://images.unsplash.com/photo-1599940824399-b87987ceb72a?w=400&auto=format&fit=crop&q=80",
      mustard: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=400&auto=format&fit=crop&q=80",
      sunflower: "https://images.unsplash.com/photo-1597848212624-a19eb35e2651?w=400&auto=format&fit=crop&q=80",
      groundnut: "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=400&auto=format&fit=crop&q=80",
      cotton: "https://images.unsplash.com/photo-1606041008023-472dfb5e530f?w=400&auto=format&fit=crop&q=80",
      sugarcane: "https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?w=400&auto=format&fit=crop&q=80",
      potato: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&auto=format&fit=crop&q=80",
      tomato: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400&auto=format&fit=crop&q=80",
      eggplant: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400&auto=format&fit=crop&q=80",
      pepper: "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400&auto=format&fit=crop&q=80",
      chili: "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400&auto=format&fit=crop&q=80",
      cucumber: "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=400&auto=format&fit=crop&q=80",
      carrot: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400&auto=format&fit=crop&q=80",
      onion: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=400&auto=format&fit=crop&q=80",
      garlic: "https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=400&auto=format&fit=crop&q=80",
      spinach: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&auto=format&fit=crop&q=80",
      broccoli: "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=400&auto=format&fit=crop&q=80",
      cabbage: "https://images.unsplash.com/photo-1550950158-d0d960dff51b?w=400&auto=format&fit=crop&q=80",
      ginger: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400&auto=format&fit=crop&q=80",
      turmeric: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400&auto=format&fit=crop&q=80"
    };

    function getCropVisual(crop) {
      const nameL = (crop.name || "").toLowerCase();
      const catL = (crop.category || "").toLowerCase();
      for (const [key, url] of Object.entries(CROP_THUMBNAILS)) {
        if (nameL.includes(key) || (crop.id && crop.id.includes(key))) {
          return url;
        }
      }
      return "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=400&auto=format&fit=crop&q=80";
    }

    function renderVegetableGrid() {
      const container = document.getElementById('vegetable-grid');
      if (!container) return;
      container.innerHTML = '';

      let list = [...ALL_CROPS];

      // Merge saved custom crops from localStorage
      try {
        const customs = JSON.parse(localStorage.getItem('agri_custom_crops') || '[]');
        list = [...list, ...customs];
      } catch (e) {
        console.warn("Could not parse agri_custom_crops", e);
      }

      // Update badge and filter counts dynamically
      const countBadge = document.getElementById('crops-count-badge');
      if (countBadge) countBadge.textContent = `${list.length} Cultivars`;
      const allChip = document.getElementById('chip-filter-all');
      if (allChip) allChip.textContent = `All (${list.length})`;
      const tabCount = document.getElementById('tab-crop-count');
      if (tabCount) tabCount.textContent = `${list.length}`;

      const currentMonth = new Date().getMonth() + 1;

      let filtered = list.filter(c => {
        // Category filter
        const matchCat = (currentFilterCategory === 'all' || c.category === currentFilterCategory);

        // Water filter
        const matchWater = (currentWaterFilter === 'all' || (c.waterLevel && c.waterLevel.toLowerCase() === currentWaterFilter.toLowerCase()));

        // Season filter
        const matchSeason = (currentSeasonFilter === 'all' || (c.season && c.season.toLowerCase() === currentSeasonFilter.toLowerCase()));

        // Country filter
        const matchCountry = (currentCountryFilter === 'all' || (c.countries && c.countries.includes(currentCountryFilter)));

        // Month filter
        const matchMonth = (currentMonthFilter === 'all' || (c.sowingMonths && c.sowingMonths.includes(parseInt(currentMonthFilter))));

        // Sow this month toggle
        const matchSowNow = (!isSowNowActive || (c.sowingMonths && c.sowingMonths.includes(currentMonth)));

        // Search match (name, hindiName, aliases, scientific, category, countries, regions, notes)
        const term = currentSearchTerm;
        const matchSearch = !term ||
          c.name.toLowerCase().includes(term) ||
          (c.hindiName && c.hindiName.toLowerCase().includes(term)) ||
          (c.aliases && Array.isArray(c.aliases) && c.aliases.some(a => a.toLowerCase().includes(term))) ||
          (c.scientific && c.scientific.toLowerCase().includes(term)) ||
          (c.category && c.category.toLowerCase().includes(term)) ||
          (c.categoryName && c.categoryName.toLowerCase().includes(term)) ||
          (c.countries && Array.isArray(c.countries) && c.countries.some(co => co.toLowerCase().includes(term))) ||
          (c.regions && Array.isArray(c.regions) && c.regions.some(r => r.toLowerCase().includes(term))) ||
          (c.notes && c.notes.toLowerCase().includes(term));

        return matchCat && matchWater && matchSeason && matchCountry && matchMonth && matchSowNow && matchSearch;
      });

      // Sort
      if (currentSort === 'name') {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
      } else if (currentSort === 'moisture-high') {
        filtered.sort((a, b) => b.targetMoisture - a.targetMoisture);
      } else if (currentSort === 'moisture-low') {
        filtered.sort((a, b) => a.targetMoisture - b.targetMoisture);
      } else if (currentSort === 'potassium') {
        filtered.sort((a, b) => b.targetK - a.targetK);
      }

      if (filtered.length === 0) {
        container.innerHTML = `
          <div class="col-span-full text-center py-12 glass-card rounded-3xl border border-slate-800 space-y-2">
            <span class="text-4xl">🔍</span>
            <h3 class="text-sm font-bold text-white">No vegetables match your criteria</h3>
            <p class="text-xs text-slate-400">Try clearing filters or search terms.</p>
          </div>
        `;
        return;
      }

      // PART 4: 24 crops per page pagination
      const totalFiltered = filtered.length;
      const paginated = filtered.slice(0, displayedCropLimit);

      const loadMoreContainer = document.getElementById('container-load-more');
      const loadMoreBtn = document.getElementById('btn-load-more');
      if (loadMoreContainer && loadMoreBtn) {
        if (totalFiltered > displayedCropLimit) {
          loadMoreContainer.classList.remove('hidden');
          loadMoreBtn.textContent = `Load More Crops (Showing ${paginated.length} of ${totalFiltered})`;
        } else {
          loadMoreContainer.classList.add('hidden');
        }
      }

      paginated.forEach(crop => {
        const isActive = Boolean(typeof appState !== 'undefined' && appState.cropProfile && appState.cropProfile.id === crop.id);
        const card = document.createElement('div');
        card.className = `p-4 rounded-3xl transition-all duration-300 flex flex-col justify-between space-y-3 glass-card glass-card-hover ${
          isActive 
            ? 'border-emerald-500 bg-emerald-950/30 shadow-xl shadow-emerald-500/15 ring-1 ring-emerald-500' 
            : 'border-slate-800/80 hover:border-slate-700'
        }`;

        // Season badge styling
        let seasonColor = "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
        if (crop.season === 'Rabi') seasonColor = "bg-amber-500/20 text-amber-300 border-amber-500/40";
        else if (crop.season === 'Zaid') seasonColor = "bg-sky-500/20 text-sky-300 border-sky-500/40";
        else if (crop.season === 'Year-round') seasonColor = "bg-purple-500/20 text-purple-300 border-purple-500/40";

        // Top 2 Country Flags
        let countryChips = '';
        if (crop.countries && Array.isArray(crop.countries)) {
          crop.countries.slice(0, 2).forEach(co => {
            const flag = COUNTRY_FLAGS[co] || '🌐';
            countryChips += `<span class="px-2 py-0.5 rounded-md text-[10px] bg-slate-900 border border-slate-700/80 text-slate-300 font-mono">${flag} ${co}</span>`;
          });
        }

        // Mini 12-Month Calendar Strip (J F M A M J J A S O N D)
        const monthChars = ['J','F','M','A','M','J','J','A','S','O','N','D'];
        let calendarStrip = '<div class="flex items-center gap-0.5 w-full bg-slate-950/70 p-1 rounded-lg border border-slate-800/70">';
        monthChars.forEach((ch, idx) => {
          const mNum = idx + 1;
          const isSow = crop.sowingMonths && crop.sowingMonths.includes(mNum);
          const isHarvest = crop.harvestMonths && crop.harvestMonths.includes(mNum);
          let bgClass = "text-slate-600 bg-slate-900/40";
          if (isSow) bgClass = "bg-emerald-500 text-black font-extrabold shadow-xs";
          else if (isHarvest) bgClass = "bg-amber-400 text-black font-extrabold";
          calendarStrip += `<span class="flex-1 text-[9px] text-center rounded-sm py-0.5 ${bgClass}">${ch}</span>`;
        });
        calendarStrip += '</div>';

        // Water droplets
        let droplets = '💧';
        if (crop.waterLevel === 'Moderate') droplets = '💧💧';
        else if (crop.waterLevel === 'High') droplets = '💧💧💧';

        const cropPhoto = getCropVisual(crop);
        const catEmoji = CATEGORY_EMOJIS[crop.category] || "🌱";

        card.innerHTML = `
          <div>
            <!-- Crop Photographic Header Thumbnail -->
            <div class="h-28 w-full rounded-2xl overflow-hidden relative mb-3 bg-slate-900 border border-slate-800/80">
              <img src="${cropPhoto}" alt="${crop.name}" class="w-full h-full object-cover opacity-85 hover:scale-105 transition-all duration-500" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=400&auto=format&fit=crop&q=80'">
              <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent"></div>
              <span class="absolute bottom-2 left-2.5 text-xl drop-shadow-md">${catEmoji}</span>
              <span class="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border backdrop-blur-md ${seasonColor}">${crop.season || 'Rabi'}</span>
            </div>
            <div class="flex items-start justify-between gap-2">
              <div>
                <h4 class="text-sm font-bold text-white flex items-center gap-1.5 leading-snug">
                  <span>${crop.name}</span>
                </h4>
                ${crop.hindiName ? `<p class="text-[11px] text-emerald-400 font-medium">${crop.hindiName}</p>` : ''}
                <p class="text-[11px] text-slate-400 italic font-mono">${crop.scientific || crop.categoryName || ''}</p>
              </div>
              <div class="flex flex-col items-end gap-1">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${seasonColor}">${crop.season || 'Rabi'}</span>
                <span class="text-[11px] text-cyan-400 font-medium">${droplets}</span>
              </div>
            </div>

            <!-- Top Countries & Calendar Strip -->
            <div class="mt-2.5 space-y-1.5">
              <div class="flex items-center gap-1.5 flex-wrap">
                ${countryChips}
              </div>
              ${calendarStrip}
            </div>

            <p class="text-xs text-slate-400 line-clamp-2 mt-2 leading-relaxed">${crop.notes || ''}</p>

            <div class="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-800/80 text-center">
              <div class="bg-slate-900/80 p-1.5 rounded-xl border border-slate-800">
                <span class="text-[10px] text-slate-400 block">Moisture</span>
                <span class="text-xs font-bold text-emerald-400">${crop.targetMoisture}%</span>
              </div>
              <div class="bg-slate-900/80 p-1.5 rounded-xl border border-slate-800">
                <span class="text-[10px] text-slate-400 block">pH Target</span>
                <span class="text-xs font-bold text-blue-400">${crop.targetPh}</span>
              </div>
              <div class="bg-slate-900/80 p-1.5 rounded-xl border border-slate-800">
                <span class="text-[10px] text-slate-400 block">NPK Target</span>
                <span class="text-[10px] font-bold text-purple-400 font-mono">${crop.targetN}-${crop.targetP}-${crop.targetK}</span>
              </div>
            </div>
          </div>

          <div class="pt-2 flex items-center gap-2">
            <button class="flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
              isActive 
                ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/25 ring-2 ring-emerald-400' 
                : 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/40'
            }" onclick="applyCropProfile('${crop.id}')">
              ${isActive ? '✓ Active Target' : 'Apply to AI'}
            </button>
            <button class="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all border border-slate-700" onclick="openCropGuide('${crop.id}')" title="View Full Agronomic Guide">
              Guide
            </button>
          </div>
        `;
        container.appendChild(card);
      });
    }

    // Anti-duplicate-click guard
    let _applyCropLock = false;

    function applyCropProfile(cropId) {
      // --- Guard: no cropId ---
      if (!cropId) {
        if (typeof showToast === 'function') showToast('⚠️ No crop selected. Choose a crop first.', 'warning');
        return;
      }

      // --- Guard: duplicate rapid clicks ---
      if (_applyCropLock) return;
      _applyCropLock = true;
      setTimeout(() => { _applyCropLock = false; }, 600);

      // --- Lookup crop ---
      let crop = ALL_CROPS.find(c => c.id === cropId);
      if (!crop) {
        try {
          const customs = JSON.parse(localStorage.getItem('agri_custom_crops') || '[]');
          crop = customs.find(c => c.id === cropId);
        } catch(e) {}
      }
      if (!crop) {
        if (typeof showToast === 'function') showToast(`❌ Crop profile "${cropId}" not found.`, 'error');
        _applyCropLock = false;
        return;
      }

      // --- Set appState ---
      appState.cropProfile = crop;

      // --- Update Header crop badge (null-safe; element may not exist in all layouts) ---
      const headerBadge = document.getElementById('header-crop-badge');
      if (headerBadge) {
        headerBadge.innerHTML = `
          <span class="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span>${crop.name} Active</span>
        `;
      }

      // --- Update Active Crop Banner in Crop Library section ---
      const activeName = document.getElementById('active-crop-name');
      if (activeName) activeName.textContent = crop.name;

      const activeDesc = document.getElementById('active-crop-desc');
      if (activeDesc) {
        activeDesc.innerHTML = `
          Target: <strong>${crop.targetMoisture}% Moisture</strong> • <strong>pH ${crop.targetPh}</strong> • <strong>N:${crop.targetN}, P:${crop.targetP}, K:${crop.targetK} ppm</strong> • Harvest in <strong>${crop.daysToHarvest || 'N/A'}</strong>
        `;
      }

      // --- Update Header Ribbon crop indicator ---
      const selectedCropDisp = document.getElementById('selectedCropDisplay');
      if (selectedCropDisp) selectedCropDisp.textContent = crop.name;

      const cropCatBadge = document.getElementById('cropCategoryBadge');
      if (cropCatBadge) cropCatBadge.textContent = crop.categoryName || crop.category || '';

      const cropSciDisp = document.getElementById('cropScientificDisplay');
      if (cropSciDisp) cropSciDisp.textContent = crop.scientific || '';

      const targetMoistDisp = document.getElementById('targetMoistureDisplay');
      if (targetMoistDisp) targetMoistDisp.textContent = crop.targetMoisture + '%';

      const targetPhDisp = document.getElementById('targetPhDisplay');
      if (targetPhDisp) targetPhDisp.textContent = crop.targetPh;

      const targetNDisp = document.getElementById('targetNDisplay');
      if (targetNDisp) targetNDisp.textContent = crop.targetN;

      const targetPDisp = document.getElementById('targetPDisplay');
      if (targetPDisp) targetPDisp.textContent = crop.targetP;

      const targetKDisp = document.getElementById('targetKDisplay');
      if (targetKDisp) targetKDisp.textContent = crop.targetK;

      // --- Update Dashboard Target Labels ---
      const metricMTarget = document.getElementById('metric-m-target');
      if (metricMTarget) metricMTarget.textContent = `Target ${crop.targetMoisture}%`;

      const metricPhTarget = document.getElementById('metric-ph-target');
      if (metricPhTarget) metricPhTarget.textContent = `Target ${crop.targetPh}`;

      const targetN = document.getElementById('target-n');
      if (targetN) targetN.textContent = `Target: ${crop.targetN} ppm`;

      const targetP = document.getElementById('target-p');
      if (targetP) targetP.textContent = `Target: ${crop.targetP} ppm`;

      const targetK = document.getElementById('target-k');
      if (targetK) targetK.textContent = `Target: ${crop.targetK} ppm`;

      // --- Visual feedback ---
      if (typeof showToast === 'function') {
        showToast(`✅ Applied ${crop.name} to AI Controller & AgriBot`, 'success');
      }
      if (typeof logTerminal === 'function') {
        logTerminal(`[AI CROP RETUNED] Active crop set to: ${crop.name} (M:${crop.targetMoisture}%, pH:${crop.targetPh}, NPK:${crop.targetN}-${crop.targetP}-${crop.targetK})`);
      }

      // --- Re-render the crop card grid to update active indicator ---
      renderVegetableGrid();

      // --- Trigger agronomic decision re-evaluation with new thresholds ---
      if (typeof evaluateAgronomicDecision === 'function') evaluateAgronomicDecision();

      // --- Notify AgriBot of the crop change (inject into chat if panel is open) ---
      try {
        if (typeof agriBotState !== 'undefined' && agriBotState.isOpen && typeof appendBotBubble === 'function') {
          const cropContextMsg = `🌱 **Active crop changed to: ${crop.name}** (${crop.scientific || ''})\n` +
            `**Targets:** Moisture ${crop.targetMoisture}% • pH ${crop.targetPh} • NPK: ${crop.targetN}-${crop.targetP}-${crop.targetK} ppm\n` +
            `**Temp Range:** ${crop.tempRange || 'N/A'} • **Harvest:** ${crop.daysToHarvest || 'N/A'}\n` +
            `**Soil:** ${crop.soil || 'N/A'} • **Water:** ${crop.waterFreq || 'N/A'}\n` +
            `_All future AgriBot responses will use this crop's context._`;
          appendBotBubble(cropContextMsg);
        }
      } catch(e) { console.warn('AgriBot crop notification skipped:', e); }
    }

    // Guide Modal
    const modalGuide = document.getElementById('modal-crop-guide');
    let selectedGuideCropId = null;

    function openCropGuide(cropId) {
      let crop = ALL_CROPS.find(c => c.id === cropId);
      if (!crop) {
        try {
          const customs = JSON.parse(localStorage.getItem('agri_custom_crops') || '[]');
          crop = customs.find(c => c.id === cropId);
        } catch(e) {}
      }
      if (!crop) return;
      selectedGuideCropId = crop.id;

      document.getElementById('guide-modal-title').textContent = crop.name;
      document.getElementById('guide-modal-scientific').textContent = crop.scientific || crop.categoryName || '';
      document.getElementById('guide-modal-moisture').textContent = `${crop.targetMoisture}%`;
      document.getElementById('guide-modal-ph').textContent = crop.targetPh;
      document.getElementById('guide-modal-npk').textContent = `${crop.targetN}-${crop.targetP}-${crop.targetK}`;
      document.getElementById('guide-modal-harvest').textContent = crop.daysToHarvest;

      document.getElementById('guide-modal-soil').textContent = crop.soil || "Rich, well-worked, well-draining garden soil amended with organic compost.";
      document.getElementById('guide-modal-sun').textContent = crop.sun || "Full Sun (min 6-8 hours daily).";
      document.getElementById('guide-modal-germination').textContent = crop.germination || `Sow seeds at ideal temp range (${crop.tempRange}).`;
      document.getElementById('guide-modal-irrigation').textContent = crop.irrigationTip || `Maintain uniform soil moisture at ${crop.targetMoisture}%. Avoid drought stress.`;
      document.getElementById('guide-modal-feeding').textContent = crop.feeding || `Balanced feed; target N:${crop.targetN}, P:${crop.targetP}, K:${crop.targetK} ppm.`;
      document.getElementById('guide-modal-pests').textContent = crop.pests || "Monitor for aphids, mites, and fungal blight. Use organic neem oil or companion deterrents.";
      document.getElementById('guide-modal-companions').textContent = crop.companions || "Aromatic herbs, marigolds, and complementary nitrogen fixers.";

      // PART 2: Populate Where & When to Grow Section
      const seasonBadge = document.getElementById('guide-modal-season-badge');
      if (seasonBadge) {
        seasonBadge.textContent = `${crop.season || 'Rabi'} • ${crop.seasonGlobal || 'General Seasonal'}`;
      }
      
      const countriesDiv = document.getElementById('guide-modal-countries');
      if (countriesDiv) {
        countriesDiv.innerHTML = '';
        if (crop.countries && Array.isArray(crop.countries)) {
          crop.countries.forEach(co => {
            const flag = COUNTRY_FLAGS[co] || '🌐';
            const pill = document.createElement('span');
            pill.className = "px-2 py-0.5 rounded-lg text-xs bg-slate-900 border border-slate-800 text-slate-200";
            pill.textContent = `${flag} ${co}`;
            countriesDiv.appendChild(pill);
          });
        } else {
          countriesDiv.textContent = "Not specified";
        }
      }

      const regionsElem = document.getElementById('guide-modal-regions');
      if (regionsElem) {
        regionsElem.textContent = (crop.regions && Array.isArray(crop.regions)) ? crop.regions.join(", ") : "Widespread cultivation";
      }

      const climateElem = document.getElementById('guide-modal-climate');
      if (climateElem) {
        climateElem.textContent = crop.climate || "Moderate conditions; see local advisory.";
      }

      const regNoteElem = document.getElementById('guide-modal-regional-note');
      if (regNoteElem) {
        regNoteElem.textContent = crop.regionNote || "Sowing windows vary by hemisphere and elevation.";
      }

      const critElem = document.getElementById('guide-modal-critical-stages');
      if (critElem) {
        critElem.textContent = crop.criticalStages || "Seedling establishment, flowering, and maturity.";
      }

      // Populate 12-Month Calendar Grid in Modal
      const calDiv = document.getElementById('guide-modal-calendar');
      if (calDiv) {
        calDiv.innerHTML = '';
        const mNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
        mNames.forEach((name, idx) => {
          const mNum = idx + 1;
          const isSow = crop.sowingMonths && crop.sowingMonths.includes(mNum);
          const isHarvest = crop.harvestMonths && crop.harvestMonths.includes(mNum);
          const box = document.createElement('div');
          let styleClass = "border border-slate-800/80 bg-slate-950/60 text-slate-500";
          let label = "-";
          if (isSow && isHarvest) {
            styleClass = "border border-emerald-500 bg-gradient-to-b from-emerald-500/20 to-amber-500/20 text-emerald-300 font-bold";
            label = "Sow/Har";
          } else if (isSow) {
            styleClass = "border border-emerald-500/60 bg-emerald-500/20 text-emerald-300 font-bold";
            label = "Sow";
          } else if (isHarvest) {
            styleClass = "border border-amber-500/60 bg-amber-500/20 text-amber-300 font-bold";
            label = "Harvest";
          }
          box.className = `p-1.5 rounded-xl ${styleClass} flex flex-col justify-between`;
          box.innerHTML = `<span class="text-[9px] block text-slate-400">${name}</span><span class="text-[8px] font-mono mt-0.5">${label}</span>`;
          calDiv.appendChild(box);
        });
      }

      modalGuide.classList.remove('hidden');
    }

    document.getElementById('btn-close-guide').onclick = () => modalGuide.classList.add('hidden');
    document.getElementById('btn-guide-close-bottom').onclick = () => modalGuide.classList.add('hidden');
    document.getElementById('btn-guide-apply-ai').onclick = () => {
      if (!selectedGuideCropId) {
        if (typeof showToast === 'function') showToast('⚠️ No crop selected in guide.', 'warning');
        return;
      }
      const btn = document.getElementById('btn-guide-apply-ai');
      const origHTML = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span class="animate-spin">⏳</span> <span>Applying…</span>';
      
      applyCropProfile(selectedGuideCropId);
      
      // Success feedback
      btn.innerHTML = '<span>✅ Applied!</span>';
      btn.classList.remove('bg-emerald-500');
      btn.classList.add('bg-emerald-600');
      setTimeout(() => {
        btn.innerHTML = origHTML;
        btn.disabled = false;
        btn.classList.add('bg-emerald-500');
        btn.classList.remove('bg-emerald-600');
        modalGuide.classList.add('hidden');
      }, 800);
    };

    // Custom Vegetable Creator
    function saveCustomVegetable() {
      const name = document.getElementById('custom-name').value.trim();
      const moisture = parseFloat(document.getElementById('custom-moisture').value);
      const ph = parseFloat(document.getElementById('custom-ph').value);
      const n = parseInt(document.getElementById('custom-n').value);
      const p = parseInt(document.getElementById('custom-p').value);
      const k = parseInt(document.getElementById('custom-k').value);

      const seasonInput = document.getElementById('custom-season');
      const season = seasonInput ? seasonInput.value : "Rabi";

      const countriesInput = document.getElementById('custom-countries');
      const countries = (countriesInput && countriesInput.value.trim()) 
        ? countriesInput.value.split(',').map(s => s.trim()).filter(Boolean)
        : ["India"];

      const sowingInput = document.getElementById('custom-sowing');
      const sowingMonths = (sowingInput && sowingInput.value.trim())
        ? sowingInput.value.split(',').map(s => parseInt(s.trim())).filter(n => Number.isInteger(n) && n >= 1 && n <= 12)
        : [10, 11];

      if (!name) return alert("Please enter crop name.");
      const customCrop = {
        id: "custom_" + Date.now(),
        name: name,
        hindiName: name,
        aliases: [name.toLowerCase()],
        scientific: "Cultivated Heirloom Variety",
        category: "specialty",
        categoryName: "Custom Varieties",
        targetMoisture: moisture || 60,
        targetPh: ph || 6.5,
        targetN: n || 130,
        targetP: p || 45,
        targetK: k || 170,
        tempRange: "18 - 28 °C",
        waterFreq: "Moderate",
        waterLevel: "Moderate",
        daysToHarvest: "60 - 80 days",
        season: season,
        seasonGlobal: `${season} cultivar`,
        countries: countries,
        regions: ["Local Region"],
        sowingMonths: sowingMonths,
        harvestMonths: [sowingMonths[0] ? ((sowingMonths[0] + 3) % 12 || 12) : 3],
        climate: "Mild to moderate local climate.",
        regionNote: "Cultivated per local grower schedule.",
        criticalStages: "Vegetative emergence, flowering, and harvest.",
        notes: `Custom heirloom profile created by user. Moisture set to ${moisture}%, pH ${ph}, NPK ${n}-${p}-${k} ppm.`,
        soil: "Loamy, fertile garden soil rich in compost",
        sun: "Full Sun",
        germination: "18 - 25 °C (5 - 10 days)",
        irrigationTip: "Consistent watering to maintain custom target moisture.",
        feeding: "Custom nutrient formulation.",
        pests: "Standard companion planting and organic neem oil.",
        companions: "Basil, Marigolds."
      };

      try {
        const customs = JSON.parse(localStorage.getItem('agri_custom_crops') || '[]');
        customs.push(customCrop);
        localStorage.setItem('agri_custom_crops', JSON.stringify(customs));
        showToast(`Saved custom crop "${name}" to library!`);
        renderVegetableGrid();
      } catch(e) {
        alert("Failed to save custom crop.");
      }
    }

    // ========================================================================
    // 7. HARDWARE CONNECTIVITY (WEB SERIAL & WEBSOCKET)


    function loadMoreCrops() {
      displayedCropLimit += 24;
      renderVegetableGrid();
    }

window.renderVegetableGrid = renderVegetableGrid;
window.filterCrops = filterCrops;
window.filterWater = filterWater;
window.filterSeason = filterSeason;
window.filterCountry = filterCountry;
window.filterMonth = filterMonth;
window.toggleSowNowFilter = (typeof toggleSowNowFilter !== 'undefined') ? toggleSowNowFilter : toggleSowNow;
window.toggleSowNow = toggleSowNow;
window.applyCropProfile = applyCropProfile;
window.openCropGuide = openCropGuide;
window.saveCustomVegetable = saveCustomVegetable;
window.loadMoreCrops = loadMoreCrops;
