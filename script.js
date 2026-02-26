// AspectRatio Calculator
(function() {
    'use strict';

    // DOM Elements
    const widthInput = document.getElementById('width');
    const heightInput = document.getElementById('height');
    const ratioResult = document.getElementById('ratio-result');
    const decimalResult = document.getElementById('decimal-result');
    const copyRatioBtn = document.getElementById('copy-ratio');
    
    const presetBtns = document.querySelectorAll('.preset-btn');
    
    const newWidthInput = document.getElementById('new-width');
    const newHeightInput = document.getElementById('new-height');
    const lockRatioCheckbox = document.getElementById('lock-ratio');
    const previewRect = document.getElementById('preview-rect');
    const previewDims = document.getElementById('preview-dims');
    
    const resolutionList = document.getElementById('resolution-list');
    const toast = document.getElementById('toast');

    // Common resolutions data
    const commonResolutions = [
        { name: '4K UHD', w: 3840, h: 2160 },
        { name: '1440p QHD', w: 2560, h: 1440 },
        { name: '1080p FHD', w: 1920, h: 1080 },
        { name: '720p HD', w: 1280, h: 720 },
        { name: 'iPhone 14 Pro', w: 1179, h: 2556 },
        { name: 'iPhone 14', w: 1170, h: 2532 },
        { name: 'iPad Pro 12.9"', w: 2048, h: 2732 },
        { name: 'MacBook Pro 16"', w: 3456, h: 2234 },
        { name: 'MacBook Pro 14"', w: 3024, h: 1964 },
        { name: 'DCI 4K', w: 4096, h: 2160 },
        { name: 'Cinema 2K', w: 2048, h: 1080 },
        { name: 'Instagram Post', w: 1080, h: 1080 },
        { name: 'Instagram Story', w: 1080, h: 1920 },
        { name: 'Twitter/X Header', w: 1500, h: 500 },
        { name: 'YouTube Thumbnail', w: 1280, h: 720 },
    ];

    // State
    let currentRatio = null;
    let isUpdating = false;

    // Utility: Calculate GCD
    function gcd(a, b) {
        return b === 0 ? a : gcd(b, a % b);
    }

    // Utility: Format ratio
    function formatRatio(w, h) {
        if (!w || !h || w <= 0 || h <= 0) return null;
        
        // Handle decimal ratios (like 2.39:1)
        if (w % 1 !== 0 || h % 1 !== 0) {
            const decimal = w / h;
            if (decimal > 1) {
                return `${decimal.toFixed(2)}:1`;
            } else {
                return `1:${(h / w).toFixed(2)}`;
            }
        }
        
        const divisor = gcd(Math.round(w), Math.round(h));
        return `${Math.round(w / divisor)}:${Math.round(h / divisor)}`;
    }

    // Utility: Calculate decimal
    function calculateDecimal(w, h) {
        if (!w || !h || h === 0) return null;
        return (w / h).toFixed(4);
    }

    // Update ratio calculator
    function updateRatioCalculator() {
        const w = parseFloat(widthInput.value);
        const h = parseFloat(heightInput.value);

        if (w && h && w > 0 && h > 0) {
            const ratio = formatRatio(w, h);
            const decimal = calculateDecimal(w, h);
            
            ratioResult.textContent = ratio;
            decimalResult.textContent = decimal;
            
            currentRatio = w / h;
            
            // Update new dimensions if empty
            if (!newWidthInput.value && !newHeightInput.value) {
                newWidthInput.value = w;
                newHeightInput.value = h;
                updatePreview();
            }
        } else {
            ratioResult.textContent = '—';
            decimalResult.textContent = '—';
        }
    }

    // Update preview rectangle
    function updatePreview() {
        const w = parseFloat(newWidthInput.value) || 0;
        const h = parseFloat(newHeightInput.value) || 0;

        if (w > 0 && h > 0) {
            previewDims.textContent = `${Math.round(w)} × ${Math.round(h)}`;
            
            // Calculate preview size (max 200px width or height)
            const maxSize = 200;
            let pw, ph;
            
            if (w >= h) {
                pw = maxSize;
                ph = (h / w) * maxSize;
            } else {
                ph = maxSize;
                pw = (w / h) * maxSize;
            }
            
            previewRect.style.width = `${Math.max(pw, 20)}px`;
            previewRect.style.height = `${Math.max(ph, 20)}px`;
        } else {
            previewDims.textContent = '— × —';
            previewRect.style.width = '0px';
            previewRect.style.height = '0px';
        }
    }

    // Handle new width input
    function handleNewWidth() {
        if (isUpdating) return;
        
        const w = parseFloat(newWidthInput.value);
        const h = parseFloat(newHeightInput.value);
        
        if (lockRatioCheckbox.checked && currentRatio && w > 0) {
            isUpdating = true;
            newHeightInput.value = Math.round(w / currentRatio);
            isUpdating = false;
        } else if (w > 0 && h > 0) {
            currentRatio = w / h;
        }
        
        updatePreview();
    }

    // Handle new height input
    function handleNewHeight() {
        if (isUpdating) return;
        
        const w = parseFloat(newWidthInput.value);
        const h = parseFloat(newHeightInput.value);
        
        if (lockRatioCheckbox.checked && currentRatio && h > 0) {
            isUpdating = true;
            newWidthInput.value = Math.round(h * currentRatio);
            isUpdating = false;
        } else if (w > 0 && h > 0) {
            currentRatio = w / h;
        }
        
        updatePreview();
    }

    // Apply preset
    function applyPreset(w, h) {
        widthInput.value = w;
        heightInput.value = h;
        newWidthInput.value = w;
        newHeightInput.value = h;
        
        currentRatio = w / h;
        
        updateRatioCalculator();
        updatePreview();
    }

    // Show toast
    function showToast(message) {
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 2000);
    }

    // Copy to clipboard
    async function copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            showToast('Copied to clipboard!');
        } catch (err) {
            // Fallback
            const textarea = document.createElement('textarea');
            textarea.value = text;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            showToast('Copied to clipboard!');
        }
    }

    // Populate resolution list
    function populateResolutions() {
        resolutionList.innerHTML = '';
        
        commonResolutions.forEach(res => {
            const item = document.createElement('div');
            item.className = 'resolution-item';
            
            const ratio = formatRatio(res.w, res.h);
            
            item.innerHTML = `
                <span class="res-name">${res.name}</span>
                <span class="res-ratio">${ratio}</span>
                <span class="res-dims">${res.w}×${res.h}</span>
            `;
            
            item.addEventListener('click', () => {
                applyPreset(res.w, res.h);
            });
            
            resolutionList.appendChild(item);
        });
    }

    // Event Listeners
    widthInput.addEventListener('input', updateRatioCalculator);
    heightInput.addEventListener('input', updateRatioCalculator);
    
    newWidthInput.addEventListener('input', handleNewWidth);
    newHeightInput.addEventListener('input', handleNewHeight);
    
    copyRatioBtn.addEventListener('click', () => {
        const ratio = ratioResult.textContent;
        if (ratio && ratio !== '—') {
            copyToClipboard(ratio);
        }
    });
    
    presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const w = parseFloat(btn.dataset.w);
            const h = parseFloat(btn.dataset.h);
            applyPreset(w, h);
        });
    });

    // Initialize
    populateResolutions();
    
    // Set default values
    widthInput.value = 1920;
    heightInput.value = 1080;
    newWidthInput.value = 1920;
    newHeightInput.value = 1080;
    currentRatio = 1920 / 1080;
    
    updateRatioCalculator();
    updatePreview();
})();
