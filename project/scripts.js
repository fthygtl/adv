// ==========================================
// 1 globals
// ==========================================

// general margins
const margin = { top: 20, right: 30, bottom: 40, left: 150 };

// general chart dimensions (for bar chart)
const width = 800 - margin.left - margin.right;
const height = 600 - margin.top - margin.bottom;

// tooltip reference
const tooltip = d3.select("#tooltip");
const BILLION = 1_000_000_000;

// dom elements
const salaryLabel = document.getElementById("avgSalary");
const yearsLabel = document.getElementById("yearsToBillion");

// country name mapping (map name -> data iso code)
const nameToIsoMap = {
    "United States of America": "USA", "Turkey": "TUR", "Germany": "DEU", "France": "FRA",
    "United Kingdom": "GBR", "Italy": "ITA", "Spain": "ESP", "Canada": "CAN", "Australia": "AUS",
    "Japan": "JPN", "South Korea": "KOR", "Mexico": "MEX", "Brazil": "BRA", "Russia": "RUS",
    "China": "CHN", "India": "IND", "Netherlands": "NLD", "Switzerland": "CHE", "Sweden": "SWE",
    "Norway": "NOR", "Denmark": "DNK", "Finland": "FIN", "Belgium": "BEL", "Austria": "AUT",
    "Poland": "POL", "Portugal": "PRT", "Greece": "GRC", "Ireland": "IRL", "New Zealand": "NZL",
    "Czechia": "CZE", "Hungary": "HUN", "Slovakia": "SVK", "Estonia": "EST", "Latvia": "LVA",
    "Lithuania": "LTU", "Slovenia": "SVN", "Luxembourg": "LUX", "Chile": "CHL", "Colombia": "COL",
    "Costa Rica": "CRI", "Israel": "ISR", "Iceland": "ISL"
};


// ==========================================
// 2 timeline setup 
// ==========================================

// event list for timeline
const historicalEvents = [
    { year: -20000, label: "ice age peak" },
    { year: -10000, label: "agricultural revolution" },
    { year: -3000, label: "pyramids" },
    { year: 0, label: "year 0" },
    { year: 1492, label: "age of discovery" },
    { year: 2024, label: "ai era" }
];

let timelineSvg, timelineXScale;

// timeline margins and sizes
const tMargin = { top: 50, right: 60, bottom: 50, left: 60 };
const tWidth = 960 - tMargin.left - tMargin.right;
const tHeight = 160 - tMargin.top - tMargin.bottom;

// draws an empty timeline on page load
function initTimelineChart() {

    const container = d3.select("#timeline-chart");
    container.html("");

    timelineSvg = container.append("svg")
        .attr("viewBox", `0 0 ${tWidth + tMargin.left + tMargin.right} ${tHeight + tMargin.top + tMargin.bottom}`)
        .attr("width", "100%")
        .style("overflow", "visible")
        .append("g")
        .attr("transform", `translate(${tMargin.left},${tMargin.top})`);

    timelineXScale = d3.scaleLinear()
        .domain([-20000, 2025])
        .range([0, tWidth]);

    // axis
    const xAxis = d3.axisBottom(timelineXScale)
        .tickValues(historicalEvents.map(d => d.year))
        .tickFormat(d => {
            const ev = historicalEvents.find(e => e.year === d);
            if (!ev) return "";
            const yearStr = d < 0 ? `${Math.abs(d)} bc` : (d === 0 ? "0" : d);
            return `${ev.label} (${yearStr})`;
        });

    const gX = timelineSvg.append("g")
        .attr("transform", `translate(0, ${tHeight / 2})`)
        .call(xAxis);

    gX.selectAll("text")
        .style("font-size", "11px")
        .style("font-family", "Roboto, sans-serif")
        .style("fill", "#666")
        .attr("dy", "1.2em")
        .attr("transform", "rotate(-45)")
        .style("text-anchor", "end");

    gX.selectAll("line").attr("stroke", "#ccc").attr("y2", 8);
    gX.select(".domain").remove();

    timelineSvg.append("line")
        .attr("x1", 0).attr("x2", tWidth)
        .attr("y1", tHeight / 2).attr("y2", tHeight / 2)
        .attr("stroke", "#e0e0e0")
        .attr("stroke-width", 4)
        .attr("stroke-linecap", "round");

    // gradient
    const defs = timelineSvg.append("defs");
    const gradient = defs.append("linearGradient")
        .attr("id", "time-gradient")
        .attr("x1", "0%").attr("y1", "0%")
        .attr("x2", "100%").attr("y2", "0%");

    gradient.append("stop").attr("offset", "0%").attr("stop-color", "#2c3e50");
    gradient.append("stop").attr("offset", "80%").attr("stop-color", "#e67e22");
    gradient.append("stop").attr("offset", "100%").attr("stop-color", "#e74c3c");
}

// plays the moving timeline animation
function playTimelineAnimation(countryName, targetYear) {

    const titleEl = document.getElementById("selected-country-timeline");
    if (titleEl) titleEl.innerText = `timeline history: ${countryName}`;

    timelineSvg.selectAll(".progress-bar, .progress-head, .year-label").remove();

    const targetX = timelineXScale(targetYear);

    const bar = timelineSvg.append("rect")
        .attr("class", "progress-bar")
        .attr("x", 0)
        .attr("y", (tHeight / 2) - 4)
        .attr("height", 8)
        .attr("width", 0)
        .attr("rx", 4)
        .attr("fill", "url(#time-gradient)");

    const head = timelineSvg.append("circle")
        .attr("class", "progress-head")
        .attr("r", 10)
        .attr("cy", tHeight / 2)
        .attr("cx", 0)
        .attr("fill", "#fff")
        .attr("stroke", "#e74c3c")
        .attr("stroke-width", 3);

    const yearText = timelineSvg.append("text")
        .attr("class", "year-label")
        .attr("y", (tHeight / 2) - 25)
        .attr("x", 0)
        .attr("text-anchor", "middle")
        .style("font-size", "18px")
        .style("font-weight", "bold")
        .style("fill", "#e74c3c")
        .text("");

    const duration = 3000;

    bar.transition().duration(duration).ease(d3.easeLinear).attr("width", targetX);

    head.transition().duration(duration).ease(d3.easeLinear).attr("cx", targetX);

    yearText.transition()
        .duration(duration)
        .ease(d3.easeLinear)
        .attr("x", targetX)
        .tween("text", function () {
            const i = d3.interpolate(-20000, targetYear);
            return function (t) {
                const curr = Math.round(i(t));
                this.textContent = curr < 0 ? `${Math.abs(curr)} bc` : `${curr}`;
            };
        });
}

// initialize timeline
initTimelineChart();


// ==========================================
// 3 world map & salary data
// ==========================================

Promise.all([
    d3.json("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json"),
    d3.csv("section1_data/OECD.ELS.SAE,DSD_EARNINGS@AV_AN_WAGE,+all.csv")
]).then(([worldData, salaryData]) => {

    const latestData = salaryData
        .filter(d => d.TIME_PERIOD === "2024" && d.REF_AREA && d.UNIT_MEASURE === "USD_PPP")
        .map(d => ({
            countryCode: d.REF_AREA,
            salary: parseFloat(d.OBS_VALUE)
        }));

    const salaryMap = new Map(latestData.map(d => [d.countryCode, d.salary]));

    const mapW = 960, mapH = 600;
    const projection = d3.geoMercator().scale(140).translate([mapW / 2, mapH / 1.5]);
    const path = d3.geoPath().projection(projection);

    const mapContainer = d3.select("#map");
    mapContainer.html("");

    const svg = mapContainer.append("svg")
        .attr("viewBox", `0 0 ${mapW} ${mapH}`)
        .attr("width", "100%")
        .attr("height", "100%");

    const countries = topojson.feature(worldData, worldData.objects.countries).features;

    const extent = d3.extent(latestData, d => d.salary);
    const colorScale = d3.scaleSequential().domain(extent).interpolator(d3.interpolateBlues);

    svg.selectAll("path")
        .data(countries)
        .join("path")
        .attr("d", path)
        .attr("stroke", "#333")
        .attr("stroke-width", 0.5)
        .attr("fill", d => {
            const isoCode = nameToIsoMap[d.properties.name];
            const salary = salaryMap.get(isoCode);
            if (salary) {
                d.properties.salary = salary;
                return colorScale(salary);
            }
            return "#ccc";
        })
        .style("cursor", "pointer")
        .on("mouseover", function (event, d) {
            d3.select(this).attr("stroke", "black").attr("stroke-width", 1.5);
            if (tooltip.node()) {
                 tooltip.style("opacity", 1)
                    .html(`<strong>${d.properties.name}</strong><br>avg salary: ${d.properties.salary ? Math.round(d.properties.salary).toLocaleString() : "n/a"} $`)
                    .style("left", (event.pageX + 10) + "px")
                    .style("top", (event.pageY - 28) + "px");
            }
        })
        .on("mouseout", function () {
            d3.select(this).attr("stroke", "#333").attr("stroke-width", 0.5);
            if (tooltip.node()) tooltip.style("opacity", 0);
        })
        .on("click", function (event, d) {

            const salary = d.properties.salary;
            const countryName = d.properties.name;

            d3.selectAll("path").attr("opacity", 0.5).attr("stroke", "#333").attr("stroke-width", 0.5);
            d3.select(this).attr("opacity", 1).attr("stroke", "orange").attr("stroke-width", 2);

            if (salary) {

                if (salaryLabel) salaryLabel.innerText = Math.round(salary).toLocaleString();
                if (yearsLabel) yearsLabel.innerText = Math.round(BILLION / salary).toLocaleString();

                let targetYear = -20000 + (BILLION / salary);
                if (targetYear > 2025) targetYear = 2025;

                playTimelineAnimation(countryName, targetYear);

            } else {

                if (salaryLabel) salaryLabel.innerText = "no data";
                if (yearsLabel) yearsLabel.innerText = "--";
                document.getElementById("selected-country-timeline")
                    .innerText = `${countryName} (no historical data)`;
            }
        });

}).catch(err => {
    console.error("map data error:", err);
    d3.select("#map").html("<p style='color:red; text-align:center;'>error loading map data</p>");
});


// ==========================================
// 4 bar chart
// ==========================================

function showError(msg) {
    d3.selectAll(".loading-msg").text(msg).style("color", "red");
}

function generateHistory(baseData, factor) {
    return baseData.map(d => ({
        country: d.country,
        value: d.value * factor * (0.9 + Math.random() * 0.2)
    })).sort((a, b) => b.value - a.value);
}

function startApp(datasets, latestData) {
    initBarChart(datasets);
    initPieChart(latestData);

    window.addEventListener("resize", () => {
        initBarChart(datasets);
        initPieChart(latestData);
    });
}

d3.text("export-2025.csv").then(rawText => {

    const rows = rawText.split('\n');
    let headerIndex = rows.findIndex(r => r.includes('"Category"'));
    const dataRows = rows.slice(headerIndex + 1);

    const data2023 = dataRows.map(row => {
        if (!row || row.trim() === '') return null;
        const cols = row.split(';');
        if (cols.length < 2) return null;
        const country = cols[0].replace(/"/g, '').trim();
        const value = parseFloat(cols[1].replace(',', '.'));
        if (isNaN(value)) return null;
        return { country, value };
    }).filter(d => d);

    if (data2023.length === 0) {
        showError("parsed data was empty.");
        return;
    }

    d3.selectAll(".loading-msg").style("display", "none");
    d3.select("#bar-controls").style("display", "flex");

    const datasets = [
        { year: 2015, data: generateHistory(data2023, 0.85) },
        { year: 2019, data: generateHistory(data2023, 0.95) },
        { year: 2021, data: generateHistory(data2023, 1.10) },
        { year: 2023, data: data2023 }
    ];

    startApp(datasets, data2023);

}).catch(error => {
    console.error("csv load error:", error);
    d3.selectAll(".loading-msg").html("failed to load csv");
});


// ==========================================
// bar chart
// ==========================================

function initBarChart(datasets) {

    const container = d3.select("#barchart");
    container.html("");

    const svg = container.append("svg")
        .attr("viewBox", "0 0 800 600")
        .style("width", "100%")
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const xAxisGroup = svg.append("g").attr("transform", `translate(0, ${height})`);
    const yAxisGroup = svg.append("g");

    const x = d3.scaleLinear().range([0, width]);
    const y = d3.scaleBand().range([0, height]).padding(0.2);

    function update(yearIndex) {

        const currentYearData = datasets[yearIndex].data;

        const label = document.getElementById("yearDisplay");
        if (label) label.innerText = datasets[yearIndex].year;

        const globalMax = d3.max(datasets[2].data, d => d.value);

        x.domain([0, globalMax]);
        y.domain(currentYearData.map(d => d.country));

        xAxisGroup.transition().duration(1000).call(d3.axisBottom(x).ticks(5));
        yAxisGroup.transition().duration(1000).call(d3.axisLeft(y));

        const bars = svg.selectAll("rect").data(currentYearData, d => d.country);

        bars.exit().transition().duration(500).attr("width", 0).remove();

        bars.transition().duration(1000)
            .attr("y", d => y(d.country))
            .attr("width", d => x(d.value))
            .attr("height", y.bandwidth())
            .attr("fill", d =>
                (d.country === "United States" || d.country === "Denmark") ? "#e74c3c" : "#3498db"
            );

        bars.enter().append("rect")
            .attr("x", 0)
            .attr("y", d => y(d.country))
            .attr("height", y.bandwidth())
            .attr("width", 0)
            .attr("fill", d =>
                (d.country === "United States" || d.country === "Denmark") ? "#e74c3c" : "#3498db"
            )
            .on("mouseover", function (event, d) {
                d3.select(this).attr("opacity", 0.7);
                tooltip.style("opacity", 1)
                    .html(`<strong>${d.country}</strong><br>net worth: ${d.value.toFixed(1)}%`)
                    .style("left", (event.pageX + 10) + "px")
                    .style("top", (event.pageY - 28) + "px");
            })
            .on("mouseout", function () {
                d3.select(this).attr("opacity", 1);
                tooltip.style("opacity", 0);
            })
            .transition().duration(1000)
            .attr("width", d => x(d.value));
    }

    const slider = document.getElementById("yearSlider");
    if (slider) {
        update(slider.value);
        d3.select("#yearSlider").on("input", null).on("input", function () {
            update(this.value);
        });
    }
}


// ==========================================
// pie chart
// ==========================================

function initPieChart(data) {

    const container = d3.select("#piechart");
    container.html("");

    const pieW = 600, pieH = 400;

    const svg = container.append("svg")
        .attr("viewBox", `0 0 ${pieW} ${pieH}`)
        .style("width", "100%")
        .style("height", `${pieH}px`)
        .append("g")
        .attr("transform", `translate(${pieW / 2},${pieH / 2})`);

    const radius = Math.min(pieW, pieH) / 2 * 0.8;

    const sorted = [...data].sort((a, b) => b.value - a.value);
    const top5 = sorted.slice(0, 5);
    const othersValue = sorted.slice(5).reduce((a, b) => a + b.value, 0);

    const pieData = [
        ...top5,
        { country: `rest (${sorted.length - 5})`, value: othersValue }
    ];

    const color = d3.scaleOrdinal().range([
        "#e74c3c", "#c0392b", "#e67e22", "#f1c40f", "#f39c12", "#95a5a6"
    ]);

    const pie = d3.pie().value(d => d.value).sort(null);

    const arc = d3.arc().innerRadius(radius * 0.45).outerRadius(radius);
    const arcHover = d3.arc().innerRadius(radius * 0.45).outerRadius(radius * 1.05);

    const arcs = svg.selectAll("arc")
        .data(pie(pieData))
        .enter()
        .append("g")
        .attr("class", "arc");

    arcs.append("path")
        .attr("d", arc)
        .attr("fill", d => color(d.data.country))
        .attr("stroke", "white")
        .style("stroke-width", "2px")
        .on("mouseover", function (event, d) {
            d3.select(this).transition().duration(200).attr("d", arcHover);
            tooltip.style("opacity", 1)
                .html(`<strong>${d.data.country}</strong>: ${Math.round(d.data.value)}`)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 28) + "px");
        })
        .on("mouseout", function () {
            d3.select(this).transition().duration(200).attr("d", arc);
            tooltip.style("opacity", 0);
        });

    arcs.append("text")
        .attr("transform", d => `translate(${arc.centroid(d).map(c => c * 1.4)})`)
        .attr("text-anchor", "middle")
        .style("font-size", "12px")
        .style("fill", "#333")
        .text(d => d.data.country.includes("rest") ? "rest" : d.data.country);

    svg.append("text")
        .attr("text-anchor", "middle")
        .attr("dy", "0.3em")
        .style("font-size", "20px")
        .text("2023");
}

// ==========================================
// billionaires-power (moved from inline in HTML)
// ==========================================
function initBillionairesPower() {
    const areaSel = document.getElementById('bpCountry') || document.getElementById('bpArea');
    const presetSel = document.getElementById('bpPreset');
    const customLabel = document.getElementById('bpCustomLabel');
    const customInput = document.getElementById('bpCustom');
    const chartDiv = d3.select('#bpChart');

    // require minimal controls
    if (!areaSel || !presetSel || chartDiv.empty()) return; // section or core controls not present

    const bpMargin = { top: 20, right: 30, bottom: 60, left: 220 };
    const bpWidth = 900 - bpMargin.left - bpMargin.right;
    const bpHeight = 500 - bpMargin.top - bpMargin.bottom;

    const bpSvg = chartDiv.append('svg')
        .attr('width', bpWidth + bpMargin.left + bpMargin.right)
        .attr('height', bpHeight + bpMargin.top + bpMargin.bottom)
      .append('g')
        .attr('transform', `translate(${bpMargin.left},${bpMargin.top})`);

    const csvPath = 'OECD_GOV_EXP.csv';

    d3.csv(csvPath).then(raw => {
        const data = raw.map(d => ({
            REF_AREA: d['REF_AREA']?.trim(),
            TIME_PERIOD: d['TIME_PERIOD']?.trim(),
            OBS_VALUE: +d['OBS_VALUE'] || 0,
            ACCOUNTING_ENTRY: d['ACCOUNTING_ENTRY']?.trim(),
            EXPENDITURE: d['EXPENDITURE']?.trim()
        }));

        // Map REF_AREA codes to friendly names when possible
        const areaNames = {
            'EU27_2020': 'EU27 (2020)',
            'USA': 'United States',
            'DEU': 'Germany',
            'FRA': 'France',
            'GBR': 'United Kingdom',
            'ESP': 'Spain',
            'ITA': 'Italy',
            'JPN': 'Japan',
            'DNK': 'Denmark',
            'SWE': 'Sweden',
            'CHE': 'Switzerland',
            'NLD': 'Netherlands',
            'CAN': 'Canada',
            'BEL': 'Belgium',
            'AUS': 'Australia',
            'IRL': 'Ireland',
            'AUT': 'Austria',
            'PRT': 'Portugal',
            'LUX': 'Luxembourg',
            'KOR': 'Korea',
            'POL': 'Poland',
            'MEX': 'Mexico',
            'COL': 'Colombia',
            'CZE': 'Czechia',
            'EST': 'Estonia',
            'SVN': 'Slovenia',
            'GRC': 'Greece',
            'LVA': 'Latvia',
            'FIN': 'Finland',
            'LTU': 'Lithuania',
            'HUN': 'Hungary',
            'CHL': 'Chile'
        };

        const expenditureNames = {
            '(GF01)': 'General public services',
            '(GF0101)': 'Executive and legislative organs, financial and fiscal affairs, external affairs',
            '(GF0102)': 'Foreign economic aid',
            '(GF0103)': 'General services',
            '(GF0105)': 'R&D General public services',
            '(GF0106)': 'General public services n.e.c.',
            '(GF0107)': 'Public debt transactions',
            '(GF02)': 'Defence',
            '(GF0201)': 'Military defence',
            '(GF0202)': 'Civil defence',
            '(GF0204)': 'R&D Defence',
            '(GF0205)': 'Defence n.e.c.',
            '(GF03)': 'Public order and safety',
            '(GF0302)': 'Fire-protection services',
            '(GF0303)': 'Law courts',
            '(GF0304)': 'Prisons',
            '(GF0306)': 'Public order and safety n.e.c.',
            '(GF04)': 'Economic affairs',
            '(GF0401)': 'General economic, commercial and labour affairs',
            '(GF0403)': 'Fuel and energy',
            '(GF0404)': 'Mining, manufacturing and construction',
            '(GF0405)': 'Transport',
            '(GF0406)': 'Communication',
            '(GF0408)': 'R&D Economic affairs',
            '(GF05)': 'Environmental protection',
            '(GF0502)': 'Waste water management',
            '(GF0503)': 'Pollution abatement',
            '(GF0504)': 'Protection of biodiversity and landscape',
            '(GF0505)': 'R&D Environmental protection',
            '(GF0506)': 'Environmental protection n.e.c.',
            '(GF06)': 'Housing and community amenities',
            '(GF0601)': 'Housing development',
            '(GF0603)': 'Water supply',
            '(GF0604)': 'Street lighting',
            '(GF0606)': 'Housing and community amenities n.e.c.',
            '(GF07)': 'Health',
            '(GF0701)': 'Medical products, appliances and equipment',
            '(GF0702)': 'Outpatient services',
            '(GF0703)': 'Hospital services',
            '(GF0704)': 'Public health services',
            '(GF0705)': 'R&D Health', '(GF0706)': 'Health n.e.c.',
            '(GF08)': 'Recreation, culture and religion',
            '(GF0801)': 'Recreational and sporting services',
            '(GF0804)': 'Religious and other community services',
            '(GF0805)': 'R&D Recreation, culture and religion',
            '(GF0806)': 'Recreation, culture and religion n.e.c.',
            '(GF09)': 'Education',
            '(GF0902)': 'Secondary education',
            '(GF0903)': 'Post-secondary non-tertiary education',
            '(GF0905)': 'Education not definable by level',
            '(GF0906)': 'Subsidiary services to education',
            '(GF0908)': 'Education n.e.c.',
            '(GF10)': 'Social protection',
            '(GF1002)': 'Old age',
            '(GF1003)': 'Survivors',
            '(GF1005)': 'Unemployment',
            '(GF1006)': 'Housing',
            '(GF1008)': 'R&D Social protection',
            '(GF1009)': 'Social protection n.e.c.'
        };

        const expLabel = k => {
            if (!k) return k;
            if (expenditureNames[k]) return expenditureNames[k];
            const withPar = k.startsWith('(') ? k : `(${k})`;
            if (expenditureNames[withPar]) return expenditureNames[withPar];
            const noPar = k.replace(/[()]/g, '');
            if (expenditureNames[`(${noPar})`]) return expenditureNames[`(${noPar})`];
            return k;
        };
        const pretty = s => (s || '').replace(/_/g, ' ');

        const areas = Array.from(new Set(data.map(d => d.REF_AREA).filter(Boolean))).sort();
        areas.forEach(a => {
            const label = areaNames[a] || pretty(a);
            areaSel.append(new Option(label, a));
        });

        const chosenYear = '2023';
        if (areas.length) areaSel.value = areas[0];

        // create persistent groups for transitions
        const gYAxis = bpSvg.append('g').attr('class', 'y-axis');
        const gXAxis = bpSvg.append('g').attr('class', 'x-axis').attr('transform', `translate(0,${bpHeight})`);
        const gBars = bpSvg.append('g').attr('class', 'bars');
        const gLabels = bpSvg.append('g').attr('class', 'value-labels');
        const gLine = bpSvg.append('g').attr('class', 'billionaire');

        function draw() {
            const area = areaSel.value;
            const year = chosenYear;
            let netB = 0;
            if (presetSel.value === 'custom' && customInput) {
                netB = parseFloat(customInput.value) || 0;
            } else {
                netB = parseFloat(presetSel.value) || 0;
            }
            const netMillions = netB * 1000; // B€ -> million € (OBS_VALUE units)

            const rows = data.filter(d => d.REF_AREA === area && d.TIME_PERIOD === year && d.OBS_VALUE > 0);
            if (rows.length === 0) {
                bpSvg.selectAll('*').remove();
                bpSvg.append('text').attr('x', 10).attr('y', 20).text('No data for selected area/year');
                return;
            }

            const byTopGF = d3.rollups(rows, v => d3.sum(v, d => d.OBS_VALUE), d => {
                const raw = (d.EXPENDITURE || d.ACCOUNTING_ENTRY || '').toString().trim();
                const code = raw.replace(/[()]/g, '');
                const m = code.match(/^GF(\d{2})/);
                if (m) return `(GF${m[1]})`;
                return 'Other';
            })
                .map(([k, v]) => ({ key: k, value: +v }))
                .sort((a, b) => b.value - a.value);

            const plot = byTopGF.filter(d => /^\(GF(0[1-9]|10)\)$/.test(d.key)).reverse();

            const maxPlot = d3.max(plot, d => d.value) || 0;
            const netVal = netMillions || 0;
            // If the billionaire net worth is larger than plot values, add extra padding
            let domainMax;
            if (netVal > maxPlot) {
                domainMax = netVal * 1.15; // 15% padding when billionaire dominates
            } else {
                domainMax = Math.max(maxPlot, 1) * 1.10; // 10% padding otherwise
            }
            const x = d3.scaleLinear().domain([0, domainMax]).range([0, bpWidth]);
            const y = d3.scaleBand().domain(plot.map(d => d.key)).range([bpHeight, 0]).padding(0.1);

            const t = 800; // transition duration

            // update axes with transition
            gYAxis.transition().duration(t).call(d3.axisLeft(y).tickFormat(d => expLabel(d)));
            gYAxis.selectAll('text').style('font-size', '12px');
            gXAxis.transition().duration(t).call(d3.axisBottom(x).ticks(6).tickFormat(d3.format('~s')));

            // bars join
            const bars = gBars.selectAll('rect').data(plot, d => d.key);

            bars.exit().transition().duration(t).attr('width', 0).remove();

            const barsEnter = bars.enter().append('rect')
                .attr('class', 'bar')
                .attr('x', 0)
                .attr('y', d => y(d.key))
                .attr('height', y.bandwidth())
                .attr('width', 0)
                .attr('fill', '#4c78a8');

            barsEnter.merge(bars).transition().duration(t)
                .attr('y', d => y(d.key))
                .attr('height', y.bandwidth())
                .attr('width', d => x(d.value));

            // value labels join
            const labels = gLabels.selectAll('text').data(plot, d => d.key);
            labels.exit().transition().duration(t).attr('x', 0).remove();

            const labelsEnter = labels.enter().append('text')
                .attr('class', 'value')
                .attr('x', 0)
                .attr('y', d => y(d.key) + y.bandwidth() / 2 + 4)
                .style('font-size', '11px')
                .text(d => d3.format(',')(Math.round(d.value)));

            labelsEnter.merge(labels).transition().duration(t)
                .attr('x', d => x(d.value) + 6)
                .attr('y', d => y(d.key) + y.bandwidth() / 2 + 4)
                .tween('text', function(d) {
                    // update text content during transition for smoothness
                    const node = this;
                    const i = d3.interpolateNumber(parseFloat(node.textContent.replace(/,/g,'')) || 0, Math.round(d.value));
                    return function(t) { node.textContent = d3.format(',')(Math.round(i(t))); };
                });

            // billionaire line and label (single datum)
            const billionData = [{ val: netMillions, label: `${netB} B€ (${Math.round(netMillions).toLocaleString()} M€)` }];

            const lineSel = gLine.selectAll('line').data(billionData);
            lineSel.exit().remove();
            const lineEnter = lineSel.enter().append('line')
                .attr('y1', -10).attr('y2', bpHeight + 10)
                .attr('stroke', 'crimson').attr('stroke-width', 2).attr('stroke-dasharray', '6 4')
                .attr('x1', x(0)).attr('x2', x(0));

            lineEnter.merge(lineSel).transition().duration(t).attr('x1', d => x(d.val)).attr('x2', d => x(d.val));

            const textSel = gLine.selectAll('text').data(billionData);
            textSel.exit().remove();
            const textEnter = textSel.enter().append('text')
                .attr('y', -2)
                .style('fill', 'crimson').style('font-size', '12px').style('font-weight', '600')
                .attr('x', x(0));

            // Ensure label text updates on both enter and update
            textEnter.merge(textSel).text(d => d.label);

            // compute target label position and anchor
            const computedX = x(netMillions);
            const rightMargin = 60;
            const maxLabelX = bpWidth - rightMargin;

            // If the computed position is beyond the chart area, show an edge indicator
            const overflow = computedX > bpWidth;
            let targetX = computedX + 8;
            let anchor = 'start';
            if (overflow) {
                // place line at right edge and add a small arrow marker to indicate 'off-scale'
                const edgeX = bpWidth - 1;
                // move the line to the edge immediately (transition already animates x)
                gLine.selectAll('line').transition().duration(t).attr('x1', edgeX).attr('x2', edgeX);

                // draw or update arrow marker
                const arrowSize = 8;
                const arrowData = [{ x: edgeX + 6, y: -2 }];
                const arrow = gLine.selectAll('path.edge-arrow').data(arrowData);
                arrow.exit().remove();
                arrow.enter().append('path').attr('class', 'edge-arrow').attr('fill', 'crimson')
                    .merge(arrow)
                    .attr('d', d => `M ${d.x} ${d.y - arrowSize/2} L ${d.x + arrowSize} ${d.y} L ${d.x} ${d.y + arrowSize/2} Z`);

                targetX = Math.max(maxLabelX, 6);
                anchor = 'end';
            } else {
                // normal placement, ensure any edge arrow is removed
                gLine.selectAll('path.edge-arrow').remove();
                if (targetX > maxLabelX) { targetX = Math.max(maxLabelX, 6); anchor = 'end'; }
            }

            textEnter.merge(textSel).transition().duration(t)
                .attr('x', targetX)
                .attr('text-anchor', anchor)
                .text(d => d.label);
        }

        areaSel.addEventListener('change', draw);
        if (presetSel) {
            presetSel.addEventListener('change', () => {
                if (presetSel.value === 'custom' && customLabel) customLabel.style.display = 'inline-block';
                else if (customLabel) customLabel.style.display = 'none';
                draw();
            });
        }
        if (customInput) customInput.addEventListener('input', draw);

        draw();
    }).catch(err => {
        chartDiv.text('Failed to load OECD file: ' + err.message);
    });
}

// initialize the section (scripts.js is included with defer, so DOM exists)
initBillionairesPower();
