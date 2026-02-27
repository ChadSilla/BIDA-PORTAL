/** 
 * BIDA Portal - Combined JavaScript
 * Contains all functionality: UI, Accessibility, and Chatbot
 */

// =========================================
// 1. DATE TIME CLOCK
// =========================================

function updateDateTime() {
    const now = new Date();
    const dateOptions = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    const timeOptions = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true };
    const dateStr = now.toLocaleDateString('en-US', dateOptions);
    const timeStr = now.toLocaleTimeString('en-US', timeOptions);
    const dateElement = document.getElementById('currentDate');
    if (dateElement) dateElement.textContent = `${dateStr} • ${timeStr}`;
}
setInterval(updateDateTime, 1000);
updateDateTime();

// =========================================
// 2. UI TOGGLES
// =========================================

function toggleMobileMenu() {
    const mobileMenu = document.getElementById('mobileMenu');
    if (mobileMenu) mobileMenu.classList.toggle('show');
}

function toggleNotifications() {
    const dropdown = document.getElementById('notifDropdown');
    if (dropdown) dropdown.classList.toggle('d-none');
}

function logout() {
    if (confirm('Are you sure you want to logout?')) window.location.href = "landing.html";
}

function markAllAsRead(event) {
    if (event) event.stopPropagation();
    const notifItems = document.querySelectorAll('.notif-item');
    notifItems.forEach(item => {
        item.style.opacity = '0.6';
    });
}

// =========================================
// 3. SERVICE CARD SCROLLING
// =========================================

function scrollServices(direction) {
    const container = document.getElementById('cardsContainer');
    if (container) {
        const scrollAmount = 300;
        container.style.scrollBehavior = 'smooth';
        container.scrollLeft += (direction * scrollAmount);
        setTimeout(() => { container.style.scrollBehavior = 'auto'; }, 500);
    }
}

// =========================================
// 4. CHATBOT LOGIC
// =========================================

function toggleChat() {
    const chat = document.getElementById('chatbot-container');
    if (chat) chat.classList.toggle('chat-open');
}

function botResponse(key) {
    const chatBody = document.getElementById('chat-body');
    let response = "";
    if (key === 'aics') response = "For AICS, prepare: 1. Valid ID, 2. Cert of Indigency, 3. Medical/Funeral Contract.";
    if (key === 'pwd') response = "PWD Apps need a Medical Cert from City Health and 2x2 ID pictures.";
    if (key === 'hours') response = "We are open Monday to Friday, 8:00 AM to 5:00 PM.";

    if (chatBody) {
        const botDiv = document.createElement('div');
        botDiv.className = 'chat-bubble bot';
        botDiv.innerText = response;
        chatBody.appendChild(botDiv);
        chatBody.scrollTop = chatBody.scrollHeight;
    }
}

function sendUserMessage() {
    const input = document.getElementById('chat-input');
    const chatBody = document.getElementById('chat-body');
    if (!input || !chatBody || input.value.trim() === "") return;

    const userDiv = document.createElement('div');
    userDiv.className = 'chat-bubble user';
    userDiv.innerText = input.value;
    chatBody.appendChild(userDiv);
    
    input.value = "";
    setTimeout(() => {
        const botDiv = document.createElement('div');
        botDiv.className = 'chat-bubble bot';
        botDiv.innerText = "Thanks! An agent will respond soon.";
        chatBody.appendChild(botDiv);
        chatBody.scrollTop = chatBody.scrollHeight;
    }, 600);
}

function handleChatKey(e) { if (e.key === 'Enter') sendUserMessage(); }

// =========================================
// 5. INITIALIZATION
// =========================================

document.addEventListener('DOMContentLoaded', () => {
    // Infinite Scroll Logic
    const cardsContainer = document.getElementById('cardsContainer');
    if (cardsContainer) {
        const cards = Array.from(cardsContainer.children);
        cards.forEach(card => cardsContainer.appendChild(card.cloneNode(true)));
        cardsContainer.addEventListener('scroll', () => {
            const halfWidth = cardsContainer.scrollWidth / 2;
            if (cardsContainer.scrollLeft >= halfWidth) cardsContainer.scrollLeft -= halfWidth;
            else if (cardsContainer.scrollLeft <= 0) cardsContainer.scrollLeft = halfWidth;
        });
    }

    // Scroll Spy
    const mainContainer = document.getElementById('main-container');
    if (mainContainer) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');
                    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active-link'));
                    const active = document.querySelector(`.nav-link[href="#${id}"]`);
                    if (active) active.classList.add('active-link');
                }
            });
        }, { root: mainContainer, threshold: 0.5 });
        document.querySelectorAll('.page-section').forEach(s => observer.observe(s));
    }
    
    // Load Accessibility Settings
    loadSettings();
    initializeEventListeners();
    applyAllSettings();
});

// =========================================
// 6. ACCESSIBILITY - EVENT LISTENERS
// =========================================

function initializeEventListeners() {
    // Tab Navigation
    const navItems = document.querySelectorAll('.settings-nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const tabId = this.getAttribute('data-tab');
            switchTab(tabId);
        });
    });

    // Font Scale Slider
    const fontScale = document.getElementById('fontScale');
    if (fontScale) {
        fontScale.addEventListener('input', function() {
            const value = this.value;
            const valueEl = document.getElementById('fontScaleValue');
            if (valueEl) valueEl.textContent = value + '%';
            setFontScale(value / 100);
            saveSetting('fontScale', value);
        });
    }

    // Line Height Slider
    const lineHeight = document.getElementById('lineHeight');
    if (lineHeight) {
        lineHeight.addEventListener('input', function() {
            const value = this.value;
            const valueEl = document.getElementById('lineHeightValue');
            if (valueEl) valueEl.textContent = value;
            setLineHeight(value);
            saveSetting('lineHeight', value);
        });
    }

    // Letter Spacing Slider
    const letterSpacing = document.getElementById('letterSpacing');
    if (letterSpacing) {
        letterSpacing.addEventListener('input', function() {
            const value = this.value;
            const valueEl = document.getElementById('letterSpacingValue');
            if (valueEl) valueEl.textContent = value + 'px';
            setLetterSpacing(value);
            saveSetting('letterSpacing', value);
        });
    }
}

// =========================================
// 7. ACCESSIBILITY - TAB NAVIGATION
// =========================================

function switchTab(tabId) {
    document.querySelectorAll('.settings-nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-tab') === tabId) {
            item.classList.add('active');
        }
    });

    document.querySelectorAll('.settings-section').forEach(section => {
        section.classList.remove('active');
    });
    const targetSection = document.getElementById(tabId);
    if (targetSection) targetSection.classList.add('active');
}

// =========================================
// 8. ACCESSIBILITY - VISUAL SETTINGS
// =========================================

function setFontScale(scale) {
    document.documentElement.style.setProperty('--font-scale', scale);
    updatePreview('fontSize', scale + 'rem');
}

function setLineHeight(height) {
    document.documentElement.style.setProperty('--line-height', height);
    updatePreview('lineHeight', height);
}

function setLetterSpacing(spacing) {
    document.documentElement.style.setProperty('--letter-spacing', spacing + 'px');
    updatePreview('letterSpacing', spacing + 'px');
}

function setContrastMode(mode) {
    document.body.classList.remove('contrast-high', 'contrast-grayscale');
    
    if (mode === 'high') {
        document.body.classList.add('contrast-high');
    } else if (mode === 'grayscale') {
        document.body.classList.add('contrast-grayscale');
    }

    document.querySelectorAll('.contrast-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-contrast') === mode) {
            btn.classList.add('active');
        }
    });

    saveSetting('contrastMode', mode);
    updatePreview('contrast', mode);
}

// =========================================
// 9. ACCESSIBILITY - AUDIO & SCREEN READER
// =========================================

function toggleAriaLabels() {
    const el = document.getElementById('ariaLabels');
    if (!el) return;
    
    const enabled = el.checked;
    if (enabled) {
        document.body.classList.add('aria-labels');
    } else {
        document.body.classList.remove('aria-labels');
    }
    saveSetting('ariaLabels', enabled);
    playAudioFeedback(enabled);
}

function testTTS() {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance('Hello! This is a test of the text to speech feature.');
        utterance.rate = 0.9;
        window.speechSynthesis.speak(utterance);
        showNotification('Playing test voice...', 'success');
    } else {
        showNotification('Text-to-Speech is not supported in your browser', 'error');
    }
}

function toggleAudioCues() {
    const el = document.getElementById('audioCues');
    if (!el) return;
    
    const enabled = el.checked;
    saveSetting('audioCues', enabled);
    if (enabled) playAudioFeedback(true);
}

// =========================================
// TEXT-TO-SPEECH (TTS) WITH HOVER
// =========================================

let ttsEnabled = false;
let ttsHoverElements = [];

function toggleTextToSpeech() {
    const el = document.getElementById('textToSpeech');
    if (!el) return;
    
    ttsEnabled = el.checked;
    saveSetting('textToSpeech', ttsEnabled);
    
    if (ttsEnabled) {
        enableHoverTTS();
        showNotification('Text-to-Speech enabled. Hover over any text to hear it read aloud.', 'success');
    } else {
        disableHoverTTS();
        showNotification('Text-to-Speech disabled.', 'success');
    }
    
    playAudioFeedback(ttsEnabled);
}

function enableHoverTTS() {
    // Add mouseover event listeners to all text-containing elements
    const textElements = document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, li, td, th, span, a, label, button, .nav-link, .glass-card, .notif-item, .setting-desc, .setting-info');
    
    textElements.forEach(element => {
        // Skip settings controls and interactive elements
        if (element.closest('.toggle-switch') || element.closest('.slider-container') || element.closest('input') || element.closest('button')) {
            return;
        }
        
        const handler = function(e) {
            // Get text content, excluding child element text
            let text = '';
            
            // For links, get the text
            if (this.tagName === 'A') {
                text = this.textContent.trim();
            } 
            // For elements with text, get direct text content
            else {
                text = this.innerText || this.textContent || '';
            }
            
            // Clean up text - remove extra whitespace
            text = text.replace(/\s+/g, ' ').trim();
            
            // Only speak if there's meaningful text
            if (text.length > 2 && text.length < 500) {
                speakText(text);
            }
        };
        
        element.addEventListener('mouseover', handler);
        ttsHoverElements.push({ element: element, handler: handler });
    });
}

function disableHoverTTS() {
    // Remove all hover event listeners
    ttsHoverElements.forEach(item => {
        item.element.removeEventListener('mouseover', item.handler);
    });
    ttsHoverElements = [];
    
    // Stop any ongoing speech
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
    }
}

function speakText(text) {
    if (!('speechSynthesis' in window)) {
        console.log('Text-to-Speech not supported');
        return;
    }
    
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;
    
    // Try to get a good voice
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
        // Prefer English voices
        const englishVoice = voices.find(v => v.lang.startsWith('en'));
        if (englishVoice) {
            utterance.voice = englishVoice;
        }
    }
    
    window.speechSynthesis.speak(utterance);
}

// Load voices (needed for some browsers)
if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = function() {
        window.speechSynthesis.getVoices();
    };
}

// =========================================
// 10. ACCESSIBILITY - NAVIGATION SETTINGS
// =========================================

function toggleFocusIndicator() {
    const el = document.getElementById('focusIndicator');
    if (!el) return;
    
    const enabled = el.checked;
    if (enabled) {
        document.body.classList.add('focus-indicator');
    } else {
        document.body.classList.remove('focus-indicator');
    }
    saveSetting('focusIndicator', enabled);
    playAudioFeedback(enabled);
}

function toggleClickAssistance() {
    const el = document.getElementById('clickAssistance');
    if (!el) return;
    
    const enabled = el.checked;
    if (enabled) {
        document.body.classList.add('click-assistance');
    } else {
        document.body.classList.remove('click-assistance');
    }
    saveSetting('clickAssistance', enabled);
    playAudioFeedback(enabled);
}

// =========================================
// 11. ACCESSIBILITY - SYSTEM & COGNITIVE
// =========================================

function toggleExtendedTimeout() {
    const el = document.getElementById('extendedTimeout');
    if (!el) return;
    
    const enabled = el.checked;
    saveSetting('extendedTimeout', enabled);
    if (enabled) {
        showNotification('Session timeout extended to 20 minutes', 'success');
    }
    playAudioFeedback(enabled);
}

function toggleGuidedHelp() {
    const el = document.getElementById('guidedHelp');
    if (!el) return;
    
    const enabled = el.checked;
    if (enabled) {
        document.body.classList.add('guided-help');
    } else {
        document.body.classList.remove('guided-help');
    }
    saveSetting('guidedHelp', enabled);
    playAudioFeedback(enabled);
}

// =========================================
// 12. ACCESSIBILITY - AUDIO FEEDBACK
// =========================================

function playAudioFeedback(success) {
    const audioCuesEnabled = localStorage.getItem('audioCues') === 'true';
    if (!audioCuesEnabled) return;
    
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = success ? 800 : 300;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
    } catch (e) {
        console.log('Audio feedback not available');
    }
}

// =========================================
// 13. ACCESSIBILITY - LOCAL STORAGE
// =========================================

function saveSetting(key, value) {
    localStorage.setItem(key, value);
}

function loadSettings() {
    // Font Scale
    const fontScale = localStorage.getItem('fontScale');
    if (fontScale) {
        const fontScaleEl = document.getElementById('fontScale');
        const fontScaleValueEl = document.getElementById('fontScaleValue');
        if (fontScaleEl) fontScaleEl.value = fontScale;
        if (fontScaleValueEl) fontScaleValueEl.textContent = fontScale + '%';
        setFontScale(fontScale / 100);
    }

    // Line Height
    const lineHeight = localStorage.getItem('lineHeight');
    if (lineHeight) {
        const lineHeightEl = document.getElementById('lineHeight');
        const lineHeightValueEl = document.getElementById('lineHeightValue');
        if (lineHeightEl) lineHeightEl.value = lineHeight;
        if (lineHeightValueEl) lineHeightValueEl.textContent = lineHeight;
        setLineHeight(lineHeight);
    }

    // Letter Spacing
    const letterSpacing = localStorage.getItem('letterSpacing');
    if (letterSpacing) {
        const letterSpacingEl = document.getElementById('letterSpacing');
        const letterSpacingValueEl = document.getElementById('letterSpacingValue');
        if (letterSpacingEl) letterSpacingEl.value = letterSpacing;
        if (letterSpacingValueEl) letterSpacingValueEl.textContent = letterSpacing + 'px';
        setLetterSpacing(letterSpacing);
    }

    // Contrast Mode
    const contrastMode = localStorage.getItem('contrastMode');
    if (contrastMode) setContrastMode(contrastMode);

    // ARIA Labels
    const ariaLabels = localStorage.getItem('ariaLabels') === 'true';
    const ariaLabelsEl = document.getElementById('ariaLabels');
    if (ariaLabelsEl) ariaLabelsEl.checked = ariaLabels;
    if (ariaLabels) document.body.classList.add('aria-labels');

    // Audio Cues
    const audioCues = localStorage.getItem('audioCues') === 'true';
    const audioCuesEl = document.getElementById('audioCues');
    if (audioCuesEl) audioCuesEl.checked = audioCues;

    // Focus Indicator
    const focusIndicator = localStorage.getItem('focusIndicator') === 'true';
    const focusIndicatorEl = document.getElementById('focusIndicator');
    if (focusIndicatorEl) focusIndicatorEl.checked = focusIndicator;
    if (focusIndicator) document.body.classList.add('focus-indicator');

    // Click Assistance
    const clickAssistance = localStorage.getItem('clickAssistance') === 'true';
    const clickAssistanceEl = document.getElementById('clickAssistance');
    if (clickAssistanceEl) clickAssistanceEl.checked = clickAssistance;
    if (clickAssistance) document.body.classList.add('click-assistance');

    // Extended Timeout
    const extendedTimeout = localStorage.getItem('extendedTimeout') === 'true';
    const extendedTimeoutEl = document.getElementById('extendedTimeout');
    if (extendedTimeoutEl) extendedTimeoutEl.checked = extendedTimeout;

    // Guided Help
    const guidedHelp = localStorage.getItem('guidedHelp') === 'true';
    const guidedHelpEl = document.getElementById('guidedHelp');
    if (guidedHelpEl) guidedHelpEl.checked = guidedHelp;
    if (guidedHelp) document.body.classList.add('guided-help');
}

function applyAllSettings() {
    loadSettings();
}

// =========================================
// 14. ACCESSIBILITY - RESET
// =========================================

function resetAllSettings() {
    if (confirm('Are you sure you want to reset all accessibility settings to default?')) {
        const keys = ['fontScale', 'lineHeight', 'letterSpacing', 'contrastMode', 
                     'ariaLabels', 'audioCues', 'focusIndicator', 'clickAssistance', 
                     'extendedTimeout', 'guidedHelp'];
        
        keys.forEach(key => localStorage.removeItem(key));

        const fontScaleEl = document.getElementById('fontScale');
        const fontScaleValueEl = document.getElementById('fontScaleValue');
        if (fontScaleEl) fontScaleEl.value = 100;
        if (fontScaleValueEl) fontScaleValueEl.textContent = '100%';
        
        const lineHeightEl = document.getElementById('lineHeight');
        const lineHeightValueEl = document.getElementById('lineHeightValue');
        if (lineHeightEl) lineHeightEl.value = 1.5;
        if (lineHeightValueEl) lineHeightValueEl.textContent = '1.5';
        
        const letterSpacingEl = document.getElementById('letterSpacing');
        const letterSpacingValueEl = document.getElementById('letterSpacingValue');
        if (letterSpacingEl) letterSpacingEl.value = 0;
        if (letterSpacingValueEl) letterSpacingValueEl.textContent = '0px';
        
        const toggleIds = ['ariaLabels', 'audioCues', 'focusIndicator', 'clickAssistance', 'extendedTimeout', 'guidedHelp'];
        toggleIds.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.checked = false;
        });

        setContrastMode('default');

        document.body.classList.remove('contrast-high', 'contrast-grayscale', 'focus-indicator', 
                                      'click-assistance', 'guided-help', 'aria-labels');

        document.documentElement.style.setProperty('--font-scale', 1);
        document.documentElement.style.setProperty('--line-height', 1.5);
        document.documentElement.style.setProperty('--letter-spacing', '0px');

        playAudioFeedback(true);
        showNotification('All settings have been reset to default', 'success');
    }
}

// =========================================
// 15. ACCESSIBILITY - PREVIEW & NOTIFICATIONS
// =========================================

function updatePreview(property, value) {
    const previewContent = document.querySelector('.preview-content');
    if (!previewContent) return;

    const title = previewContent.querySelector('.preview-title');
    const text = previewContent.querySelector('.preview-text');
    const btn = previewContent.querySelector('.preview-btn');

    if (property === 'fontSize' && title && text && btn) {
        title.style.fontSize = value;
        text.style.fontSize = `calc(1rem * ${parseFloat(value)})`;
        btn.style.fontSize = value;
    } else if (property === 'lineHeight' && title && text) {
        title.style.lineHeight = value;
        text.style.lineHeight = value;
    } else if (property === 'letterSpacing' && title && text) {
        title.style.letterSpacing = value;
        text.style.letterSpacing = value;
    } else if (property === 'contrast' && title && text) {
        title.style.backgroundColor = '';
        title.style.color = '';
        text.style.color = '';
        
        if (value === 'high') {
            title.style.backgroundColor = '#000';
            title.style.color = '#ffff00';
            text.style.color = '#ffff00';
        } else if (value === 'grayscale') {
            title.style.filter = 'grayscale(100%)';
            text.style.filter = 'grayscale(100%)';
        }
    }
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type === 'success' ? 'success' : 'danger'} position-fixed`;
    notification.style.cssText = `
        top: 100px;
        right: 20px;
        z-index: 10000;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        animation: slideIn 0.3s ease;
    `;
    
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'} me-2"></i>
        ${message}
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// =========================================
// 16. MODAL FUNCTIONS (Landing Page)
// =========================================

function openLoginModal() {
    const modal = document.getElementById('loginModal');
    if (modal) {
        const bsModal = new bootstrap.Modal(modal);
        bsModal.show();
    }
}
