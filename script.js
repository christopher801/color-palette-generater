// ========== STATE ==========
let currentPalette = [];
let lockedColors = [false, false, false, false, false];
let savedPalettes = JSON.parse(localStorage.getItem('colorPalettes')) || [];

// ========== DOM ELEMENTS ==========
const paletteEl = document.getElementById('palette');
const generateBtn = document.getElementById('generateBtn');
const saveBtn = document.getElementById('saveBtn');
const clearSavedBtn = document.getElementById('clearSavedBtn');
const savedPalettesEl = document.getElementById('savedPalettes');
const infoPanel = document.getElementById('infoPanel');

// ========== GENERATE PALETTE ==========
function generatePalette() {
    currentPalette = currentPalette.map((color, index) => {
        if (lockedColors[index]) {
            return color;
        }
        return generateRandomColor();
    });
    
    // Fill remaining if empty
    while (currentPalette.length < 5) {
        currentPalette.push(generateRandomColor());
    }
    
    displayPalette();
}

function generateRandomColor() {
    const hue = Math.floor(Math.random() * 360);
    const saturation = Math.floor(Math.random() * 30) + 60; // 60-90%
    const lightness = Math.floor(Math.random() * 30) + 40; // 40-70%
    return hslToHex(hue, saturation, lightness);
}

function hslToHex(h, s, l) {
    s /= 100;
    l /= 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    
    if (0 <= h && h < 60) {
        r = c; g = x; b = 0;
    } else if (60 <= h && h < 120) {
        r = x; g = c; b = 0;
    } else if (120 <= h && h < 180) {
        r = 0; g = c; b = x;
    } else if (180 <= h && h < 240) {
        r = 0; g = x; b = c;
    } else if (240 <= h && h < 300) {
        r = x; g = 0; b = c;
    } else if (300 <= h && h < 360) {
        r = c; g = 0; b = x;
    }
    
    r = Math.round((r + m) * 255);
    g = Math.round((g + m) * 255);
    b = Math.round((b + m) * 255);
    
    return '#' + [r, g, b].map(x => {
        const hex = x.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    }).join('');
}

// ========== DISPLAY PALETTE ==========
function displayPalette() {
    paletteEl.innerHTML = '';
    
    currentPalette.forEach((color, index) => {
        const colorBox = document.createElement('div');
        colorBox.className = 'color-box';
        colorBox.style.background = color;
        
        colorBox.innerHTML = `
            <button class="lock-btn ${lockedColors[index] ? 'locked' : ''}" data-index="${index}">
                ${lockedColors[index] ? '🔒' : '🔓'}
            </button>
            <div class="color-code">${color.toUpperCase()}</div>
        `;
        
        // Click to copy
        colorBox.addEventListener('click', (e) => {
            if (!e.target.classList.contains('lock-btn')) {
                copyToClipboard(color);
                showColorInfo(color);
            }
        });
        
        // Lock button
        const lockBtn = colorBox.querySelector('.lock-btn');
        lockBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleLock(index);
        });
        
        paletteEl.appendChild(colorBox);
    });
}

// ========== LOCK/UNLOCK ==========
function toggleLock(index) {
    lockedColors[index] = !lockedColors[index];
    displayPalette();
}

// ========== SHOW COLOR INFO ==========
function showColorInfo(hex) {
    const rgb = hexToRgb(hex);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    
    infoPanel.innerHTML = `
        <div class="info-content">
            <h3>Koulè Seleksyone</h3>
            <div class="color-details">
                <div class="detail-item">
                    <div class="detail-label">HEX</div>
                    <div class="detail-value">${hex.toUpperCase()}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">RGB</div>
                    <div class="detail-value">rgb(${rgb.r}, ${rgb.g}, ${rgb.b})</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">HSL</div>
                    <div class="detail-value">hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)</div>
                </div>
            </div>
        </div>
    `;
}

// ========== COLOR CONVERSIONS ==========
function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}

function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;
    
    if (max === min) {
        h = s = 0;
    } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        
        switch (max) {
            case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
            case g: h = ((b - r) / d + 2) / 6; break;
            case b: h = ((r - g) / d + 4) / 6; break;
        }
    }
    
    return {
        h: Math.round(h * 360),
        s: Math.round(s * 100),
        l: Math.round(l * 100)
    };
}

// ========== COPY TO CLIPBOARD ==========
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast(`${text.toUpperCase()} kopye! ✅`);
    });
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 2000);
}

// ========== SAVE PALETTE ==========
saveBtn.addEventListener('click', () => {
    if (savedPalettes.length >= 10) {
        alert('Ou gen 10 palèt deja. Efase youn pou sove nouvo.');
        return;
    }
    
    savedPalettes.unshift([...currentPalette]);
    localStorage.setItem('colorPalettes', JSON.stringify(savedPalettes));
    displaySavedPalettes();
    showToast('Palèt sove! 💾');
});

// ========== DISPLAY SAVED ==========
function displaySavedPalettes() {
    if (savedPalettes.length === 0) {
        savedPalettesEl.innerHTML = '<p class="no-saved">Pa gen palèt sove ankò</p>';
        return;
    }
    
    savedPalettesEl.innerHTML = savedPalettes.map((palette, index) => `
        <div class="saved-palette">
            ${palette.map(color => `
                <div class="saved-color" style="background: ${color}" 
                     onclick="copyToClipboard('${color}')">
                    <div class="saved-color-code">${color.toUpperCase()}</div>
                </div>
            `).join('')}
            <button class="delete-palette" onclick="deletePalette(${index})">
                🗑️
            </button>
        </div>
    `).join('');
}

// ========== DELETE PALETTE ==========
function deletePalette(index) {
    savedPalettes.splice(index, 1);
    localStorage.setItem('colorPalettes', JSON.stringify(savedPalettes));
    displaySavedPalettes();
    showToast('Palèt efase! 🗑️');
}

// ========== CLEAR ALL ==========
clearSavedBtn.addEventListener('click', () => {
    if (confirm('Efase tout palèt sove yo?')) {
        savedPalettes = [];
        localStorage.removeItem('colorPalettes');
        displaySavedPalettes();
        showToast('Tout palèt efase! 🗑️');
    }
});

// ========== EVENTS ==========
generateBtn.addEventListener('click', generatePalette);

// Spacebar to generate
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        generatePalette();
    }
});

// ========== INIT ==========
generatePalette();
displaySavedPalettes();