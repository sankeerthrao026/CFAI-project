const API_BASE_URL = 'http://127.0.0.1:5000';

let currentArray = [];
let isVisualizing = false;
let visualizerTimer = null;
let visualizationSpeed = 100;
let bubbleSteps = [];
let mergeSteps = [];
let bubbleStepIdx = 0;
let mergeStepIdx = 0;
let barChartInstance = null;
let lineChartInstance = null;

const datasetInput = document.getElementById('dataset-input');
const inputError = document.getElementById('input-error');
const randomSizeSelect = document.getElementById('random-size');
const btnGenerate = document.getElementById('btn-generate');
const btnCompare = document.getElementById('btn-compare');
const btnVisualize = document.getElementById('btn-visualize');
const btnPause = document.getElementById('btn-pause');
const btnReset = document.getElementById('btn-reset');
const speedSlider = document.getElementById('speed-slider');
const speedVal = document.getElementById('speed-val');
const bubbleBarsContainer = document.getElementById('bubble-bars');
const mergeBarsContainer = document.getElementById('merge-bars');
const bubbleCompsSpan = document.getElementById('bubble-comps');
const bubbleSwapsSpan = document.getElementById('bubble-swaps');
const mergeCompsSpan = document.getElementById('merge-comps');
const mergeAccessSpan = document.getElementById('merge-access');
const resultsSection = document.getElementById('results-section');
const loadingSpinner = document.getElementById('loading-spinner');
const resultsContent = document.getElementById('results-content');
const winnerTitle = document.getElementById('winner-title');
const winnerExplanation = document.getElementById('winner-explanation');
const winnerRecommendation = document.getElementById('winner-recommendation');
const winnerCard = document.getElementById('winner-panel');
const winnerIcon = document.getElementById('winner-icon');
const bubbleTimeSpan = document.getElementById('bubble-time');
const mergeTimeSpan = document.getElementById('merge-time');
const btnRunScaling = document.getElementById('btn-run-scaling');
const scalingLoading = document.getElementById('scaling-loading');
const btnDownload = document.getElementById('btn-download');
const datasetChips = document.getElementById('dataset-chips');
const datasetCount = document.getElementById('dataset-count');
const performanceDelta = document.getElementById('performance-delta');
const bubbleCpu = document.getElementById('bubble-cpu');
const mergeCpu = document.getElementById('merge-cpu');
const bubbleProgress = document.getElementById('bubble-progress');
const mergeProgress = document.getElementById('merge-progress');
const bubbleNeedle = document.getElementById('bubble-needle');
const mergeNeedle = document.getElementById('merge-needle');
const bubbleMeterLabel = document.getElementById('bubble-meter-label');
const mergeMeterLabel = document.getElementById('merge-meter-label');
const chartStatus = document.getElementById('chart-status');

function initInterfaceEffects() {
    buildParticles();
    initCursorGlow();
    initRevealAnimations();
    initTiltCards();
    initAccordion();
}

function buildParticles() {
    const field = document.getElementById('particle-field');
    if (!field) return;

    for (let i = 0; i < 54; i++) {
        const particle = document.createElement('span');
        particle.className = 'particle';
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.animationDuration = `${8 + Math.random() * 14}s`;
        particle.style.animationDelay = `${Math.random() * -18}s`;
        particle.style.opacity = `${0.25 + Math.random() * 0.55}`;
        field.appendChild(particle);
    }
}

function initCursorGlow() {
    const glow = document.getElementById('cursor-glow');
    if (!glow) return;

    window.addEventListener('mousemove', (event) => {
        glow.style.left = `${event.clientX}px`;
        glow.style.top = `${event.clientY}px`;
        glow.style.opacity = '1';
    });

    window.addEventListener('mouseleave', () => {
        glow.style.opacity = '0';
    });
}

function initRevealAnimations() {
    const items = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.15 });

    items.forEach((item) => observer.observe(item));
}

function initTiltCards() {
    document.querySelectorAll('.tilt-card').forEach((card) => {
        card.addEventListener('mousemove', (event) => {
            const rect = card.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            const rotateY = ((x / rect.width) - 0.5) * 6;
            const rotateX = ((y / rect.height) - 0.5) * -6;
            card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(900px) rotateX(0) rotateY(0)';
        });
    });
}

function initAccordion() {
    document.querySelectorAll('.accordion-header').forEach((header, index) => {
        const content = header.nextElementSibling;
        content.style.display = index === 0 ? 'block' : 'none';
        header.addEventListener('click', () => {
            content.style.display = content.style.display === 'block' ? 'none' : 'block';
        });
    });
}

function generateRandomDataset() {
    const size = parseInt(randomSizeSelect.value, 10);
    const arr = Array.from({ length: size }, () => Math.floor(Math.random() * 190) - 45);
    datasetInput.value = arr.join(', ');
    inputError.textContent = '';
    loadArrayFromInput();
}

function loadArrayFromInput() {
    resetVisualization(false);

    const inputVal = datasetInput.value.trim();
    if (!inputVal) {
        currentArray = [];
        renderBars([], bubbleBarsContainer);
        renderBars([], mergeBarsContainer);
        renderDatasetChips([]);
        return false;
    }

    const parsedNumbers = [];
    const rawTokens = inputVal.split(',');

    for (const rawToken of rawTokens) {
        const token = rawToken.trim();
        if (!token) continue;

        const num = Number(token);
        if (!Number.isFinite(num)) {
            inputError.textContent = `Invalid entry "${token}". Please enter numbers only.`;
            renderDatasetChips(parsedNumbers);
            return false;
        }

        parsedNumbers.push(num);
    }

    if (!parsedNumbers.length) {
        inputError.textContent = 'Please enter at least one number.';
        renderDatasetChips([]);
        return false;
    }

    inputError.textContent = '';
    currentArray = parsedNumbers;
    renderDatasetChips(currentArray);
    renderBars(currentArray, bubbleBarsContainer);
    renderBars(currentArray, mergeBarsContainer);
    return true;
}

function renderDatasetChips(arr) {
    datasetCount.textContent = `${arr.length} node${arr.length === 1 ? '' : 's'}`;
    datasetChips.innerHTML = '';

    const visibleItems = arr.slice(0, 60);
    visibleItems.forEach((value, index) => {
        const chip = document.createElement('span');
        chip.className = 'dataset-chip';
        chip.style.animationDelay = `${Math.min(index * 12, 420)}ms`;
        chip.textContent = value;
        datasetChips.appendChild(chip);
    });

    if (arr.length > visibleItems.length) {
        const more = document.createElement('span');
        more.className = 'dataset-chip';
        more.textContent = `+${arr.length - visibleItems.length} more`;
        datasetChips.appendChild(more);
    }
}

function renderBars(arr, container) {
    container.innerHTML = '';
    if (!arr.length) return;

    arr.forEach((value) => {
        const bar = document.createElement('div');
        bar.className = 'array-bar';
        bar.style.height = `${getNormalizedBarHeight(value, arr)}%`;
        if (arr.length <= 32) {
            bar.textContent = value;
        }
        container.appendChild(bar);
    });
}

function getNormalizedBarHeight(value, arr) {
    const minVal = Math.min(...arr);
    const maxVal = Math.max(...arr);
    const range = maxVal - minVal || 1;
    return Math.max(6, ((value - minVal) / range) * 88 + 8);
}

function recordBubbleSort(arr) {
    const steps = [];
    const temp = [...arr];

    for (let i = 0; i < temp.length; i++) {
        let swapped = false;

        for (let j = 0; j < temp.length - i - 1; j++) {
            steps.push({ type: 'compare', indices: [j, j + 1] });

            if (temp[j] > temp[j + 1]) {
                [temp[j], temp[j + 1]] = [temp[j + 1], temp[j]];
                steps.push({ type: 'swap', indices: [j, j + 1], values: [temp[j], temp[j + 1]] });
                swapped = true;
            }
        }

        steps.push({ type: 'sorted', index: temp.length - i - 1 });

        if (!swapped) {
            for (let k = 0; k < temp.length - i - 1; k++) {
                steps.push({ type: 'sorted', index: k });
            }
            break;
        }
    }

    return steps;
}

function recordMergeSort(arr) {
    const steps = [];
    const temp = [...arr];

    function mergeSortHelper(startIdx, endIdx) {
        if (startIdx >= endIdx) return;
        const midIdx = Math.floor((startIdx + endIdx) / 2);
        mergeSortHelper(startIdx, midIdx);
        mergeSortHelper(midIdx + 1, endIdx);
        merge(startIdx, midIdx, endIdx);
    }

    function merge(startIdx, midIdx, endIdx) {
        const left = temp.slice(startIdx, midIdx + 1);
        const right = temp.slice(midIdx + 1, endIdx + 1);
        let i = 0;
        let j = 0;
        let k = startIdx;

        while (i < left.length && j < right.length) {
            steps.push({ type: 'compare', indices: [startIdx + i, midIdx + 1 + j] });

            if (left[i] <= right[j]) {
                temp[k] = left[i];
                steps.push({ type: 'overwrite', index: k, value: left[i] });
                i++;
            } else {
                temp[k] = right[j];
                steps.push({ type: 'overwrite', index: k, value: right[j] });
                j++;
            }
            k++;
        }

        while (i < left.length) {
            temp[k] = left[i];
            steps.push({ type: 'overwrite', index: k, value: left[i] });
            i++;
            k++;
        }

        while (j < right.length) {
            temp[k] = right[j];
            steps.push({ type: 'overwrite', index: k, value: right[j] });
            j++;
            k++;
        }
    }

    mergeSortHelper(0, temp.length - 1);

    for (let i = 0; i < temp.length; i++) {
        steps.push({ type: 'sorted', index: i });
    }

    return steps;
}

function prepareVisualizer() {
    if (!currentArray.length) return false;

    bubbleSteps = recordBubbleSort(currentArray);
    mergeSteps = recordMergeSort(currentArray);
    bubbleStepIdx = 0;
    mergeStepIdx = 0;
    bubbleCompsSpan.textContent = '0';
    bubbleSwapsSpan.textContent = '0';
    mergeCompsSpan.textContent = '0';
    mergeAccessSpan.textContent = '0';
    return true;
}

function playNextStep() {
    const bubbleBars = bubbleBarsContainer.children;
    const mergeBars = mergeBarsContainer.children;

    clearTransientClasses(bubbleBars);
    clearTransientClasses(mergeBars);

    let active = false;

    if (bubbleStepIdx < bubbleSteps.length) {
        active = true;
        const step = bubbleSteps[bubbleStepIdx];
        processBubbleStep(step, bubbleBars);
        bubbleStepIdx++;
    }

    if (mergeStepIdx < mergeSteps.length) {
        active = true;
        const step = mergeSteps[mergeStepIdx];
        processMergeStep(step, mergeBars);
        mergeStepIdx++;
    }

    if (!active) {
        completeVisualization();
    }
}

function clearTransientClasses(bars) {
    for (const bar of bars) {
        if (!bar.classList.contains('bar-sorted')) {
            bar.className = 'array-bar';
        }
    }
}

function processBubbleStep(step, bars) {
    if (step.type === 'compare') {
        step.indices.forEach((idx) => bars[idx]?.classList.add('bar-compare'));
        bubbleCompsSpan.textContent = String(parseInt(bubbleCompsSpan.textContent, 10) + 1);
    }

    if (step.type === 'swap') {
        const [idx1, idx2] = step.indices;
        const [val1, val2] = step.values;
        bars[idx1]?.classList.add('bar-swap');
        bars[idx2]?.classList.add('bar-swap');
        updateVisualBar(bars[idx1], val1);
        updateVisualBar(bars[idx2], val2);
        bubbleSwapsSpan.textContent = String(parseInt(bubbleSwapsSpan.textContent, 10) + 1);
    }

    if (step.type === 'sorted') {
        bars[step.index]?.classList.add('bar-sorted');
    }
}

function processMergeStep(step, bars) {
    if (step.type === 'compare') {
        step.indices.forEach((idx) => bars[idx]?.classList.add('bar-compare'));
        mergeCompsSpan.textContent = String(parseInt(mergeCompsSpan.textContent, 10) + 1);
    }

    if (step.type === 'overwrite') {
        bars[step.index]?.classList.add('bar-overwrite');
        updateVisualBar(bars[step.index], step.value);
        mergeAccessSpan.textContent = String(parseInt(mergeAccessSpan.textContent, 10) + 1);
    }

    if (step.type === 'sorted') {
        bars[step.index]?.classList.add('bar-sorted');
    }
}

function updateVisualBar(barElement, newValue) {
    if (!barElement) return;
    barElement.style.height = `${getNormalizedBarHeight(newValue, currentArray)}%`;
    if (currentArray.length <= 32) {
        barElement.textContent = newValue;
    }
}

function startVisualization() {
    if (isVisualizing) return;

    if (bubbleStepIdx === 0 && mergeStepIdx === 0) {
        if (!loadArrayFromInput()) return;
        prepareVisualizer();
    }

    isVisualizing = true;
    btnVisualize.disabled = true;
    btnPause.disabled = false;
    visualizerTimer = setInterval(playNextStep, visualizationSpeed);
}

function pauseVisualization() {
    if (!isVisualizing) return;
    clearInterval(visualizerTimer);
    visualizerTimer = null;
    isVisualizing = false;
    btnVisualize.disabled = false;
    btnPause.disabled = true;
}

function resetVisualization(shouldRender = true) {
    clearInterval(visualizerTimer);
    visualizerTimer = null;
    isVisualizing = false;
    bubbleStepIdx = 0;
    mergeStepIdx = 0;
    bubbleCompsSpan.textContent = '0';
    bubbleSwapsSpan.textContent = '0';
    mergeCompsSpan.textContent = '0';
    mergeAccessSpan.textContent = '0';
    btnVisualize.disabled = false;
    btnPause.disabled = true;

    if (shouldRender) {
        renderBars(currentArray, bubbleBarsContainer);
        renderBars(currentArray, mergeBarsContainer);
    }
}

function completeVisualization() {
    clearInterval(visualizerTimer);
    visualizerTimer = null;
    isVisualizing = false;

    [...bubbleBarsContainer.children, ...mergeBarsContainer.children].forEach((bar) => {
        bar.className = 'array-bar bar-sorted';
    });

    btnVisualize.disabled = false;
    btnPause.disabled = true;
}

async function runBackendComparison() {
    if (!loadArrayFromInput()) return;

    resetVisualization();
    resultsSection.classList.remove('hidden');
    loadingSpinner.classList.remove('hidden');
    resultsContent.classList.add('hidden');
    btnCompare.disabled = true;
    chartStatus.textContent = 'Running';

    try {
        const response = await fetch(`${API_BASE_URL}/api/compare`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ dataset: currentArray })
        });

        if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error || 'Backend failed to process request.');
        }

        const data = await response.json();
        loadingSpinner.classList.add('hidden');
        resultsContent.classList.remove('hidden');
        displayComparisonResults(data);
        document.getElementById('battle').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
        loadingSpinner.classList.add('hidden');
        alert(`Error: ${err.message}. Please verify that the Flask server is running at ${API_BASE_URL}`);
    } finally {
        btnCompare.disabled = false;
        chartStatus.textContent = 'Live';
    }
}

function displayComparisonResults(data) {
    const bubbleTime = data.bubble_sort.time_taken_ms;
    const mergeTime = data.merge_sort.time_taken_ms;
    const fasterTime = Math.min(bubbleTime, mergeTime);
    const slowerTime = Math.max(bubbleTime, mergeTime);
    const delta = slowerTime === 0 ? 0 : ((slowerTime - fasterTime) / slowerTime) * 100;

    animateNumber(bubbleTimeSpan, bubbleTime, ' ms');
    animateNumber(mergeTimeSpan, mergeTime, ' ms');

    winnerTitle.textContent = `${data.winner} Wins`;
    winnerExplanation.textContent = data.explanation;
    winnerRecommendation.textContent = data.recommendation;
    winnerIcon.textContent = data.winner === 'Merge Sort' ? '✓' : '⚡';
    performanceDelta.textContent = `${data.winner} was ${delta.toFixed(2)}% faster in this run`;

    const bubbleLoad = computeLoad(bubbleTime, slowerTime);
    const mergeLoad = computeLoad(mergeTime, slowerTime);
    bubbleCpu.textContent = `${bubbleLoad}%`;
    mergeCpu.textContent = `${mergeLoad}%`;
    bubbleProgress.style.width = `${bubbleLoad}%`;
    mergeProgress.style.width = `${mergeLoad}%`;

    setMeter(bubbleNeedle, bubbleMeterLabel, bubbleTime, fasterTime, slowerTime);
    setMeter(mergeNeedle, mergeMeterLabel, mergeTime, fasterTime, slowerTime);

    winnerCard.style.borderColor = data.winner === 'Merge Sort'
        ? 'rgba(34, 211, 238, 0.58)'
        : 'rgba(251, 113, 133, 0.58)';

    drawBarChart(bubbleTime, mergeTime);
    window.latestReportData = data;
}

function computeLoad(time, maxTime) {
    if (!maxTime) return 8;
    return Math.max(8, Math.round((time / maxTime) * 100));
}

function setMeter(needle, label, time, fastest, slowest) {
    const normalized = slowest === fastest ? 0 : (time - fastest) / (slowest - fastest);
    const angle = -62 + normalized * 124;
    needle.style.transform = `rotate(${angle}deg)`;
    label.textContent = normalized < 0.35 ? 'High Efficiency' : normalized < 0.7 ? 'Moderate Load' : 'Heavy Load';
}

function animateNumber(element, target, suffix) {
    const start = performance.now();
    const duration = 650;

    function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const value = target * (1 - Math.pow(1 - progress, 3));
        element.textContent = `${value.toFixed(6)}${suffix}`;

        if (progress < 1) {
            requestAnimationFrame(tick);
        } else {
            element.textContent = `${target}${suffix}`;
        }
    }

    requestAnimationFrame(tick);
}

async function runScalingTest() {
    scalingLoading.classList.remove('hidden');
    btnRunScaling.disabled = true;

    try {
        const response = await fetch(`${API_BASE_URL}/api/scale-test`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sizes: [100, 250, 500, 750, 1000] })
        });

        if (!response.ok) {
            throw new Error('Backend failed to process scaling dataset.');
        }

        const data = await response.json();
        drawLineChart(data);
    } catch (err) {
        alert(`Failed to run performance test: ${err.message}. Make sure Flask server is online.`);
    } finally {
        scalingLoading.classList.add('hidden');
        btnRunScaling.disabled = false;
    }
}

function chartGridColor() {
    return 'rgba(125, 249, 255, 0.11)';
}

function drawBarChart(bubbleTime, mergeTime) {
    const ctx = document.getElementById('barChart').getContext('2d');

    if (barChartInstance) {
        barChartInstance.destroy();
    }

    barChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Bubble Sort', 'Merge Sort'],
            datasets: [{
                label: 'Execution Time (ms)',
                data: [bubbleTime, mergeTime],
                borderRadius: 8,
                borderWidth: 1,
                borderColor: ['rgba(251, 113, 133, 1)', 'rgba(34, 211, 238, 1)'],
                backgroundColor: [
                    'rgba(251, 113, 133, 0.72)',
                    'rgba(34, 211, 238, 0.72)'
                ],
                hoverBackgroundColor: [
                    'rgba(251, 113, 133, 0.95)',
                    'rgba(34, 211, 238, 0.95)'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 900,
                easing: 'easeOutQuart'
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(2, 6, 23, 0.92)',
                    borderColor: 'rgba(34, 211, 238, 0.38)',
                    borderWidth: 1,
                    titleColor: '#f8fbff',
                    bodyColor: '#cffafe'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: chartGridColor() },
                    ticks: { color: '#94a3b8' },
                    title: { display: true, text: 'Milliseconds', color: '#94a3b8' }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#e0f2fe', font: { weight: '700' } }
                }
            }
        }
    });
}

function drawLineChart(scaleData) {
    const ctx = document.getElementById('lineChart').getContext('2d');

    if (lineChartInstance) {
        lineChartInstance.destroy();
    }

    lineChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: scaleData.sizes,
            datasets: [
                {
                    label: 'Bubble Sort O(n²)',
                    data: scaleData.bubble_sort_times,
                    borderColor: '#fb7185',
                    backgroundColor: 'rgba(251, 113, 133, 0.14)',
                    pointBackgroundColor: '#fb7185',
                    pointHoverRadius: 7,
                    fill: true,
                    tension: 0.35,
                    borderWidth: 2
                },
                {
                    label: 'Merge Sort O(n log n)',
                    data: scaleData.merge_sort_times,
                    borderColor: '#22d3ee',
                    backgroundColor: 'rgba(34, 211, 238, 0.12)',
                    pointBackgroundColor: '#22d3ee',
                    pointHoverRadius: 7,
                    fill: true,
                    tension: 0.35,
                    borderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 1000,
                easing: 'easeOutQuart'
            },
            plugins: {
                legend: {
                    labels: { color: '#f8fbff', usePointStyle: true }
                },
                tooltip: {
                    backgroundColor: 'rgba(2, 6, 23, 0.92)',
                    borderColor: 'rgba(168, 85, 247, 0.38)',
                    borderWidth: 1,
                    titleColor: '#f8fbff',
                    bodyColor: '#cffafe'
                }
            },
            scales: {
                y: {
                    grid: { color: chartGridColor() },
                    ticks: { color: '#94a3b8' },
                    title: { display: true, text: 'Time (ms)', color: '#94a3b8' }
                },
                x: {
                    grid: { color: chartGridColor() },
                    ticks: { color: '#94a3b8' },
                    title: { display: true, text: 'Array Size', color: '#94a3b8' }
                }
            }
        }
    });
}

function downloadAnalysisReport() {
    const data = window.latestReportData;

    if (!data) {
        alert('Please run the comparison test first to generate report data.');
        return;
    }

    const sortedArray = data.sorted_arrays?.merge_sort || data.sorted_array || [];
    const reportText = `============================================================
SORTING ALGORITHM PERFORMANCE COMPARISON REPORT
============================================================
Generated on: ${new Date().toLocaleString()}
Dataset Size: ${data.dataset_size} elements
Original Array: [${currentArray.join(', ')}]
Sorted Array: [${sortedArray.join(', ')}]

------------------------------------------------------------
1. PERFORMANCE METRICS
------------------------------------------------------------
Bubble Sort:
- Time Taken: ${data.bubble_sort.time_taken_ms} ms
- Best Case Complexity: ${data.bubble_sort.best}
- Average Case Complexity: ${data.bubble_sort.average}
- Worst Case Complexity: ${data.bubble_sort.worst}

Merge Sort:
- Time Taken: ${data.merge_sort.time_taken_ms} ms
- Best Case Complexity: ${data.merge_sort.best}
- Average Case Complexity: ${data.merge_sort.average}
- Worst Case Complexity: ${data.merge_sort.worst}

------------------------------------------------------------
2. CONCLUSION & RECOMMENDATIONS
------------------------------------------------------------
Winner: ${data.winner}

Explanation:
${data.explanation}

Recommendation:
${data.recommendation}

============================================================
EOF - Algorithm Performance Analyzer
============================================================`;

    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `Sorting_Comparison_Report_${data.dataset_size}_elements.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
}

btnGenerate.addEventListener('click', generateRandomDataset);
datasetInput.addEventListener('input', loadArrayFromInput);
btnCompare.addEventListener('click', runBackendComparison);
btnRunScaling.addEventListener('click', runScalingTest);
btnVisualize.addEventListener('click', startVisualization);
btnPause.addEventListener('click', pauseVisualization);
btnReset.addEventListener('click', () => resetVisualization(true));
btnDownload.addEventListener('click', downloadAnalysisReport);

speedSlider.addEventListener('input', () => {
    visualizationSpeed = parseInt(speedSlider.value, 10);
    speedVal.textContent = visualizationSpeed;

    if (isVisualizing) {
        clearInterval(visualizerTimer);
        visualizerTimer = setInterval(playNextStep, visualizationSpeed);
    }
});

initInterfaceEffects();
generateRandomDataset();
