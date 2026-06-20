// Post types strict separation mapping
const brandPostTypes = {
    ghalya: [
        { value: "teaser", text: "Teaser (تشويق)" },
        { value: "engagement", text: "Engagement (تفاعل)" },
        { value: "recruit", text: "Exhibitors Recruitment (جذب عارضين)" },
        { value: "sales", text: "Sales (مبيعات)" },
        { value: "countdown", text: "Countdown (عد تنازلي)" },
        { value: "announcement", text: "Event Announcement (إعلان الحدث)" }
    ],
    hamees: [
        { value: "sales", text: "Sales (مبيعات)" },
        { value: "awareness", text: "Awareness (وعي بالبراند)" },
        { value: "benefits", text: "Product Benefits (فوائد المنتج)" },
        { value: "trust", text: "Trust Building (بناء الثقة)" },
        { value: "problem_solution", text: "Problem Solution (حل مشكلة)" },
        { value: "new_collection", text: "New Collection (كولكشن جديد)" }
    ]
};

// Global State management
let generatedIdeasArray = [];
let favoriteIdeasArray = JSON.parse(localStorage.getItem('tharwat_favorites')) || [];

// Initialization on load
document.addEventListener("DOMContentLoaded", () => {
    updatePostTypes();
    renderFavorites();
});

// Switch UI tabs smoothly
function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(`${tabId}-tab`).classList.add('active');
    // Find matching button to activate
    const eventTarget = Array.from(document.querySelectorAll('.nav-btn')).find(btn => btn.getAttribute('onclick').includes(tabId));
    if (eventTarget) eventTarget.classList.add('active');
}

// Dynamically populates post types drop-down ensuring complete brand isolation
function updatePostTypes() {
    const brand = document.getElementById("brand-select").value;
    const postTypeSelect = document.getElementById("post-type-select");
    postTypeSelect.innerHTML = "";
    
    brandPostTypes[brand].forEach(type => {
        const option = document.createElement("option");
        option.value = type.value;
        option.textContent = type.text;
        postTypeSelect.appendChild(option);
    });
}

// Randomizer utility
function getRandomElement(array) {
    return array[Math.floor(Math.random() * array.length)];
}

// Core generation processor logic
function compileSingleIdea() {
    const brandKey = document.getElementById("brand-select").value;
    const postTypeVal = document.getElementById("post-type-select").value;
    const postTypeText = document.getElementById("post-type-select").options[document.getElementById("post-type-select").selectedIndex].text;
    
    // Read input field constraints
    const eventName = document.getElementById("event-name").value.trim() || "غير محدد";
    const eventDate = document.getElementById("event-date").value.trim() || "غير محدد";
    const eventLocation = document.getElementById("event-location").value.trim() || "غير محدد";
    const phoneNumber = document.getElementById("phone-number").value.trim() || "غير محدد";
    const marketingGoal = document.getElementById("marketing-goal").value.trim() || "توليد محتوى احترافي مبيعاتي";
    const targetAudience = document.getElementById("target-audience").value.trim() || "الجمهور المستهدف المهتم بالجودة";
    const additionalNotes = document.getElementById("additional-notes").value.trim() || "لا توجد ملاحظات إضافية";

    const dataBlock = ideasDatabase[brandKey];
    
    // Pick unique randomized components locally
    const headline = getRandomElement(dataBlock.headlines);
    const subheadline = getRandomElement(ideasDatabase.subheadlines[brandKey]);
    const cta = getRandomElement(ideasDatabase.ctaVariations[brandKey]);
    const visualConcept = getRandomElement(dataBlock.visualConcepts);
    const layoutDirection = getRandomElement(ideasDatabase.layouts);
    const designNote = getRandomElement(ideasDatabase.designNotes[brandKey]);
    const colorPalette = getRandomElement(ideasDatabase.colorPalettes);

    // Dynamic ID calculation
    const ideaId = 'idea_' + Date.now() + '_' + Math.floor(Math.random() * 1000);

    // Directly instruct image AI engine bypassing meta explanations
    const aiPromptText = `Generate the final image. Do not explain. Do not give marketing advice. Create a finished professional poster. 1080x1080 pixels. Advertising agency quality. Ultra realistic. Professional typography. High-end commercial design. No AI-looking design. No cartoon style. No fake people. No low-quality graphics. Commercial photography style. Brand Context: ${dataBlock.stylePersona}. Creative Visual Composition Concept: ${visualConcept} Layout framing rules: ${layoutDirection}. Specific Color Scheme Rules: Use a palette inspired by [${colorPalette.name}] which incorporates colors: ${colorPalette.colors.join(', ')} (${colorPalette.desc}). Graphic design production context variables: Campaign context title is "${eventName}", Schedule parameter: "${eventDate}", Place: "${eventLocation}", Contact reference line: "${phoneNumber}". Contextual design override objectives: Target focus is ${targetAudience} to achieve ${marketingGoal}. Explicit production constraints: Finished premium asset, cinematic color grading, flawless texture rendering, highly optimized commercial design standard. Final advertising layout poster ready for social media deployment.`;

    return {
        id: ideaId,
        brandKey: brandKey,
        brandName: dataBlock.brandName,
        badgeClass: dataBlock.badgeClass,
        postTypeText: postTypeText,
        eventName: eventName,
        eventDate: eventDate,
        eventLocation: eventLocation,
        phoneNumber: phoneNumber,
        marketingGoal: marketingGoal,
        targetAudience: targetAudience,
        additionalNotes: additionalNotes,
        headline: headline,
        subheadline: subheadline,
        cta: cta,
        visualConcept: visualConcept,
        layoutDirection: layoutDirection,
        colorPalette: colorPalette,
        designNote: designNote,
        aiPrompt: aiPromptText
    };
}

// Single layout card generation
function generateIdea() {
    const ideaObj = compileSingleIdea();
    
    // Prepend to current screen tracking state
    generatedIdeasArray.unshift(ideaObj);
    logHistory(ideaObj);
    
    renderResults();
}

// Batch generation capability
function generateMultipleIdeas(count) {
    for (let i = 0; i < count; i++) {
        const ideaObj = compileSingleIdea();
        generatedIdeasArray.unshift(ideaObj);
        logHistory(ideaObj);
    }
    renderResults();
}

// Standardized HTML template factory for dynamic layouts
function createIdeaCardHtml(idea, isFavoriteView = false) {
    const isSaved = favoriteIdeasArray.some(f => f.id === idea.id);
    const favButtonHtml = isSaved 
        ? `<button class="btn btn-danger btn-small" onclick="removeFromFavorites('${idea.id}')">❤️ إزالة من المفضلة</button>`
        : `<button class="btn btn-secondary btn-small" onclick="saveToFavorites('${encodeURIComponent(JSON.stringify(idea))}')">⭐ حفظ في المفضلة</button>`;

    // Build visual dynamic colors
    let colorBubbles = idea.colorPalette.colors.map(c => `<div class="color-bubble" style="background-color: ${c};" title="${c}"></div>`).join('');

    return `
        <div class="idea-card" id="card_${idea.id}">
            <div class="idea-card-header">
                <div class="badge-group">
                    <span class="badge ${idea.badgeClass}">${idea.brandName}</span>
                    <span class="badge badge-type">${idea.postTypeText}</span>
                </div>
                <div class="card-actions">
                    ${favButtonHtml}
                </div>
            </div>

            <div class="idea-grid">
                <div class="meta-block">
                    <h3>العنوان الرئيسي (Headline)</h3>
                    <p>${idea.headline}</p>
                </div>
                <div class="meta-block">
                    <h3>العنوان الفرعي (Subheadline)</h3>
                    <p style="font-size: 0.95rem; font-weight: normal; color: var(--text-secondary);">${idea.subheadline}</p>
                </div>
                <div class="meta-block">
                    <h3>الدعوة لاتخاذ إجراء (CTA)</h3>
                    <p style="color: var(--gold-color); font-size: 1rem;">${idea.cta}</p>
                </div>
                <div class="meta-block">
                    <h3>المفهوم البصري المقترح (Visual Concept)</h3>
                    <p style="font-size: 0.95rem; font-weight: normal;">${idea.visualConcept}</p>
                </div>
                <div class="meta-block">
                    <h3>لوحة الألوان المتناسقة (Color Palette)</h3>
                    <p style="font-size: 0.9rem; color: var(--text-secondary);">${idea.colorPalette.name}</p>
                    <div class="color-swatch-container">${colorBubbles}</div>
                </div>
                <div class="meta-block">
                    <h3>توجيهات توزيع الهيكل (Layout)</h3>
                    <p style="font-size: 0.95rem; font-weight: normal;">${idea.layoutDirection}</p>
                </div>
                <div class="meta-block" style="grid-column: 1 / -1;">
                    <h3>ملاحظات المصمم وتفاصيل التخصيص الإعلاني</h3>
                    <p style="font-size: 0.9rem; font-weight: normal; color: #a7f3d0;"><strong>توجيه الهوية:</strong> ${idea.designNote}</p>
                    <p style="font-size: 0.85rem; font-weight: normal; color: var(--text-secondary); margin-top: 0.5rem;">
                        <strong>بيانات الحملة المدمجة:</strong> الحدث: ${idea.eventName} | التاريخ: ${idea.eventDate} | الموقع: ${idea.eventLocation} | التواصل: ${idea.phoneNumber} | الهدف: ${idea.marketingGoal}
                    </p>
                </div>
            </div>

            <div class="prompt-block">
                <div class="prompt-block-header">
                    <h3>🤖 توجيه هندسة الأوامر للذكاء الاصطناعي (AI Image Prompt)</h3>
                    <div style="display:flex; gap:0.5rem;">
                        <button class="btn btn-primary btn-small" onclick="copyPrompt('prompt_${idea.id}')">📋 نسخ الموجه</button>
                        <button class="btn btn-secondary btn-small" onclick="exportPromptAsFile('${encodeURIComponent(idea.aiPrompt)}')">💾 تصدير كملف txt</button>
                    </div>
                </div>
                <textarea id="prompt_${idea.id}" class="prompt-textarea" rows="5" readonly>${idea.aiPrompt}</textarea>
            </div>
        </div>
    `;
}

// Render dynamic elements to interface screen
function renderResults() {
    const container = document.getElementById("results-container");
    if (generatedIdeasArray.length === 0) {
        container.innerHTML = `<p class="empty-message">لا توجد أفكار تم توليدها حتى الآن، اضغط أزرار التوليد بالاعلى.</p>`;
        return;
    }
    container.innerHTML = generatedIdeasArray.map(idea => createIdeaCardHtml(idea)).join('');
}

// Copy prompt clipboard utility engine
function copyPrompt(textareaId) {
    const textarea = document.getElementById(textareaId);
    textarea.select();
    textarea.setSelectionRange(0, 99999); /* For mobile devices */
    navigator.clipboard.writeText(textarea.value).then(() => {
        showToast();
    });
}

// Custom Toast Trigger
function showToast() {
    const toast = document.getElementById("toast");
    toast.classList.add("show");
    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// Download pure text files utility natively
function exportPromptAsFile(encodedPrompt) {
    const text = decodeURIComponent(encodedPrompt);
    const element = document.createElement("a");
    const file = new Blob([text], {type: 'text/plain;charset=utf-8'});
    element.href = URL.createObjectURL(file);
    element.download = `tharwat-gpt-prompt-${Date.now()}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

// LocalStorage interactions processing state
function saveToFavorites(encodedIdeaJson) {
    const idea = JSON.parse(decodeURIComponent(encodedIdeaJson));
    if (!favoriteIdeasArray.some(f => f.id === idea.id)) {
        favoriteIdeasArray.push(idea);
        localStorage.setItem('tharwat_favorites', JSON.stringify(favoriteIdeasArray));
        renderFavorites();
        // Rerender main dashboard to dynamic buttons swap sync
        renderResults();
    }
}

function removeFromFavorites(ideaId) {
    favoriteIdeasArray = favoriteIdeasArray.filter(f => f.id !== ideaId);
    localStorage.setItem('tharwat_favorites', JSON.stringify(favoriteIdeasArray));
    renderFavorites();
    renderResults();
}

function renderFavorites() {
    const container = document.getElementById("favorites-container");
    if (favoriteIdeasArray.length === 0) {
        container.innerHTML = `<p class="empty-message">لا توجد أفكار محفوظة في المفضلة حالياً.</p>`;
        return;
    }
    container.innerHTML = favoriteIdeasArray.map(idea => createIdeaCardHtml(idea, true)).join('');
}

// Tracking Session History Manager logs state natively
let historyLogArray = [];
function logHistory(ideaObj) {
    historyLogArray.unshift(ideaObj);
    const container = document.getElementById("history-container");
    container.innerHTML = historyLogArray.map(idea => `
        <div class="idea-card" style="padding:1rem; border-color: #1e293b;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <div>
                    <strong style="color:var(--accent-color);">${idea.brandName}</strong> - <span>${idea.postTypeText}</span>
                    <p style="font-size:0.85rem; color:var(--text-secondary); margin-top:0.25rem;">العنوان: ${idea.headline.substring(0, 60)}...</p>
                </div>
                <button class="btn btn-secondary btn-small" onclick="restoreFromHistory('${idea.id}')">👀 استعراض الفكرة</button>
            </div>
        </div>
    `).join('');
}

function restoreFromHistory(ideaId) {
    const matchedIdea = historyLogArray.find(item => item.id === ideaId);
    if (matchedIdea) {
        // Move to current dashboard container front view array tracking
        if (!generatedIdeasArray.some(g => g.id === ideaId)) {
            generatedIdeasArray.unshift(matchedIdea);
        }
        switchTab('generator');
        renderResults();
        // Smoothly jump scrolling down straight into designated target element structure card layout view context anchor framework
        document.getElementById(`card_${ideaId}`).scrollIntoView({ behavior: 'smooth' });
    }
}