// AI Studio Helpers: "Delete from here" + "Clear chat" + "Search text" + "Go to top" + "Auto-delete thoughts"
(() => {
    'use strict';

    const MENU_BTN_ID = 'custom-delete-from-here-btn';
    const CLEAR_CHAT_BTN_ID = 'custom-clear-chat-btn';
    const SEARCH_BTN_ID = 'custom-chat-search-btn';
    const SEARCH_PANEL_ID = 'custom-chat-search-panel';
    const SEARCH_STYLE_ID = 'custom-chat-search-style';
    const GO_TOP_BTN_ID = 'custom-go-to-top-btn';
    const TOOLBAR_STYLE_ID = 'custom-toolbar-buttons-style';

    const AUTO_DELETE_ROW_ID = 'custom-auto-delete-thoughts-row';
    const AUTO_DELETE_STYLE_ID = 'custom-auto-delete-thoughts-style';
    const AUTO_DELETE_STORAGE_KEY = 'custom-aistudio-auto-delete-thoughts';
    const HIDDEN_THOUGHT_ATTR = 'data-custom-hidden-thought';

    const SEARCH_MATCH_HIGHLIGHT = 'custom-chat-search-match';
    const SEARCH_ACTIVE_HIGHLIGHT = 'custom-chat-search-active';
    const SEARCH_MARK_ATTR = 'data-custom-search-mark';
    const MAX_SEARCH_MATCHES = 3000;

    const SVG_NS = 'http://www.w3.org/2000/svg';
    const DELETE_SWEEP_SVG_PATH =
        'M15 18v-2h4v2zm0-8V8h7v2zm0 4v-2h6v2zM3 8H2V6h4V4.5h4V6h4v2h-1v9q0 .825-.587 1.413T11 19H5q-.825 0-1.412-.587T3 17zm2 0v9h6V8zm0 0v9z';

    // Selectors (update here if Google changes the UI)
    const SELECTORS = {
        // Delete from here & Clear chat
        turn: 'ms-chat-turn',
        turnOptionsBtn: [
            'ms-chat-turn-options button',
            'ms-turn-actions button.mat-mdc-menu-trigger',
            '.turn-actions button.mat-mdc-menu-trigger'
        ].join(', '),
        menuContent: 'div.mat-mdc-menu-content',
        menuItem: 'button[role="menuitem"], button.mat-mdc-menu-item',
        rawModeMenuItem: [
            'button[data-test-raw-mode]',
            '[data-test-raw-mode]',
            '[data-test-id*="raw-mode" i]',
            '[data-test-id*="raw_mode" i]',
            '[data-test-id*="rawMode"]'
        ].join(', '),
        icon: '.material-symbols-outlined, mat-icon',
        backdrop: '.cdk-overlay-backdrop',

        // Toolbar buttons (Search text & Go to top)
        toolbarRight: 'ms-playground-toolbar .toolbar-right, ms-toolbar .toolbar-right',
        scrollContainer: 'ms-autoscroll-container, ms-virtual-scroll-container, .virtual-scroll-container',
        scrollbarButtons: 'ms-prompt-scrollbar button[aria-controls], ms-items-scrollbar button[aria-controls]',
        toolbarAnchor: [
            'ms-share-button',
            'ms-share-prompt-button',
            'ms-compare-button',
            'ms-new-chat-button',
            'button[data-test-compare]',
            'button[data-test-clear="outside"]',
            'button[aria-label*="Share" i]',
            'button[aria-label*="Compare" i]',
            'button[aria-label*="New chat" i]',
            'button[aria-label*="Clear chat" i]',
            'button[iconname="share"]',
            'button[iconname="ios_share"]',
            'button[iconname="compare_arrows"]',
            'button[iconname="add"]',
            'a[href*="/prompts/new_chat"]',
            '[data-test-id*="share" i]',
            '[data-test-id*="compare" i]',
            '[data-test-id*="new-chat" i]'
        ].join(', '),

        // Auto-delete thoughts (Tools toggle & thought chunks)
        runSettings: 'ms-run-settings, ms-prompt-run-settings',
        settingsGroupHeader: '.settings-group-header',
        settingsItem: '.settings-item',
        toolSwitchItems: [
            '[data-test-id="structuredOutputTooltip"]',
            '[data-test-id="codeExecutionTooltip"]',
            '[data-test-id="functionCallingTooltip"]',
            '[data-test-id="searchAsAToolTooltip"]',
            '[data-test-id="browseAsAToolTooltip"]',
            '[data-test-id*="structuredOutput" i]',
            '[data-test-id*="codeExecution" i]',
            '[data-test-id*="functionCalling" i]',
            '[data-test-id*="searchAsATool" i]',
            '[data-test-id*="browseAsATool" i]',
            '[data-test-id*="urlContext" i]',
            '[data-test-id*="grounding" i]',
            'ms-browse-as-a-tool',
            'ms-url-context'
        ].join(', '),
        thoughtChunk: [
            'ms-thought-chunk',
            'ms-thought-step',
            'ms-thinking-step',
            'ms-thought',
            'ms-thinking',
            '.thoughts-container',
            '.thought-container',
            '.thinking-container',
            '.thought-block',
            'ms-conversation-markdown.scroll-box[class*="thou" i]',
            'ms-conversation-markdown[class*="thought" i]',
            'ms-conversation-markdown[class*="thinking" i]',
            '[data-step-type="thought" i]',
            '[data-type="thought" i]',
            '[class*="thought-step" i]',
            '[class*="thinking-step" i]',
            '[class*="thought-chunk" i]'
        ].join(', '),
        thoughtStepDetail: 'div.step-detail-container, .step-detail-container',
        promptChunk: 'ms-prompt-chunk',
        outputContentChunks: [
            'ms-conversation-markdown',
            'ms-text-chunk',
            'ms-cmark-node',
            'ms-code-block',
            '.markdown-content',
            'markdown-renderer'
        ].join(', '),
        stopBtn: [
            'run-button button.stoppable',
            'run-button button[aria-label*="Stop" i]',
            'button[aria-label="Stop"]',
            'ms-prompt-box button[aria-label*="Stop" i]',
            '.prompt-box-container button[aria-label*="Stop" i]',
            'footer button[aria-label*="Stop" i]'
        ].join(', ')
    };

    const ANCHOR_ICONS = new Set([
        'share',
        'ios_share',
        'compare_arrows',
        'add',
        'add_comment',
        'chat_add_on'
    ]);

    const SEARCH_EXCLUDED_TAGS = new Set([
        'SCRIPT',
        'STYLE',
        'NOSCRIPT',
        'SVG',
        'BUTTON',
        'TEXTAREA',
        'INPUT',
        'SELECT',
        'MAT-ICON',
        'MS-CHAT-TURN-OPTIONS'
    ]);

    const SEARCH_EXCLUDED_SELECTOR = [
        '.material-symbols-outlined',
        '.material-icons',
        '.turn-footer',
        '.actions',
        '.author-label',
        '.cdk-visually-hidden',
        '.sr-only',
        '.visually-hidden',
        '.katex-mathml',
        '.MathJax_Assistive_MathML',
        'ms-thought-chunk mat-expansion-panel-header',
        `[${HIDDEN_THOUGHT_ATTR}="1"]`,
        '[hidden]'
    ].join(', ');

    const THOUGHT_HEADER_TEXT_RE =
        /^(?:thoughts?(?:\s*\([^)]*\))?(?:\s+[\d.<]+\s*(?:s|sec|seconds?|m|min|minutes?))?(?:\s+expand\s+to\s+view\s+model\s+thoughts)?|thinking(?:\s+process)?(?:\s*\.{3}|\s*…)?|thought\s+for\s+.+|show\s+thinking|hide\s+thinking|expand\s+to\s+view\s+model\s+thoughts|思考过程|思考|思路)$/i;

    const THOUGHT_HEADER_CANDIDATE_SELECTOR = [
        'mat-expansion-panel-header',
        '[class*="step-header" i]',
        '[class*="thought-header" i]',
        '[class*="thinking-header" i]',
        'button[aria-expanded]'
    ].join(', ');

    const NON_THOUGHT_MARKDOWN_SELECTOR = [
        'ms-conversation-markdown:not(.scroll-box):not([class*="thou" i])',
        'ms-cmark-node',
        'ms-text-chunk',
        'ms-code-block',
        '.markdown-content',
        'markdown-renderer',
        'pre',
        'code'
    ].join(', ');

    const NON_THOUGHT_STEP_CONTENT_SELECTOR = [
        'ms-function-call-chunk',
        'ms-grounding-sources',
        'ms-search-entry-point',
        'ms-file-chunk',
        'ms-image-chunk',
        '[class*="function-call" i]',
        '[class*="tool-call" i]',
        '[class*="grounding" i]',
        '[class*="code-execution" i]'
    ].join(', ');

    const TURN_CONTENT_BOUNDARY_SELECTOR = [
        'ms-chat-turn',
        '.turn-content',
        '.chat-turn-container',
        '.model-turn-container',
        '.user-turn-container',
        '.message-content',
        '[class*="model-bubble" i]',
        '[class*="turn-container" i]'
    ].join(', ');

    const THOUGHT_OUTPUT_EXCLUDED_SELECTOR = [
        '.material-symbols-outlined',
        '.material-icons',
        '.turn-footer',
        '.actions',
        '.actions-container',
        '.turn-actions',
        '.message-actions',
        '.author-label',
        '.cdk-visually-hidden',
        '.sr-only',
        '.visually-hidden',
        '.katex-mathml',
        '.MathJax_Assistive_MathML',
        '.thinking-shimmer',
        '[class*="thinking-shimmer" i]',
        '.thought-collapsed-text',
        '.status-message',
        '.token-count',
        'mat-progress-spinner',
        'mat-progress-bar',
        'mat-expansion-panel-header',
        '[class*="step-header" i]',
        '[class*="thought-header" i]',
        '[class*="thinking-header" i]',
        'ms-thought-chunk',
        'ms-thought-step',
        'ms-thinking-step',
        'ms-thought',
        'ms-thinking',
        '.thoughts-container',
        '.thought-container',
        '.thinking-container',
        '.thought-block',
        'ms-conversation-markdown.scroll-box[class*="thou" i]',
        'ms-conversation-markdown[class*="thought" i]',
        'ms-conversation-markdown[class*="thinking" i]',
        '[data-step-type="thought" i]',
        '[data-type="thought" i]',
        '[class*="thought-step" i]',
        '[class*="thinking-step" i]',
        '[class*="thought-chunk" i]',
        'ms-function-call-chunk',
        'ms-grounding-sources',
        'ms-search-entry-point',
        'ms-hallucinations-disclaimer',
        `[${HIDDEN_THOUGHT_ATTR}="1"]`,
        '[hidden]'
    ].join(', ');

    const BLOCK_DISPLAY_VALUES = new Set([
        'block',
        'flex',
        'grid',
        'list-item',
        'table',
        'table-row',
        'table-cell',
        'table-caption',
        'flow-root'
    ]);

    const SUPPORTS_CSS_HIGHLIGHT =
        typeof CSS !== 'undefined' && 'highlights' in CSS && typeof Highlight === 'function';

    let lastClickedTurn = null;
    let isDeleting = false;
    let observedToolbar = null;
    let toolbarSyncQueued = false;
    let lastPathname = window.location.pathname;

    // Search state
    let isSearchOpen = false;
    let searchPanel = null;
    let searchInput = null;
    let searchCountEl = null;
    let searchCaseBtn = null;
    let searchPrevBtn = null;
    let searchNextBtn = null;
    let searchCaseSensitive = false;
    let lastSearchQuery = '';
    let lastExecutedQuery = '';
    let lastExecutedCaseSensitive = false;
    let hasExecutedSearch = false;
    let searchMatches = [];
    let searchMatchesTruncated = false;
    let activeMatchIndex = -1;
    let currentNavToken = 0;
    let currentScanToken = 0;
    let isScanningChat = false;
    let isApplyingFallbackMarks = false;
    let fallbackMarks = [];
    let toolbarResizeObserver = null;
    let observedScrollContainer = null;
    let scrollRefreshTimer = null;

    // Virtual-scroll turn cache (persists across search closes within the same chat)
    let turnKeySeq = 0;
    let cachedTurnsByKey = new Map();
    let cachedTurnList = [];
    let hasCompletedFullScan = false;
    let chatCacheDirty = true;
    let lastScrollbarCount = -1;
    let lastDomTurnCount = -1;

    // Auto-delete thoughts state
    let autoDeleteThoughtsEnabled = loadAutoDeleteThoughtsSetting();
    let toolsToggleSyncQueued = false;
    let observedRunSettings = null;
    let autoDeleteScanQueued = false;
    let isAutoDeletingThought = false;
    let routeIgnoreUntil = Date.now() + 1200;
    let lastGenerationTriggerAt = 0;
    let lastUserScrollAt = 0;
    let autoDeleteRetryTimer = null;
    let ignoredHistoricalTurns = new WeakSet();
    let armedThoughtTurns = new WeakSet();
    let handledThoughtTurns = new WeakSet();
    let waitForStreamEndTurns = new WeakSet();
    let thoughtDeleteAttempts = new WeakMap();
    const pendingAutoDeleteTurns = new Set();

    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

    const isVisible = (el) => !!el && el.isConnected && el.getClientRects().length > 0;

    const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    function waitForElement(selector, timeoutMs = 1500) {
        return new Promise((resolve) => {
            const existing = document.querySelector(selector);
            if (existing) return resolve(existing);

            const observer = new MutationObserver(() => {
                const el = document.querySelector(selector);
                if (el) {
                    observer.disconnect();
                    resolve(el);
                }
            });
            observer.observe(document.body, { childList: true, subtree: true });

            setTimeout(() => {
                observer.disconnect();
                resolve(null);
            }, timeoutMs);
        });
    }

    async function waitUntil(fn, timeoutMs = 2000, intervalMs = 50) {
        const start = Date.now();
        while (Date.now() - start < timeoutMs) {
            if (fn()) return true;
            await sleep(intervalMs);
        }
        return false;
    }

    function getLabelTextWithoutIcons(el) {
        if (!el) return '';
        let text = '';
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
            if (node.parentElement && node.parentElement.closest(SELECTORS.icon)) {
                continue;
            }
            text += node.nodeValue;
        }
        return text.replace(/\s+/g, ' ').trim();
    }

    // =========================================================================
    // Feature 1 & 4: Delete from here + Clear chat
    // =========================================================================

    function getMenuItemLabelText(el) {
        return getLabelTextWithoutIcons(el);
    }

    function hasMessagesInCurrentChat() {
        return Boolean(
            document.querySelector(SELECTORS.turn) ||
            document.querySelector(SELECTORS.scrollbarButtons)
        );
    }

    function createDeleteSweepSvg(size = '1em') {
        const svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('width', size);
        svg.setAttribute('height', size);
        svg.setAttribute('fill', 'currentColor');
        svg.setAttribute('aria-hidden', 'true');
        svg.style.width = size;
        svg.style.height = size;
        svg.style.minWidth = size;
        svg.style.minHeight = size;
        svg.style.display = 'block';
        svg.style.flex = 'none';

        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d', DELETE_SWEEP_SVG_PATH);
        svg.appendChild(path);

        return svg;
    }

    async function closeOpenMenus() {
        if (!document.querySelector(SELECTORS.menuContent)) return;

        const backdrops = document.querySelectorAll(SELECTORS.backdrop);
        if (backdrops.length > 0) {
            backdrops[backdrops.length - 1].click();
        } else {
            document.dispatchEvent(
                new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true })
            );
        }

        await waitUntil(() => !document.querySelector(SELECTORS.menuContent), 1000, 15);
    }

    function findNativeDeleteButton(menuEl) {
        const items = menuEl.querySelectorAll(SELECTORS.menuItem);
        for (const item of items) {
            if (item.id === MENU_BTN_ID || item.id === CLEAR_CHAT_BTN_ID) continue;
            const icon = item.querySelector(SELECTORS.icon);
            const iconText = icon ? icon.textContent.trim() : '';
            const fontIcon = icon ? icon.getAttribute('fonticon') : '';
            if (
                icon &&
                (iconText === 'delete' ||
                    iconText === 'delete_outline' ||
                    iconText === 'delete_forever' ||
                    fontIcon === 'delete' ||
                    fontIcon === 'delete_outline')
            ) {
                return item;
            }
            if (/\bDelete\b/i.test(item.textContent)) return item;
        }
        return null;
    }

    function createDeleteFromHereButton(nativeDeleteBtn) {
        const customBtn = nativeDeleteBtn.cloneNode(true);
        customBtn.id = MENU_BTN_ID;
        customBtn.removeAttribute('jsaction');
        customBtn.removeAttribute('jslog');

        const walker = document.createTreeWalker(customBtn, NodeFilter.SHOW_TEXT);
        let replaced = false;
        let node;

        while ((node = walker.nextNode())) {
            if (node.parentElement && node.parentElement.closest(SELECTORS.icon)) {
                continue;
            }
            if (node.nodeValue.trim().length > 0) {
                node.nodeValue = node.nodeValue.replace(/\S[\s\S]*\S|\S/, 'Delete from here');
                replaced = true;
                break;
            }
        }

        if (!replaced) {
            const fallbackSpan = document.createElement('span');
            fallbackSpan.className = 'mat-mdc-menu-item-text';
            fallbackSpan.textContent = 'Delete from here';
            customBtn.appendChild(fallbackSpan);
        }

        customBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const targetTurn = lastClickedTurn;
            lastClickedTurn = null;
            handleDeleteFromHere(targetTurn);
        });

        return customBtn;
    }

    function findRawModeMenuItem(menuEl) {
        if (!menuEl) return null;

        const byAttr = menuEl.querySelector(SELECTORS.rawModeMenuItem);
        if (byAttr && byAttr.id !== CLEAR_CHAT_BTN_ID) {
            return getDirectChild(menuEl, byAttr) || byAttr;
        }

        const candidates = menuEl.querySelectorAll(
            'button[role="menuitem"], button[role="menuitemcheckbox"], button.mat-mdc-menu-item, [role="menuitem"], [role="menuitemcheckbox"], a.mat-mdc-menu-item'
        );
        for (const item of candidates) {
            if (item.id === CLEAR_CHAT_BTN_ID || item.id === MENU_BTN_ID) continue;
            const label = getMenuItemLabelText(item);
            const aria = item.getAttribute('aria-label') || '';
            if (/\bRaw\s*Mode\b/i.test(label) || /\bRaw\s*Mode\b/i.test(aria)) {
                return getDirectChild(menuEl, item) || item;
            }
        }

        for (const child of menuEl.children) {
            if (child.id === CLEAR_CHAT_BTN_ID || child.id === MENU_BTN_ID) continue;
            const label = getMenuItemLabelText(child);
            if (/\bRaw\s*Mode\b/i.test(label)) {
                return child;
            }
        }

        return null;
    }

    function findTemplateMenuButton(menuEl, rawModeAnchor) {
        const items = Array.from(menuEl.querySelectorAll(SELECTORS.menuItem));
        let fallback = null;

        for (const item of items) {
            if (item.id === CLEAR_CHAT_BTN_ID || item.id === MENU_BTN_ID) continue;

            const hasToggle = Boolean(
                item.querySelector('mat-slide-toggle, [role="switch"], .mdc-switch')
            );
            const isCheckbox = item.getAttribute('role') === 'menuitemcheckbox';
            const isRawMode =
                item === rawModeAnchor || (rawModeAnchor && rawModeAnchor.contains(item));
            const isDelete = /\bDelete\b/i.test(getMenuItemLabelText(item));
            const hasExtraChrome = Boolean(
                item.querySelector('[class*="badge" i], [class*="chip" i], kbd, .shortcut')
            );

            if (!hasToggle && !isCheckbox && !isRawMode && !isDelete && !hasExtraChrome) {
                return item;
            }
            if (!fallback && !hasToggle) {
                fallback = item;
            }
        }

        return fallback;
    }

    function createClearChatMenuItem(menuEl, rawModeAnchor) {
        const templateBtn = findTemplateMenuButton(menuEl, rawModeAnchor);
        let customBtn;

        if (templateBtn) {
            customBtn = templateBtn.cloneNode(true);
            customBtn.id = CLEAR_CHAT_BTN_ID;
            customBtn.type = 'button';
            customBtn.dataset.clonedNative = '1';

            const attrsToRemove = [
                'disabled',
                'aria-disabled',
                'aria-checked',
                'aria-expanded',
                'aria-haspopup',
                'aria-controls',
                'aria-describedby',
                'cdk-describedby-host',
                'jsaction',
                'jslog',
                'style'
            ];
            for (const attr of attrsToRemove) {
                customBtn.removeAttribute(attr);
            }
            for (const attr of Array.from(customBtn.attributes)) {
                if (attr.name.startsWith('data-test')) {
                    customBtn.removeAttribute(attr.name);
                }
            }

            customBtn.classList.remove(
                'mat-mdc-menu-item-disabled',
                'mdc-list-item--disabled',
                'cdk-focused',
                'cdk-mouse-focused',
                'cdk-keyboard-focused',
                'cdk-program-focused',
                'active',
                'selected'
            );
            customBtn.setAttribute('role', 'menuitem');

            for (const extra of customBtn.querySelectorAll(
                'mat-slide-toggle, [role="switch"], .mdc-switch, kbd, .shortcut, [class*="badge" i], [class*="chip" i]'
            )) {
                extra.remove();
            }

            const icons = Array.from(customBtn.querySelectorAll(SELECTORS.icon));
            for (let i = 1; i < icons.length; i++) {
                icons[i].remove();
            }

            if (icons.length > 0) {
                const iconEl = icons[0];
                const hadSvg = Boolean(iconEl.querySelector('svg'));
                iconEl.removeAttribute('fonticon');
                iconEl.textContent = '';
                iconEl.style.display = 'inline-flex';
                iconEl.style.alignItems = 'center';
                iconEl.style.justifyContent = 'center';
                iconEl.appendChild(createDeleteSweepSvg(hadSvg ? '100%' : '1em'));
            } else {
                const iconSpan = document.createElement('span');
                iconSpan.className = 'mat-icon';
                iconSpan.setAttribute('aria-hidden', 'true');
                iconSpan.style.display = 'inline-flex';
                iconSpan.style.alignItems = 'center';
                iconSpan.style.justifyContent = 'center';
                iconSpan.style.width = '20px';
                iconSpan.style.height = '20px';
                iconSpan.style.fontSize = '20px';
                iconSpan.style.marginRight = '12px';
                iconSpan.appendChild(createDeleteSweepSvg('1em'));
                customBtn.prepend(iconSpan);
            }

            const walker = document.createTreeWalker(customBtn, NodeFilter.SHOW_TEXT);
            let replaced = false;
            let node;
            while ((node = walker.nextNode())) {
                if (node.parentElement && node.parentElement.closest(SELECTORS.icon)) {
                    continue;
                }
                if (node.nodeValue.trim().length > 0) {
                    if (!replaced) {
                        node.nodeValue = node.nodeValue.replace(/\S[\s\S]*\S|\S/, 'Clear chat');
                        replaced = true;
                    } else {
                        node.nodeValue = '';
                    }
                }
            }

            if (!replaced) {
                const fallbackSpan = document.createElement('span');
                fallbackSpan.className = 'mat-mdc-menu-item-text';
                fallbackSpan.textContent = 'Clear chat';
                customBtn.appendChild(fallbackSpan);
            }
        } else {
            customBtn = document.createElement('button');
            customBtn.id = CLEAR_CHAT_BTN_ID;
            customBtn.type = 'button';
            customBtn.className = 'mat-mdc-menu-item mat-focus-indicator';
            customBtn.setAttribute('mat-menu-item', '');
            customBtn.setAttribute('role', 'menuitem');

            const iconSpan = document.createElement('span');
            iconSpan.className = 'mat-icon';
            iconSpan.setAttribute('aria-hidden', 'true');
            iconSpan.style.display = 'inline-flex';
            iconSpan.style.alignItems = 'center';
            iconSpan.style.justifyContent = 'center';
            iconSpan.style.width = '20px';
            iconSpan.style.height = '20px';
            iconSpan.style.fontSize = '20px';
            iconSpan.appendChild(createDeleteSweepSvg('1em'));

            const textSpan = document.createElement('span');
            textSpan.className = 'mat-mdc-menu-item-text';
            textSpan.textContent = 'Clear chat';

            customBtn.append(iconSpan, textSpan);
        }

        customBtn.setAttribute('aria-label', 'Clear chat');

        const canClear = !isDeleting && hasMessagesInCurrentChat();
        if (!canClear) {
            customBtn.disabled = true;
            customBtn.setAttribute('aria-disabled', 'true');
        }

        customBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (customBtn.disabled || isDeleting || !hasMessagesInCurrentChat()) return;
            handleClearChat();
        });

        return customBtn;
    }

    function injectClearChatMenuItem(menuEl, rawModeAnchor) {
        const existingInMenu = menuEl.querySelector(`#${CLEAR_CHAT_BTN_ID}`);
        if (existingInMenu) {
            if (existingInMenu.previousElementSibling !== rawModeAnchor) {
                rawModeAnchor.after(existingInMenu);
            }
            return;
        }

        const stale = document.getElementById(CLEAR_CHAT_BTN_ID);
        if (stale && !menuEl.contains(stale)) {
            stale.remove();
        }

        const clearBtn = createClearChatMenuItem(menuEl, rawModeAnchor);
        rawModeAnchor.after(clearBtn);
    }

    // Track which chat turn's three-dots button the user clicked & generation triggers
    document.addEventListener(
        'click',
        (e) => {
            if (!e.isTrusted || isDeleting) return;

            const directOptBtn = e.target.closest(SELECTORS.turnOptionsBtn);
            if (directOptBtn) {
                lastClickedTurn = directOptBtn.closest(SELECTORS.turn);
            } else {
                const fallbackTurn = e.target.closest(SELECTORS.turn);
                const fallbackBtn = fallbackTurn ? e.target.closest('button') : null;
                if (fallbackTurn && fallbackBtn && fallbackBtn === findTurnOptionsButton(fallbackTurn)) {
                    lastClickedTurn = fallbackTurn;
                } else if (!e.target.closest('.cdk-overlay-container')) {
                    lastClickedTurn = null;
                }
            }

            const clickedBtn = e.target.closest('button, run-button');
            const clickedIconName = clickedBtn?.querySelector(SELECTORS.icon)?.textContent.trim() || '';
            const isPromptSubmitBtn = Boolean(
                clickedBtn &&
                clickedBtn.closest(
                    'ms-prompt-box, .prompt-box-container, ms-chunk-editor, footer, [class*="prompt-input" i], [class*="chat-input" i]'
                ) &&
                (
                    clickedBtn.matches(
                        '[type="submit"], [aria-label*="Run" i], [aria-label*="Send" i], [iconname="send"], [iconname="arrow_upward"], [iconname="play_arrow"]'
                    ) ||
                    clickedIconName === 'send' ||
                    clickedIconName === 'arrow_upward' ||
                    clickedIconName === 'play_arrow'
                )
            );

            if (
                e.target.closest(
                    'run-button, button[aria-label*="Run" i], button[aria-label*="Send" i], button[aria-label*="Rerun" i], button[iconname="refresh"], button[iconname="send"], button[type="submit"]'
                ) ||
                isPromptSubmitBtn ||
                (e.target.closest('ms-chat-turn button') &&
                    /\b(Save|Rerun)\b/i.test(e.target.closest('ms-chat-turn button').textContent))
            ) {
                lastGenerationTriggerAt = Date.now();
                invalidateChatCache(false);
            } else if (
                e.target.closest(SELECTORS.menuItem) &&
                /\bDelete\b/i.test(e.target.closest(SELECTORS.menuItem).textContent)
            ) {
                invalidateChatCache(false);
            }

            // Re-sync Tools toggle right away when user expands/collapses Tools or opens Run Settings
            if (
                e.target.closest(
                    `${SELECTORS.settingsGroupHeader}, mat-expansion-panel-header, [class*="group-header" i], button[aria-label*="run settings" i], button[aria-label*="settings" i]`
                )
            ) {
                setTimeout(scheduleToolsToggleSync, 20);
            }
        },
        true
    );

    async function deleteSingleTurn(turn, expectedPathname) {
        if (!turn || !document.body.contains(turn)) return true;
        if (expectedPathname && window.location.pathname !== expectedPathname) return false;

        if (document.querySelector(SELECTORS.menuContent)) {
            await closeOpenMenus();
            if (!document.body.contains(turn)) return true;
            if (expectedPathname && window.location.pathname !== expectedPathname) return false;
        }

        let optBtn = turn.querySelector(SELECTORS.turnOptionsBtn);
        const optRect = optBtn ? optBtn.getBoundingClientRect() : null;
        const optInView = Boolean(
            optRect &&
            optRect.width > 0 &&
            optRect.bottom > 0 &&
            optRect.top < window.innerHeight
        );

        if (!optBtn || !optInView) {
            turn.scrollIntoView({ block: 'center', behavior: 'instant' });
        }

        turn.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));

        if (!optBtn) {
            await waitUntil(
                () =>
                    !document.body.contains(turn) ||
                    Boolean(turn.querySelector(SELECTORS.turnOptionsBtn)) ||
                    Boolean(expectedPathname && window.location.pathname !== expectedPathname),
                1200,
                15
            );
            if (!document.body.contains(turn)) return true;
            if (expectedPathname && window.location.pathname !== expectedPathname) return false;
            optBtn = turn.querySelector(SELECTORS.turnOptionsBtn);
        }

        if (!optBtn || optBtn.disabled || optBtn.getAttribute('aria-disabled') === 'true') {
            return false;
        }

        optBtn.click();

        const menu = await waitForElement(SELECTORS.menuContent, 1500);
        if (!menu) return false;

        const deleteBtn = findNativeDeleteButton(menu);
        if (!deleteBtn || deleteBtn.disabled || deleteBtn.getAttribute('aria-disabled') === 'true') {
            await closeOpenMenus();
            return false;
        }

        deleteBtn.click();

        return await waitUntil(
            () =>
                (!document.body.contains(turn) && !document.querySelector(SELECTORS.menuContent)) ||
                Boolean(expectedPathname && window.location.pathname !== expectedPathname),
            2000,
            15
        );
    }

    // Delete the selected turn and every subsequent turn (bottom-up)
    async function handleDeleteFromHere(targetTurn) {
        if (!targetTurn || isDeleting) return;

        const startPathname = window.location.pathname;
        await closeOpenMenus();
        if (window.location.pathname !== startPathname) return;

        const allTurns = Array.from(document.querySelectorAll(SELECTORS.turn));
        const targetIndex = allTurns.indexOf(targetTurn);
        if (targetIndex === -1) return;

        // Use `targetIndex` to include this message, or `targetIndex + 1` to keep it and delete everything after it
        const turnsToDelete = allTurns.slice(targetIndex);

        isDeleting = true;
        clearPendingAutoDeleteState();
        invalidateChatCache(true);
        if (isSearchOpen) clearSearchResults();

        try {
            for (let i = turnsToDelete.length - 1; i >= 0; i--) {
                if (window.location.pathname !== startPathname) break;

                const turn = turnsToDelete[i];
                if (!document.body.contains(turn)) continue;

                const deleted = await deleteSingleTurn(turn, startPathname);
                if (deleted) {
                    await sleep(30);
                } else {
                    await closeOpenMenus();
                }
            }
        } finally {
            isDeleting = false;
        }
    }

    // Delete all messages in the current chat window (bottom-up)
    async function handleClearChat() {
        if (isDeleting || !hasMessagesInCurrentChat()) return;

        const startPathname = window.location.pathname;
        await closeOpenMenus();
        if (window.location.pathname !== startPathname) return;

        isDeleting = true;
        lastClickedTurn = null;
        clearPendingAutoDeleteState();
        invalidateChatCache(true);
        if (isSearchOpen) clearSearchResults();

        const failedTurns = new WeakSet();
        const maxIterations = 2000;
        let iterations = 0;

        try {
            const scrollContainer = getPrimaryChatScrollContainer();

            while (iterations++ < maxIterations) {
                if (window.location.pathname !== startPathname) break;

                const turns = Array.from(document.querySelectorAll(SELECTORS.turn));
                let targetTurn = null;
                for (let i = turns.length - 1; i >= 0; i--) {
                    if (!failedTurns.has(turns[i])) {
                        targetTurn = turns[i];
                        break;
                    }
                }

                if (!targetTurn) {
                    // If scrollbar indicates virtualized turns haven't mounted into DOM yet, nudge scroll once
                    if (
                        scrollContainer &&
                        document.querySelectorAll(SELECTORS.scrollbarButtons).length > 0 &&
                        turns.length === 0
                    ) {
                        scrollContainer.scrollTo({ top: 0, behavior: 'instant' });
                        await nextFrame();
                        await sleep(120);
                        const afterScrollTurns = Array.from(document.querySelectorAll(SELECTORS.turn));
                        if (afterScrollTurns.some((t) => !failedTurns.has(t))) {
                            continue;
                        }
                    }
                    break;
                }

                const deleted = await deleteSingleTurn(targetTurn, startPathname);
                if (window.location.pathname !== startPathname) break;

                if (!deleted) {
                    failedTurns.add(targetTurn);
                    await closeOpenMenus();
                } else {
                    await sleep(30);
                }
            }
        } finally {
            isDeleting = false;
        }
    }

    // =========================================================================
    // Scroll & Toolbar Shared Helpers (Feature 2 + Feature 3)
    // =========================================================================

    function isVerticallyScrollable(el) {
        if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
        const overflowY = getComputedStyle(el).overflowY;
        if (el === document.scrollingElement) {
            return overflowY !== 'hidden' && el.scrollHeight > el.clientHeight + 1;
        }
        return (
            (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') &&
            el.scrollHeight > el.clientHeight + 1
        );
    }

    function isHorizontallyScrollable(el) {
        if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
        const overflowX = getComputedStyle(el).overflowX;
        if (el === document.scrollingElement) {
            return overflowX !== 'hidden' && el.scrollWidth > el.clientWidth + 1;
        }
        return (
            (overflowX === 'auto' || overflowX === 'scroll' || overflowX === 'overlay') &&
            el.scrollWidth > el.clientWidth + 1
        );
    }

    function getChatScrollContainers() {
        const containers = new Set();

        const firstTurn = document.querySelector(SELECTORS.turn);
        if (firstTurn) {
            let el = firstTurn.parentElement;
            while (el && el !== document.documentElement) {
                if (isVerticallyScrollable(el)) {
                    containers.add(el);
                }
                el = el.parentElement;
            }
        }

        for (const el of document.querySelectorAll(SELECTORS.scrollContainer)) {
            if (el.closest('ms-navbar, ms-navbar-v2')) continue;
            if (isVerticallyScrollable(el)) containers.add(el);
        }

        return Array.from(containers);
    }

    function getPrimaryChatScrollContainer() {
        const firstTurn = document.querySelector(SELECTORS.turn);
        if (firstTurn) {
            // Walk up from an actual chat turn so we always get the container that scrolls turns
            let el = firstTurn.parentElement;
            while (el && el !== document.documentElement) {
                if (isVerticallyScrollable(el)) {
                    return el;
                }
                el = el.parentElement;
            }
            for (const el2 of document.querySelectorAll(SELECTORS.scrollContainer)) {
                if (el2.contains(firstTurn) && isVisible(el2)) {
                    return el2;
                }
            }
        }

        const containers = getChatScrollContainers();
        return containers.length > 0 ? containers[0] : null;
    }

    function ensureToolbarButtonStyles() {
        if (document.getElementById(TOOLBAR_STYLE_ID)) return;

        const style = document.createElement('style');
        style.id = TOOLBAR_STYLE_ID;
        style.textContent = `
            #${SEARCH_BTN_ID},
            #${GO_TOP_BTN_ID} {
                flex: 0 0 auto;
            }
            #${SEARCH_BTN_ID} > .ms-button-icon-symbol,
            #${SEARCH_BTN_ID} .material-symbols-outlined,
            #${GO_TOP_BTN_ID} > .ms-button-icon-symbol,
            #${GO_TOP_BTN_ID} .material-symbols-outlined {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                line-height: 1;
                pointer-events: none;
                user-select: none;
            }
            #${SEARCH_BTN_ID}:not([data-cloned-native="1"]),
            #${GO_TOP_BTN_ID}:not([data-cloned-native="1"]) {
                position: relative;
                box-sizing: border-box;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                width: 32px;
                height: 32px;
                min-width: 32px;
                min-height: 32px;
                padding: 0;
                margin: 0;
                border: none;
                border-radius: 50%;
                background: transparent;
                color: inherit;
                cursor: pointer;
            }
            #${SEARCH_BTN_ID}:not([data-cloned-native="1"]):hover,
            #${GO_TOP_BTN_ID}:not([data-cloned-native="1"]):hover {
                background-color: light-dark(rgba(60, 64, 67, 0.05), rgba(255, 255, 255, 0.1));
            }
            #${SEARCH_BTN_ID}[data-search-open="1"] {
                background-color: light-dark(rgba(26, 115, 232, 0.12), rgba(138, 180, 248, 0.2));
                color: light-dark(#1a73e8, #8ab4f8);
            }
            #${CLEAR_CHAT_BTN_ID}:not([data-cloned-native="1"]) {
                display: flex;
                align-items: center;
                gap: 12px;
                width: 100%;
            }
        `;
        (document.head || document.documentElement).appendChild(style);
    }

    function findNativeIconButton(toolbarRight) {
        const selectors = [
            'button[data-test-clear="outside"]',
            'button[data-test-compare]',
            'button[iconname="more_vert"]',
            'button.ms-button-icon'
        ];
        const seen = new Set();
        const candidates = [];

        for (const sel of selectors) {
            for (const el of toolbarRight.querySelectorAll(sel)) {
                if (!seen.has(el)) {
                    seen.add(el);
                    candidates.push(el);
                }
            }
        }

        let fallback = null;
        for (const el of candidates) {
            if (el.id === GO_TOP_BTN_ID || el.id === SEARCH_BTN_ID || !isVisible(el)) continue;

            const rect = el.getBoundingClientRect();
            if (rect.height < 24 || rect.height > 48 || Math.abs(rect.width - rect.height) > 4) {
                continue;
            }

            const iconEl = el.querySelector(SELECTORS.icon);
            const iconText = iconEl ? iconEl.textContent.trim() : '';
            if (el.textContent.trim() !== iconText) continue;

            const isFontIcon = Boolean(iconEl && !iconEl.querySelector('svg') && iconText.length > 0);
            const isDisabled = el.disabled || el.getAttribute('aria-disabled') === 'true';
            const isActive =
                el.getAttribute('aria-pressed') === 'true' ||
                el.classList.contains('active') ||
                el.classList.contains('selected');

            if (!isDisabled && !isActive && isFontIcon) {
                return el;
            }
            if (!fallback) {
                fallback = el;
            }
        }
        return fallback;
    }

    function createToolbarButtonFromNative(refBtn, { id, iconName, label, onClick }) {
        const btn = refBtn.cloneNode(true);
        btn.id = id;
        btn.type = 'button';
        btn.dataset.clonedNative = '1';

        const attrsToRemove = [
            'disabled',
            'aria-disabled',
            'aria-expanded',
            'aria-haspopup',
            'aria-controls',
            'aria-pressed',
            'aria-describedby',
            'cdk-describedby-host',
            'jsaction',
            'jslog',
            'tabindex',
            'style'
        ];
        for (const attr of attrsToRemove) {
            btn.removeAttribute(attr);
        }
        for (const attr of Array.from(btn.attributes)) {
            if (attr.name.startsWith('data-test')) {
                btn.removeAttribute(attr.name);
            }
        }

        btn.classList.remove(
            'mat-mdc-button-disabled',
            'ms-button-disabled',
            'cdk-focused',
            'cdk-mouse-focused',
            'cdk-keyboard-focused',
            'cdk-program-focused',
            'active',
            'selected'
        );

        if (btn.hasAttribute('iconname')) {
            btn.setAttribute('iconname', iconName);
        }
        btn.setAttribute('aria-label', label);
        btn.setAttribute('title', label);

        const iconEl = btn.querySelector(SELECTORS.icon);
        if (iconEl && !iconEl.querySelector('svg') && iconEl.classList.contains('material-symbols-outlined')) {
            iconEl.textContent = iconName;
            if (iconEl.hasAttribute('fonticon')) {
                iconEl.setAttribute('fonticon', iconName);
            }
        } else {
            const replacement = document.createElement('span');
            replacement.className = 'material-symbols-outlined notranslate ms-button-icon-symbol';
            replacement.setAttribute('aria-hidden', 'true');
            replacement.textContent = iconName;

            if (iconEl) {
                for (const attr of iconEl.attributes) {
                    if (attr.name.startsWith('_ngcontent-') || attr.name.startsWith('_nghost-')) {
                        replacement.setAttribute(attr.name, attr.value);
                    }
                }
                iconEl.replaceWith(replacement);
            } else {
                btn.appendChild(replacement);
            }
        }

        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            onClick();
        });

        return btn;
    }

    function createFallbackToolbarButton({ id, iconName, label, onClick }) {
        const btn = document.createElement('button');
        btn.id = id;
        btn.type = 'button';
        btn.className = 'mat-mdc-tooltip-trigger ms-button-borderless ms-button-icon';
        btn.setAttribute('ms-button', '');
        btn.setAttribute('variant', 'icon-borderless');
        btn.setAttribute('iconname', iconName);
        btn.setAttribute('aria-label', label);
        btn.setAttribute('title', label);

        const icon = document.createElement('span');
        icon.className = 'material-symbols-outlined notranslate ms-button-icon-symbol';
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = iconName;
        btn.appendChild(icon);

        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            onClick();
        });

        return btn;
    }

    function findVisibleToolbarRight() {
        const toolbars = document.querySelectorAll(SELECTORS.toolbarRight);
        for (const tb of toolbars) {
            if (isVisible(tb)) return tb;
        }
        return null;
    }

    function isChatToolbar(toolbarRight) {
        if (!toolbarRight) return false;
        if (/\/prompts(\/|$)/.test(window.location.pathname)) return true;
        if (document.querySelector(SELECTORS.scrollContainer)) return true;
        return Boolean(toolbarRight.querySelector(SELECTORS.toolbarAnchor));
    }

    function getDirectChild(parent, descendant) {
        let node = descendant;
        while (node && node.parentElement !== parent) {
            node = node.parentElement;
        }
        return node && node.parentElement === parent ? node : null;
    }

    function findToolbarInsertAnchor(toolbarRight) {
        const matches = Array.from(toolbarRight.querySelectorAll(SELECTORS.toolbarAnchor));

        for (const el of toolbarRight.querySelectorAll('button, a')) {
            if (el.id === GO_TOP_BTN_ID || el.id === SEARCH_BTN_ID) continue;
            const icon = el.querySelector(SELECTORS.icon);
            if (icon && ANCHOR_ICONS.has(icon.textContent.trim())) {
                matches.push(el);
            }
        }

        let leftmostAnchor = null;
        let leftmostX = Infinity;

        for (const el of matches) {
            if (el.id === GO_TOP_BTN_ID || el.id === SEARCH_BTN_ID || !isVisible(el)) continue;
            const direct = getDirectChild(toolbarRight, el);
            if (!direct || direct.id === GO_TOP_BTN_ID || direct.id === SEARCH_BTN_ID) continue;

            const x = el.getBoundingClientRect().left;
            if (x < leftmostX) {
                leftmostX = x;
                leftmostAnchor = direct;
            }
        }

        return leftmostAnchor;
    }

    const toolbarObserver = new MutationObserver(() => {
        scheduleToolbarSync();
    });

    function scheduleToolbarSync() {
        if (toolbarSyncQueued) return;
        toolbarSyncQueued = true;
        requestAnimationFrame(() => {
            toolbarSyncQueued = false;
            ensureToolbarButtons();
        });
    }

    function syncSearchToolbarBtnState(searchBtn) {
        if (!searchBtn) return;
        searchBtn.setAttribute('aria-expanded', isSearchOpen ? 'true' : 'false');
        if (isSearchOpen) {
            searchBtn.dataset.searchOpen = '1';
        } else {
            searchBtn.removeAttribute('data-search-open');
        }
    }

    function ensureToolbarButton(refBtn, existing, config) {
        let btn = existing;
        if (!btn) {
            btn = refBtn
                ? createToolbarButtonFromNative(refBtn, config)
                : createFallbackToolbarButton(config);
        } else if (btn.dataset.clonedNative !== '1' && refBtn) {
            const upgraded = createToolbarButtonFromNative(refBtn, config);
            btn.replaceWith(upgraded);
            btn = upgraded;
        }
        return btn;
    }

    function ensureToolbarButtons() {
        ensureToolbarButtonStyles();

        const toolbarRight = findVisibleToolbarRight();
        const existingSearchBtn = document.getElementById(SEARCH_BTN_ID);
        const existingGoTopBtn = document.getElementById(GO_TOP_BTN_ID);

        if (!toolbarRight || !isChatToolbar(toolbarRight)) {
            if (existingSearchBtn) existingSearchBtn.remove();
            if (existingGoTopBtn) existingGoTopBtn.remove();
            if (isSearchOpen) closeSearchPanel();
            if (observedToolbar) {
                toolbarObserver.disconnect();
                if (toolbarResizeObserver) toolbarResizeObserver.disconnect();
                observedToolbar = null;
            }
            return;
        }

        if (observedToolbar !== toolbarRight) {
            toolbarObserver.disconnect();
            observedToolbar = toolbarRight;
            toolbarObserver.observe(toolbarRight, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ['style', 'class', 'hidden']
            });

            if (typeof ResizeObserver === 'function') {
                if (!toolbarResizeObserver) {
                    toolbarResizeObserver = new ResizeObserver(() => {
                        if (isSearchOpen) positionSearchPanel(observedToolbar);
                    });
                } else {
                    toolbarResizeObserver.disconnect();
                }
                toolbarResizeObserver.observe(toolbarRight);
            }
        }

        const refBtn = findNativeIconButton(toolbarRight);

        const searchBtn = ensureToolbarButton(refBtn, existingSearchBtn, {
            id: SEARCH_BTN_ID,
            iconName: 'search',
            label: 'Search text',
            onClick: toggleSearchPanel
        });
        syncSearchToolbarBtnState(searchBtn);

        const goTopBtn = ensureToolbarButton(refBtn, existingGoTopBtn, {
            id: GO_TOP_BTN_ID,
            iconName: 'arrow_upward', // Alternative: 'vertical_align_top'
            label: 'Go to top',
            onClick: scrollToChatTop
        });

        const anchor = findToolbarInsertAnchor(toolbarRight);

        const alreadyInPlace = anchor
            ? searchBtn.parentElement === toolbarRight &&
              goTopBtn.parentElement === toolbarRight &&
              searchBtn.nextElementSibling === goTopBtn &&
              goTopBtn.nextElementSibling === anchor
            : searchBtn.parentElement === toolbarRight &&
              goTopBtn.parentElement === toolbarRight &&
              toolbarRight.firstElementChild === searchBtn &&
              searchBtn.nextElementSibling === goTopBtn;

        if (!alreadyInPlace) {
            if (anchor) {
                toolbarRight.insertBefore(goTopBtn, anchor);
                toolbarRight.insertBefore(searchBtn, goTopBtn);
            } else {
                toolbarRight.prepend(goTopBtn);
                toolbarRight.prepend(searchBtn);
            }
        }

        if (isSearchOpen) {
            positionSearchPanel(toolbarRight);
        }
    }

    // =========================================================================
    // Feature 2: Go to top
    // =========================================================================

    function scrollToChatTop() {
        // Change behavior to 'instant' if you prefer immediate jumping over smooth scrolling
        const containers = getChatScrollContainers();
        if (containers.length > 0) {
            for (const container of containers) {
                container.scrollTo({ top: 0, behavior: 'smooth' });
            }
            return;
        }

        const firstTurn = document.querySelector(SELECTORS.turn);
        if (firstTurn) {
            firstTurn.scrollIntoView({ block: 'start', behavior: 'smooth' });
        } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    // =========================================================================
    // Feature 3: Search text (with full-chat virtual-scroll indexing)
    // =========================================================================

    function invalidateChatCache(clearData = false) {
        hasCompletedFullScan = false;
        chatCacheDirty = true;
        if (clearData) {
            cachedTurnsByKey.clear();
            cachedTurnList = [];
            lastScrollbarCount = -1;
            lastDomTurnCount = -1;
        }
    }

    function ensureSearchStyles() {
        if (document.getElementById(SEARCH_STYLE_ID)) return;

        const style = document.createElement('style');
        style.id = SEARCH_STYLE_ID;
        style.textContent = `
            #${SEARCH_PANEL_ID} {
                position: fixed;
                top: 56px;
                right: 16px;
                z-index: 1000;
                box-sizing: border-box;
                display: none;
                align-items: center;
                gap: 4px;
                width: min(360px, calc(100vw - 24px));
                padding: 6px 8px 6px 12px;
                border-radius: 12px;
                background-color: light-dark(#ffffff, #1e1f20);
                color: light-dark(#1f1f1f, #e3e3e3);
                border: 1px solid light-dark(rgba(0, 0, 0, 0.14), rgba(255, 255, 255, 0.16));
                box-shadow: light-dark(0 4px 16px rgba(0, 0, 0, 0.14), 0 6px 20px rgba(0, 0, 0, 0.45));
                font-family: inherit;
                font-size: 13px;
            }
            #${SEARCH_PANEL_ID}.is-open {
                display: flex;
            }
            #${SEARCH_PANEL_ID} input.custom-search-input {
                flex: 1 1 auto;
                min-width: 0;
                border: none;
                outline: none;
                background: transparent;
                color: inherit;
                font: inherit;
                font-size: 13px;
                line-height: 20px;
                padding: 2px 0;
                margin: 0;
            }
            #${SEARCH_PANEL_ID} input.custom-search-input::placeholder {
                color: light-dark(rgba(0, 0, 0, 0.45), rgba(255, 255, 255, 0.45));
            }
            #${SEARCH_PANEL_ID} .custom-search-count {
                flex: 0 0 auto;
                font-size: 12px;
                font-variant-numeric: tabular-nums;
                white-space: nowrap;
                padding: 0 4px;
                user-select: none;
                color: light-dark(rgba(0, 0, 0, 0.6), rgba(255, 255, 255, 0.65));
            }
            #${SEARCH_PANEL_ID} .custom-search-count.is-empty {
                color: light-dark(#c5221f, #f28b82);
            }
            #${SEARCH_PANEL_ID} .custom-search-divider {
                flex: 0 0 auto;
                width: 1px;
                height: 18px;
                margin: 0 2px;
                background-color: light-dark(rgba(0, 0, 0, 0.12), rgba(255, 255, 255, 0.14));
            }
            #${SEARCH_PANEL_ID} button.custom-search-icon-btn,
            #${SEARCH_PANEL_ID} button.custom-search-case-btn {
                flex: 0 0 auto;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                box-sizing: border-box;
                border: none;
                padding: 0;
                margin: 0;
                background: transparent;
                color: inherit;
                cursor: pointer;
                user-select: none;
            }
            #${SEARCH_PANEL_ID} button.custom-search-case-btn {
                width: 26px;
                height: 26px;
                border-radius: 6px;
                font-family: inherit;
                font-size: 12px;
                font-weight: 600;
                letter-spacing: -0.02em;
                opacity: 0.72;
            }
            #${SEARCH_PANEL_ID} button.custom-search-case-btn:hover {
                opacity: 1;
                background-color: light-dark(rgba(60, 64, 67, 0.08), rgba(255, 255, 255, 0.12));
            }
            #${SEARCH_PANEL_ID} button.custom-search-case-btn[aria-pressed="true"] {
                opacity: 1;
                background-color: light-dark(rgba(26, 115, 232, 0.14), rgba(138, 180, 248, 0.22));
                color: light-dark(#1a73e8, #8ab4f8);
            }
            #${SEARCH_PANEL_ID} button.custom-search-icon-btn {
                width: 28px;
                height: 28px;
                border-radius: 50%;
            }
            #${SEARCH_PANEL_ID} button.custom-search-icon-btn:hover:not(:disabled) {
                background-color: light-dark(rgba(60, 64, 67, 0.08), rgba(255, 255, 255, 0.12));
            }
            #${SEARCH_PANEL_ID} button.custom-search-icon-btn:disabled {
                opacity: 0.36;
                cursor: default;
            }
            #${SEARCH_PANEL_ID} .material-symbols-outlined {
                font-size: 18px;
                line-height: 1;
                pointer-events: none;
            }

            ::highlight(${SEARCH_MATCH_HIGHLIGHT}) {
                background-color: light-dark(rgba(255, 213, 79, 0.65), rgba(250, 204, 21, 0.34));
                color: light-dark(#111827, #fef9c3);
            }
            ::highlight(${SEARCH_ACTIVE_HIGHLIGHT}) {
                background-color: light-dark(#ff9800, #fb923c);
                color: #111111;
            }

            mark[${SEARCH_MARK_ATTR}] {
                background-color: light-dark(rgba(255, 213, 79, 0.65), rgba(250, 204, 21, 0.34));
                color: light-dark(#111827, #fef9c3);
                border-radius: 2px;
                padding: 0;
            }
            mark[${SEARCH_MARK_ATTR}="active"] {
                background-color: light-dark(#ff9800, #fb923c);
                color: #111111;
            }
        `;
        (document.head || document.documentElement).appendChild(style);
    }

    function createPanelIconButton(iconName, label, onClick) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'custom-search-icon-btn';
        btn.setAttribute('aria-label', label);
        btn.setAttribute('title', label);

        const icon = document.createElement('span');
        icon.className = 'material-symbols-outlined notranslate';
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = iconName;
        btn.appendChild(icon);

        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            onClick();
        });

        return btn;
    }

    function buildSearchPanel() {
        if (searchPanel && searchPanel.isConnected) return searchPanel;

        ensureSearchStyles();

        const panel = document.createElement('div');
        panel.id = SEARCH_PANEL_ID;
        panel.setAttribute('role', 'search');
        panel.setAttribute('aria-label', 'Search current chat');

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'custom-search-input';
        input.placeholder = 'Search text...';
        input.autocomplete = 'off';
        input.spellcheck = false;
        input.setAttribute('aria-label', 'Search text');

        const countEl = document.createElement('span');
        countEl.className = 'custom-search-count';
        countEl.setAttribute('aria-live', 'polite');

        const caseBtn = document.createElement('button');
        caseBtn.type = 'button';
        caseBtn.className = 'custom-search-case-btn';
        caseBtn.textContent = 'Aa';
        caseBtn.setAttribute('aria-label', 'Match case');
        caseBtn.setAttribute('title', 'Match case');
        caseBtn.setAttribute('aria-pressed', searchCaseSensitive ? 'true' : 'false');

        const divider = document.createElement('span');
        divider.className = 'custom-search-divider';
        divider.setAttribute('aria-hidden', 'true');

        const prevBtn = createPanelIconButton(
            'keyboard_arrow_up',
            'Previous match (Shift+Enter)',
            () => {
                if (isQueryDirty() && input.value.trim()) {
                    runSearch({ jumpToLast: true });
                } else {
                    jumpToPrevMatch();
                }
            }
        );
        const nextBtn = createPanelIconButton(
            'keyboard_arrow_down',
            'Next match (Enter)',
            () => {
                if (isQueryDirty() && input.value.trim()) {
                    runSearch({ jump: true });
                } else {
                    jumpToNextMatch();
                }
            }
        );
        const closeBtn = createPanelIconButton('close', 'Close (Esc)', closeSearchPanel);

        // Search only when user presses Enter (not on every typed character)
        input.addEventListener('input', () => {
            lastSearchQuery = input.value;
        });

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();

                if (isScanningChat) return;

                if (!hasExecutedSearch || isQueryDirty()) {
                    runSearch({ jump: true, jumpToLast: e.shiftKey });
                } else if (e.shiftKey) {
                    jumpToPrevMatch();
                } else {
                    jumpToNextMatch();
                }
            } else if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                closeSearchPanel();
            }
        });

        panel.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                closeSearchPanel();
            }
        });

        caseBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            searchCaseSensitive = !searchCaseSensitive;
            caseBtn.setAttribute('aria-pressed', searchCaseSensitive ? 'true' : 'false');
            if (hasExecutedSearch && input.value.trim() && !isQueryDirty({ ignoreCase: true })) {
                runSearch({ jump: true });
            }
            input.focus();
        });

        panel.append(input, countEl, caseBtn, divider, prevBtn, nextBtn, closeBtn);
        document.body.appendChild(panel);

        searchPanel = panel;
        searchInput = input;
        searchCountEl = countEl;
        searchCaseBtn = caseBtn;
        searchPrevBtn = prevBtn;
        searchNextBtn = nextBtn;

        return panel;
    }

    function isQueryDirty({ ignoreCase = false } = {}) {
        if (!searchInput) return false;
        if (searchInput.value !== lastExecutedQuery) return true;
        if (!ignoreCase && searchCaseSensitive !== lastExecutedCaseSensitive) return true;
        return false;
    }

    function positionSearchPanel(toolbarRight = findVisibleToolbarRight()) {
        if (!searchPanel || !isSearchOpen) return;

        if (toolbarRight && isVisible(toolbarRight)) {
            const rect = toolbarRight.getBoundingClientRect();
            const top = Math.max(48, Math.round(rect.bottom + 8));
            const panelWidth = searchPanel.offsetWidth || 360;
            const maxRight = Math.max(12, window.innerWidth - panelWidth - 12);
            const right = Math.min(Math.max(12, Math.round(window.innerWidth - rect.right)), maxRight);
            searchPanel.style.top = `${top}px`;
            searchPanel.style.right = `${right}px`;
        } else {
            searchPanel.style.top = '56px';
            searchPanel.style.right = '16px';
        }
    }

    function attachScrollHighlightListener() {
        const container = getPrimaryChatScrollContainer();
        if (observedScrollContainer === container) return;
        if (observedScrollContainer) {
            observedScrollContainer.removeEventListener('scroll', onChatScrollForHighlights);
        }
        observedScrollContainer = container;
        if (observedScrollContainer) {
            observedScrollContainer.addEventListener('scroll', onChatScrollForHighlights, {
                passive: true
            });
        }
    }

    function detachScrollHighlightListener() {
        clearTimeout(scrollRefreshTimer);
        if (observedScrollContainer) {
            observedScrollContainer.removeEventListener('scroll', onChatScrollForHighlights);
            observedScrollContainer = null;
        }
    }

    function onChatScrollForHighlights() {
        if (!isSearchOpen || isScanningChat || searchMatches.length === 0) return;
        clearTimeout(scrollRefreshTimer);
        scrollRefreshTimer = setTimeout(() => {
            if (!isSearchOpen || isScanningChat || searchMatches.length === 0) return;
            if (!SUPPORTS_CSS_HIGHLIGHT) return;
            refreshLiveRangesForMountedTurns();
            applyVisibleHighlights();
        }, 120);
    }

    function openSearchPanel() {
        const panel = buildSearchPanel();
        isSearchOpen = true;
        panel.classList.add('is-open');
        positionSearchPanel();
        syncSearchToolbarBtnState(document.getElementById(SEARCH_BTN_ID));
        attachScrollHighlightListener();

        if (lastSearchQuery) {
            searchInput.value = lastSearchQuery;
        }
        updateSearchUI();

        searchInput.focus();
        searchInput.select();
    }

    function closeSearchPanel() {
        currentNavToken++;
        currentScanToken++;
        isScanningChat = false;
        isSearchOpen = false;
        detachScrollHighlightListener();

        if (searchPanel) {
            searchPanel.classList.remove('is-open');
        }
        clearSearchResults();

        const btn = document.getElementById(SEARCH_BTN_ID);
        syncSearchToolbarBtnState(btn);
    }

    function toggleSearchPanel() {
        if (isSearchOpen) {
            closeSearchPanel();
        } else {
            openSearchPanel();
        }
    }

    // Close search bar when clicking anywhere outside it (except Search button & scrollbars)
    document.addEventListener(
        'pointerdown',
        (e) => {
            if (!isSearchOpen) return;
            const target = e.target;
            if (!(target instanceof Node)) return;
            if (searchPanel && searchPanel.contains(target)) return;

            const searchBtn = document.getElementById(SEARCH_BTN_ID);
            if (searchBtn && searchBtn.contains(target)) return;

            if (target instanceof Element) {
                const rect = target.getBoundingClientRect();
                if (
                    (target.clientWidth > 0 && e.clientX > rect.left + target.clientWidth) ||
                    (target.clientHeight > 0 && e.clientY > rect.top + target.clientHeight)
                ) {
                    return;
                }
            }

            closeSearchPanel();
        },
        true
    );

    // Track keyboard Enter in prompt box / turn editor to invalidate cache & mark generation start
    document.addEventListener(
        'keydown',
        (e) => {
            if (e.key === 'Enter' && !e.isComposing) {
                const target = e.target;
                if (!(target instanceof Element)) return;
                const isInputEl =
                    target instanceof HTMLTextAreaElement ||
                    target.getAttribute('contenteditable') === 'true';
                if (!isInputEl) return;

                const isInPromptBox =
                    !target.closest(`#${SEARCH_PANEL_ID}`) &&
                    Boolean(
                        target.closest(
                            'ms-prompt-box, .prompt-box-container, ms-chunk-editor, footer, ms-prompt-input, [class*="prompt-input" i], [class*="chat-input" i]'
                        )
                    );
                const isInTurnEditor = Boolean(target.closest(SELECTORS.turn));

                if (
                    (isInPromptBox && !e.shiftKey) ||
                    ((e.ctrlKey || e.metaKey) && (isInPromptBox || isInTurnEditor))
                ) {
                    lastGenerationTriggerAt = Date.now();
                    invalidateChatCache(false);
                }
            }
        },
        true
    );

    // Track explicit user scroll gestures to distinguish manual scrolling from live streaming
    for (const evtName of ['wheel', 'touchstart', 'touchmove']) {
        document.addEventListener(
            evtName,
            () => {
                lastUserScrollAt = Date.now();
            },
            { passive: true, capture: true }
        );
    }

    function collectTurnText(turn) {
        let fullText = '';
        const segments = [];

        const appendSeparator = () => {
            if (fullText.length > 0 && fullText[fullText.length - 1] !== '\n') {
                fullText += '\n';
            }
        };

        const walk = (node) => {
            if (node.nodeType === Node.TEXT_NODE) {
                const value = node.nodeValue;
                if (!value) return;
                const start = fullText.length;
                fullText += value;
                segments.push({ node, start, end: fullText.length });
                return;
            }

            if (node.nodeType !== Node.ELEMENT_NODE) return;

            const tag = node.tagName;
            if (SEARCH_EXCLUDED_TAGS.has(tag)) return;
            if (node.hasAttribute(HIDDEN_THOUGHT_ATTR)) return;
            if (node.hasAttribute(SEARCH_MARK_ATTR)) {
                for (let child = node.firstChild; child; child = child.nextSibling) {
                    walk(child);
                }
                return;
            }
            if (node.matches(SEARCH_EXCLUDED_SELECTOR)) return;

            const display = getComputedStyle(node).display;
            const isExpansionContent = node.classList.contains('mat-expansion-panel-content');
            if (display === 'none' && !isExpansionContent) return;

            if (tag === 'BR') {
                appendSeparator();
                return;
            }

            const isBlock = isExpansionContent || BLOCK_DISPLAY_VALUES.has(display);
            if (isBlock) appendSeparator();

            for (let child = node.firstChild; child; child = child.nextSibling) {
                walk(child);
            }

            if (isBlock) appendSeparator();
        };

        walk(turn);
        return { fullText, segments };
    }

    function isTurnEmptyPlaceholder(turn) {
        if (!turn || !turn.isConnected) return true;
        // Must check real message text rather than UI chrome like "User" or "more_vert"
        const { fullText } = collectTurnText(turn);
        if (fullText.trim().length > 0) return false;
        return !turn.querySelector('ms-file-chunk, ms-image-chunk, img, video, audio, canvas');
    }

    function findSegmentForStart(segments, pos) {
        let lo = 0;
        let hi = segments.length - 1;
        while (lo <= hi) {
            const mid = (lo + hi) >>> 1;
            const seg = segments[mid];
            if (pos < seg.start) {
                hi = mid - 1;
            } else if (pos >= seg.end) {
                lo = mid + 1;
            } else {
                return seg;
            }
        }
        return null;
    }

    function findSegmentForEnd(segments, pos) {
        let lo = 0;
        let hi = segments.length - 1;
        while (lo <= hi) {
            const mid = (lo + hi) >>> 1;
            const seg = segments[mid];
            if (pos <= seg.start) {
                hi = mid - 1;
            } else if (pos > seg.end) {
                lo = mid + 1;
            } else {
                return seg;
            }
        }
        return null;
    }

    function findLiveMatchesInTurn(turn, query, caseSensitive) {
        const results = [];
        if (!turn || isTurnEmptyPlaceholder(turn) || !query || !query.trim()) return results;

        const { fullText, segments } = collectTurnText(turn);
        if (!fullText || segments.length === 0) return results;

        const regex = new RegExp(escapeRegExp(query), caseSensitive ? 'g' : 'gi');
        let m;
        while ((m = regex.exec(fullText)) !== null) {
            if (m[0].length === 0) {
                regex.lastIndex++;
                continue;
            }
            const startPos = m.index;
            const endPos = startPos + m[0].length;
            const startSeg = findSegmentForStart(segments, startPos);
            const endSeg = findSegmentForEnd(segments, endPos);

            if (startSeg && endSeg) {
                const range = document.createRange();
                range.setStart(startSeg.node, startPos - startSeg.start);
                range.setEnd(endSeg.node, endPos - endSeg.start);
                results.push({ range, offset: startPos, length: m[0].length });
            }
        }
        return results;
    }

    function getScrollbarTurnOrderMap() {
        const map = new Map();
        const navButtons = document.querySelectorAll(SELECTORS.scrollbarButtons);
        navButtons.forEach((btn, idx) => {
            const id = btn.getAttribute('aria-controls');
            if (id) map.set(id, idx);
        });
        return map;
    }

    function getExistingTurnKey(turn) {
        if (!turn) return null;
        if (turn.id) return `id:${turn.id}`;
        return turn.dataset?.customTurnKey || null;
    }

    function resolveTurnKey(turn, fullText, turnTop, turnMap) {
        if (turn.id) return `id:${turn.id}`;
        if (turn.dataset?.customTurnKey) return turn.dataset.customTurnKey;

        // If a virtual scroller re-created a node without id in the overlap zone, reuse key
        const recent = Array.from(turnMap.values()).slice(-10);
        for (let i = recent.length - 1; i >= 0; i--) {
            const entry = recent[i];
            if (
                !entry.turnId &&
                entry.turnEl !== turn &&
                !entry.turnEl?.isConnected &&
                entry.fullText === fullText &&
                Math.abs(entry.turnTop - turnTop) < 350
            ) {
                turn.dataset.customTurnKey = entry.key;
                return entry.key;
            }
        }

        const key = `ct-${++turnKeySeq}`;
        turn.dataset.customTurnKey = key;
        return key;
    }

    function needsFullVirtualScan(scrollContainer) {
        if (!scrollContainer) return false;

        const turns = Array.from(document.querySelectorAll(SELECTORS.turn));
        const scrollbarCount = document.querySelectorAll(SELECTORS.scrollbarButtons).length;
        const renderedCount = turns.filter((t) => !isTurnEmptyPlaceholder(t)).length;

        if (!hasCompletedFullScan || chatCacheDirty) {
            if (turns.some((t) => isTurnEmptyPlaceholder(t))) return true;
            if (scrollbarCount > renderedCount) return true;
            if (scrollContainer.scrollHeight > scrollContainer.clientHeight * 1.25) return true;
            return false;
        }

        if (lastScrollbarCount !== -1 && scrollbarCount !== lastScrollbarCount) return true;
        if (lastDomTurnCount !== -1 && turns.length !== lastDomTurnCount) return true;

        for (const t of turns) {
            if (!isTurnEmptyPlaceholder(t)) {
                const key = getExistingTurnKey(t);
                if (!key || !cachedTurnsByKey.has(key)) return true;
            }
        }

        return false;
    }

    function syncMountedTurnsIntoCache(scrollContainer) {
        const cRect = scrollContainer ? scrollContainer.getBoundingClientRect() : null;
        const scrollTop = scrollContainer ? scrollContainer.scrollTop : 0;
        const scrollbarOrder = getScrollbarTurnOrderMap();
        const turns = Array.from(document.querySelectorAll(SELECTORS.turn));

        for (let i = 0; i < turns.length; i++) {
            const turn = turns[i];
            if (isTurnEmptyPlaceholder(turn)) continue;

            const { fullText } = collectTurnText(turn);
            const tRect = turn.getBoundingClientRect();
            const turnTop = cRect ? tRect.top - cRect.top + scrollTop : i * 100;
            const key = resolveTurnKey(turn, fullText, turnTop, cachedTurnsByKey);

            const existing = cachedTurnsByKey.get(key);
            const order =
                turn.id && scrollbarOrder.has(turn.id)
                    ? scrollbarOrder.get(turn.id)
                    : existing
                      ? existing.order
                      : turnTop;

            if (existing) {
                existing.fullText = fullText;
                existing.turnTop = turnTop;
                existing.turnId = turn.id || existing.turnId;
                existing.turnEl = turn;
                existing.order = order;
            } else {
                cachedTurnsByKey.set(key, {
                    key,
                    turnId: turn.id || null,
                    turnEl: turn,
                    turnTop,
                    order,
                    seq: cachedTurnsByKey.size,
                    fullText
                });
            }
        }

        cachedTurnList = Array.from(cachedTurnsByKey.values()).sort((a, b) => {
            if (a.turnId && b.turnId && scrollbarOrder.has(a.turnId) && scrollbarOrder.has(b.turnId)) {
                return scrollbarOrder.get(a.turnId) - scrollbarOrder.get(b.turnId);
            }
            if (Math.abs(a.turnTop - b.turnTop) > 1) return a.turnTop - b.turnTop;
            return a.seq - b.seq;
        });
    }

    async function waitForViewportTurnsToMount(scrollContainer, scanToken) {
        await nextFrame();
        if (scanToken !== currentScanToken) return;

        const start = Date.now();
        while (Date.now() - start < 600) {
            if (scanToken !== currentScanToken) return;

            const cRect = scrollContainer.getBoundingClientRect();
            const turns = document.querySelectorAll(SELECTORS.turn);
            let hasRenderedInView = false;
            let hasEmptyInView = false;

            for (const t of turns) {
                const r = t.getBoundingClientRect();
                if (r.bottom < cRect.top - 40 || r.top > cRect.bottom + 40) continue;
                if (isTurnEmptyPlaceholder(t)) {
                    hasEmptyInView = true;
                } else {
                    hasRenderedInView = true;
                }
            }

            if (hasRenderedInView && !hasEmptyInView) {
                await nextFrame();
                return;
            }
            if (!hasEmptyInView && Date.now() - start >= 120) {
                return;
            }
            await sleep(25);
        }
    }

    async function waitForSpecificTurnToMount(turn, scanToken) {
        if (!turn) return false;
        const start = Date.now();
        while (Date.now() - start < 700) {
            if (scanToken !== currentScanToken) return false;
            if (!turn.isConnected || !isTurnEmptyPlaceholder(turn)) {
                await nextFrame();
                return true;
            }
            await sleep(25);
        }
        return false;
    }

    function updateScanProgress(done, total, scrollContainer) {
        if (!searchCountEl) return;
        let pct;
        if (total > 0) {
            pct = Math.min(99, Math.round((done / total) * 100));
        } else {
            const denom = Math.max(1, scrollContainer.scrollHeight);
            pct = Math.min(
                99,
                Math.round(((scrollContainer.scrollTop + scrollContainer.clientHeight) / denom) * 100)
            );
        }
        searchCountEl.classList.remove('is-empty');
        searchCountEl.textContent = `Scanning ${pct}%`;
    }

    async function scanEntireChat(scrollContainer, scanToken) {
        isScanningChat = true;
        const savedScrollTop = scrollContainer.scrollTop;
        const turnMap = new Map();
        const capturedElements = new WeakSet();
        const attemptedElements = new WeakSet();
        const scrollbarOrder = getScrollbarTurnOrderMap();
        let seqCounter = 0;

        const captureAllRenderedInDom = () => {
            const cRect = scrollContainer.getBoundingClientRect();
            const turns = Array.from(document.querySelectorAll(SELECTORS.turn));
            let lowestRenderedBottom = -Infinity;

            for (const turn of turns) {
                if (isTurnEmptyPlaceholder(turn)) continue;

                capturedElements.add(turn);
                const r = turn.getBoundingClientRect();
                const turnTop = r.top - cRect.top + scrollContainer.scrollTop;
                const { fullText } = collectTurnText(turn);
                const key = resolveTurnKey(turn, fullText, turnTop, turnMap);
                const existing = turnMap.get(key);

                if (existing) {
                    existing.fullText = fullText;
                    existing.turnTop = turnTop;
                    existing.turnId = turn.id || existing.turnId;
                    existing.turnEl = turn;
                } else {
                    const order =
                        turn.id && scrollbarOrder.has(turn.id)
                            ? scrollbarOrder.get(turn.id)
                            : seqCounter;
                    turnMap.set(key, {
                        key,
                        turnId: turn.id || null,
                        turnEl: turn,
                        turnTop,
                        order,
                        seq: seqCounter++,
                        fullText
                    });
                }

                if (r.bottom > lowestRenderedBottom) {
                    lowestRenderedBottom = r.bottom;
                }
            }

            return { turns, lowestRenderedBottom };
        };

        try {
            // Always start from the very top so top-most turns mount cleanly
            scrollContainer.scrollTo({ top: 0, behavior: 'instant' });
            await waitForViewportTurnsToMount(scrollContainer, scanToken);
            if (scanToken !== currentScanToken || !isSearchOpen) {
                scrollContainer.scrollTo({ top: savedScrollTop, behavior: 'instant' });
                return null;
            }

            // Phase 1: Deterministically visit every DOM-resident ms-chat-turn in exact order
            for (let safety = 0; safety < 1500; safety++) {
                if (scanToken !== currentScanToken || !isSearchOpen) {
                    scrollContainer.scrollTo({ top: savedScrollTop, behavior: 'instant' });
                    return null;
                }

                const { turns } = captureAllRenderedInDom();
                const expectedTotal = Math.max(turns.length, scrollbarOrder.size);
                updateScanProgress(turnMap.size, expectedTotal, scrollContainer);

                const nextTurn = turns.find(
                    (t) => !capturedElements.has(t) && !attemptedElements.has(t)
                );
                if (!nextTurn) break;

                attemptedElements.add(nextTurn);

                const cRect = scrollContainer.getBoundingClientRect();
                const tRect = nextTurn.getBoundingClientRect();
                const targetTop =
                    scrollContainer.scrollTop +
                    (tRect.top - cRect.top) -
                    Math.max(40, cRect.height * 0.25);
                const maxTop = Math.max(0, scrollContainer.scrollHeight - scrollContainer.clientHeight);
                const clampedTop = Math.max(0, Math.min(maxTop, targetTop));

                scrollContainer.scrollTo({ top: clampedTop, behavior: 'instant' });
                await waitForSpecificTurnToMount(nextTurn, scanToken);

                if (scanToken !== currentScanToken || !isSearchOpen) {
                    scrollContainer.scrollTo({ top: savedScrollTop, behavior: 'instant' });
                    return null;
                }

                captureAllRenderedInDom();
            }

            // Phase 2: If a sliding-window virtualizer didn't keep all shells in DOM, sweep down too
            const afterPhase1Turns = document.querySelectorAll(SELECTORS.turn).length;
            const totalExpected = scrollbarOrder.size;
            if (totalExpected > turnMap.size || (afterPhase1Turns > 0 && turnMap.size < afterPhase1Turns)) {
                scrollContainer.scrollTo({ top: 0, behavior: 'instant' });
                await waitForViewportTurnsToMount(scrollContainer, scanToken);

                for (let step = 0; step < 800; step++) {
                    if (scanToken !== currentScanToken || !isSearchOpen) {
                        scrollContainer.scrollTo({ top: savedScrollTop, behavior: 'instant' });
                        return null;
                    }

                    const { lowestRenderedBottom } = captureAllRenderedInDom();
                    updateScanProgress(turnMap.size, totalExpected, scrollContainer);

                    const cRect = scrollContainer.getBoundingClientRect();
                    const maxScrollTop = Math.max(
                        0,
                        scrollContainer.scrollHeight - scrollContainer.clientHeight
                    );
                    if (scrollContainer.scrollTop >= maxScrollTop - 2) break;

                    const viewportStep = Math.max(220, Math.floor(scrollContainer.clientHeight * 0.65));
                    const jumpPast =
                        lowestRenderedBottom > cRect.bottom + 80
                            ? scrollContainer.scrollTop +
                              (lowestRenderedBottom - cRect.top) -
                              Math.floor(scrollContainer.clientHeight * 0.25)
                            : scrollContainer.scrollTop + viewportStep;

                    const nextTop = Math.min(
                        maxScrollTop,
                        Math.max(scrollContainer.scrollTop + viewportStep, jumpPast)
                    );
                    if (nextTop <= scrollContainer.scrollTop + 1) break;

                    scrollContainer.scrollTo({ top: nextTop, behavior: 'instant' });
                    await waitForViewportTurnsToMount(scrollContainer, scanToken);
                }
            }

            if (scanToken !== currentScanToken || !isSearchOpen) {
                scrollContainer.scrollTo({ top: savedScrollTop, behavior: 'instant' });
                return null;
            }

            const finalOrder = getScrollbarTurnOrderMap();
            cachedTurnsByKey = turnMap;
            cachedTurnList = Array.from(turnMap.values()).sort((a, b) => {
                if (a.turnId && b.turnId && finalOrder.has(a.turnId) && finalOrder.has(b.turnId)) {
                    return finalOrder.get(a.turnId) - finalOrder.get(b.turnId);
                }
                return a.seq - b.seq;
            });
            cachedTurnList.forEach((entry, i) => {
                entry.order = i;
            });

            hasCompletedFullScan = true;
            chatCacheDirty = false;
            lastScrollbarCount = document.querySelectorAll(SELECTORS.scrollbarButtons).length;
            lastDomTurnCount = document.querySelectorAll(SELECTORS.turn).length;

            return savedScrollTop;
        } finally {
            isScanningChat = false;
        }
    }

    function findLiveTurnElement(matchOrRecord) {
        if (matchOrRecord.turnId) {
            const byId = document.getElementById(matchOrRecord.turnId);
            if (byId) return byId;
        }
        if (matchOrRecord.turnElement && matchOrRecord.turnElement.isConnected) {
            return matchOrRecord.turnElement;
        }
        if (matchOrRecord.turnEl && matchOrRecord.turnEl.isConnected) {
            return matchOrRecord.turnEl;
        }
        if (matchOrRecord.turnKey && !matchOrRecord.turnKey.startsWith('id:')) {
            const safeKey = CSS.escape(matchOrRecord.turnKey);
            const byAttr = document.querySelector(`${SELECTORS.turn}[data-custom-turn-key="${safeKey}"]`);
            if (byAttr) return byAttr;
        }
        return null;
    }

    function findMatchesFromTurnList(turnList, query, caseSensitive) {
        const matches = [];
        let truncated = false;

        if (!query || !query.trim()) return { matches, truncated };

        const regex = new RegExp(escapeRegExp(query), caseSensitive ? 'g' : 'gi');

        for (const turnRec of turnList) {
            const text = turnRec.fullText;
            if (!text) continue;

            const liveTurn = findLiveTurnElement(turnRec);
            const liveTurnMatches =
                liveTurn && !isTurnEmptyPlaceholder(liveTurn)
                    ? findLiveMatchesInTurn(liveTurn, query, caseSensitive)
                    : null;

            regex.lastIndex = 0;
            let occIndex = 0;
            let m;
            while ((m = regex.exec(text)) !== null) {
                if (m[0].length === 0) {
                    regex.lastIndex++;
                    continue;
                }

                const liveMatch =
                    liveTurnMatches && occIndex < liveTurnMatches.length
                        ? liveTurnMatches[occIndex]
                        : null;

                matches.push({
                    turnKey: turnRec.key,
                    turnOrder: turnRec.order,
                    turnId: turnRec.turnId,
                    turnTop: turnRec.turnTop,
                    turnElement: liveTurn || turnRec.turnEl || null,
                    matchOffsetInTurn: m.index,
                    matchLength: m[0].length,
                    occurrenceInTurn: occIndex,
                    range: liveMatch ? liveMatch.range : null,
                    marks: null
                });

                occIndex++;
                if (matches.length >= MAX_SEARCH_MATCHES) {
                    truncated = true;
                    return { matches, truncated };
                }
            }
        }

        return { matches, truncated };
    }

    function refreshLiveRangesForMountedTurns() {
        if (!lastExecutedQuery || !lastExecutedQuery.trim() || searchMatches.length === 0) return;

        const matchesByTurn = new Map();
        for (const match of searchMatches) {
            const liveTurn = findLiveTurnElement(match);
            if (!liveTurn || isTurnEmptyPlaceholder(liveTurn)) {
                match.range = null;
                continue;
            }
            match.turnElement = liveTurn;
            if (match.range && match.range.startContainer.isConnected) {
                continue;
            }
            let list = matchesByTurn.get(liveTurn);
            if (!list) {
                list = [];
                matchesByTurn.set(liveTurn, list);
            }
            list.push(match);
        }

        for (const [turnEl, turnMatches] of matchesByTurn) {
            const liveResults = findLiveMatchesInTurn(
                turnEl,
                lastExecutedQuery,
                lastExecutedCaseSensitive
            );
            for (const match of turnMatches) {
                let resolved = null;
                if (match.occurrenceInTurn < liveResults.length) {
                    resolved = liveResults[match.occurrenceInTurn];
                } else if (liveResults.length > 0) {
                    resolved = liveResults.reduce((best, cur) =>
                        Math.abs(cur.offset - match.matchOffsetInTurn) <
                        Math.abs(best.offset - match.matchOffsetInTurn)
                            ? cur
                            : best
                    );
                }
                match.range = resolved ? resolved.range : null;
            }
        }
    }

    function clearFallbackMarks() {
        if (fallbackMarks.length === 0) return;

        isApplyingFallbackMarks = true;
        try {
            const parents = new Set();
            for (const mark of fallbackMarks) {
                const parent = mark.parentNode;
                if (!parent) continue;
                parents.add(parent);
                while (mark.firstChild) {
                    parent.insertBefore(mark.firstChild, mark);
                }
                mark.remove();
            }
            for (const parent of parents) {
                if (parent.isConnected) parent.normalize();
            }
        } finally {
            fallbackMarks = [];
            isApplyingFallbackMarks = false;
        }
    }

    function clearHighlights() {
        if (SUPPORTS_CSS_HIGHLIGHT) {
            CSS.highlights.delete(SEARCH_MATCH_HIGHLIGHT);
            CSS.highlights.delete(SEARCH_ACTIVE_HIGHLIGHT);
        }
        clearFallbackMarks();
    }

    function applyFallbackMarks(matches) {
        const liveMatches = matches.filter((m) => m.range && m.range.startContainer.isConnected);
        if (liveMatches.length === 0) return;

        const slices = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);

        for (const match of liveMatches) {
            match.marks = [];
            const { startContainer, startOffset, endContainer, endOffset } = match.range;

            if (startContainer === endContainer) {
                if (startContainer.nodeType === Node.TEXT_NODE && endOffset > startOffset) {
                    slices.push({ node: startContainer, start: startOffset, end: endOffset, match });
                }
                continue;
            }

            walker.currentNode = startContainer;
            let node = startContainer;
            while (node) {
                if (node.nodeType === Node.TEXT_NODE) {
                    const s = node === startContainer ? startOffset : 0;
                    const e = node === endContainer ? endOffset : node.nodeValue.length;
                    if (e > s) {
                        slices.push({ node, start: s, end: e, match });
                    }
                }
                if (node === endContainer) break;
                node = walker.nextNode();
            }
        }

        isApplyingFallbackMarks = true;
        try {
            for (let i = slices.length - 1; i >= 0; i--) {
                const { node, start, end, match } = slices[i];
                if (!node.isConnected || start >= node.nodeValue.length) continue;

                const clampedEnd = Math.min(end, node.nodeValue.length);
                if (clampedEnd <= start) continue;

                let targetNode = node;
                if (start > 0) {
                    targetNode = targetNode.splitText(start);
                }
                if (clampedEnd - start < targetNode.nodeValue.length) {
                    targetNode.splitText(clampedEnd - start);
                }

                const mark = document.createElement('mark');
                mark.setAttribute(SEARCH_MARK_ATTR, 'match');
                targetNode.parentNode.insertBefore(mark, targetNode);
                mark.appendChild(targetNode);

                match.marks.unshift(mark);
                fallbackMarks.push(mark);
            }
        } finally {
            isApplyingFallbackMarks = false;
        }
    }

    function applyVisibleHighlights() {
        clearHighlights();

        if (SUPPORTS_CSS_HIGHLIGHT) {
            const allHighlight = new Highlight();
            allHighlight.priority = 1;
            let hasAny = false;
            for (const match of searchMatches) {
                if (match.range && match.range.startContainer.isConnected) {
                    allHighlight.add(match.range);
                    hasAny = true;
                }
            }
            if (hasAny) {
                CSS.highlights.set(SEARCH_MATCH_HIGHLIGHT, allHighlight);
            }
            updateActiveHighlightOnly();
        } else {
            applyFallbackMarks(searchMatches);
            updateActiveHighlightOnly();
        }
    }

    function updateActiveHighlightOnly() {
        const activeMatch =
            activeMatchIndex >= 0 && activeMatchIndex < searchMatches.length
                ? searchMatches[activeMatchIndex]
                : null;

        if (SUPPORTS_CSS_HIGHLIGHT) {
            if (activeMatch && activeMatch.range && activeMatch.range.startContainer.isConnected) {
                const activeHighlight = new Highlight(activeMatch.range);
                activeHighlight.priority = 2;
                CSS.highlights.set(SEARCH_ACTIVE_HIGHLIGHT, activeHighlight);
            } else {
                CSS.highlights.delete(SEARCH_ACTIVE_HIGHLIGHT);
            }
            return;
        }

        for (const mark of fallbackMarks) {
            mark.setAttribute(SEARCH_MARK_ATTR, 'match');
        }
        if (activeMatch && activeMatch.marks) {
            for (const mark of activeMatch.marks) {
                mark.setAttribute(SEARCH_MARK_ATTR, 'active');
            }
        }
    }

    function clearSearchResults() {
        clearHighlights();
        searchMatches = [];
        searchMatchesTruncated = false;
        activeMatchIndex = -1;
        lastExecutedQuery = '';
        hasExecutedSearch = false;
        updateSearchUI();
    }

    function updateSearchUI() {
        if (!searchCountEl || !searchPrevBtn || !searchNextBtn) return;

        if (!hasExecutedSearch || !lastExecutedQuery.trim()) {
            searchCountEl.textContent = '';
            searchCountEl.classList.remove('is-empty');
        } else {
            const total = searchMatches.length;
            const current = activeMatchIndex >= 0 ? activeMatchIndex + 1 : 0;
            const suffix = searchMatchesTruncated ? '+' : '';
            searchCountEl.textContent = `${current} / ${total}${suffix}`;
            searchCountEl.classList.toggle('is-empty', total === 0);
        }

        const total = searchMatches.length;
        searchPrevBtn.disabled = total === 0 || isScanningChat;
        searchNextBtn.disabled = total === 0 || isScanningChat;
    }

    function getMatchTargetElement(match) {
        if (match.marks && match.marks.length > 0 && match.marks[0].isConnected) {
            return match.marks[0];
        }
        if (!match.range || !match.range.startContainer.isConnected) return null;
        const container = match.range.startContainer;
        return container.nodeType === Node.TEXT_NODE ? container.parentElement : container;
    }

    function getMatchTargetRect(match, fallbackEl) {
        if (match.marks && match.marks.length > 0 && match.marks[0].isConnected) {
            const rect = match.marks[0].getBoundingClientRect();
            if (rect.width > 0 || rect.height > 0) return rect;
        } else if (match.range && match.range.startContainer.isConnected) {
            const rects = match.range.getClientRects();
            for (const r of rects) {
                if (r.width > 0 || r.height > 0) return r;
            }
            const rect = match.range.getBoundingClientRect();
            if (rect.width > 0 || rect.height > 0) return rect;
        }
        return fallbackEl ? fallbackEl.getBoundingClientRect() : null;
    }

    function scrollMatchIntoView(match) {
        const targetEl = getMatchTargetElement(match);
        const rect = getMatchTargetRect(match, targetEl);
        if (!targetEl || !rect) return;

        let virtualTop = rect.top;
        let virtualBottom = rect.bottom;
        let virtualLeft = rect.left;
        let virtualRight = rect.right;
        let centerY = rect.top + rect.height / 2;
        let centerX = rect.left + rect.width / 2;

        const ancestors = [];
        let el = targetEl;
        while (el) {
            ancestors.push(el);
            el = el.parentElement;
        }
        if (document.scrollingElement && !ancestors.includes(document.scrollingElement)) {
            ancestors.push(document.scrollingElement);
        }

        for (const container of ancestors) {
            const canScrollY = isVerticallyScrollable(container);
            const canScrollX = isHorizontallyScrollable(container);
            if (!canScrollY && !canScrollX) continue;

            const isRoot = container === document.scrollingElement;
            const cRect = isRoot
                ? {
                      top: 0,
                      bottom: window.innerHeight,
                      left: 0,
                      right: window.innerWidth,
                      width: window.innerWidth,
                      height: window.innerHeight
                  }
                : container.getBoundingClientRect();

            let nextTop = container.scrollTop;
            let nextLeft = container.scrollLeft;
            let appliedDy = 0;
            let appliedDx = 0;

            if (canScrollY && cRect.height > 0) {
                const padY = Math.min(72, Math.max(16, cRect.height * 0.18));
                const comfortTop = cRect.top + padY;
                const comfortBottom = cRect.bottom - padY;

                if (virtualTop < comfortTop || virtualBottom > comfortBottom) {
                    const dy = centerY - (cRect.top + cRect.height / 2);
                    const maxTop = Math.max(0, container.scrollHeight - container.clientHeight);
                    nextTop = Math.max(0, Math.min(maxTop, container.scrollTop + dy));
                    appliedDy = nextTop - container.scrollTop;
                }
            }

            if (canScrollX && cRect.width > 0) {
                const padX = Math.min(32, Math.max(8, cRect.width * 0.1));
                const comfortLeft = cRect.left + padX;
                const comfortRight = cRect.right - padX;

                if (virtualLeft < comfortLeft || virtualRight > comfortRight) {
                    const dx = centerX - (cRect.left + cRect.width / 2);
                    const maxLeft = Math.max(0, container.scrollWidth - container.clientWidth);
                    nextLeft = Math.max(0, Math.min(maxLeft, container.scrollLeft + dx));
                    appliedDx = nextLeft - container.scrollLeft;
                }
            }

            if (Math.abs(appliedDy) >= 1 || Math.abs(appliedDx) >= 1) {
                if (isRoot) {
                    window.scrollTo({ top: nextTop, left: nextLeft, behavior: 'smooth' });
                } else {
                    container.scrollTo({ top: nextTop, left: nextLeft, behavior: 'smooth' });
                }
                virtualTop -= appliedDy;
                virtualBottom -= appliedDy;
                centerY -= appliedDy;
                virtualLeft -= appliedDx;
                virtualRight -= appliedDx;
                centerX -= appliedDx;
            }
        }
    }

    async function waitForTurnToRender(turn, navToken) {
        if (!turn) return false;
        const ok = await waitUntil(() => {
            if (navToken !== currentNavToken) return true;
            return !turn.isConnected || !isTurnEmptyPlaceholder(turn);
        }, 1200, 25);
        if (ok && navToken === currentNavToken) {
            await nextFrame();
            await sleep(40);
        }
        return ok;
    }

    async function ensureMatchMounted(match, navToken) {
        let liveTurn = findLiveTurnElement(match);
        if (liveTurn && !isTurnEmptyPlaceholder(liveTurn) && match.range && match.range.startContainer.isConnected) {
            return liveTurn;
        }

        const scrollContainer = getPrimaryChatScrollContainer();

        // 1. If turn shell is in DOM, bring it directly into scrollContainer's view
        if (liveTurn) {
            if (scrollContainer) {
                const cRect = scrollContainer.getBoundingClientRect();
                const tRect = liveTurn.getBoundingClientRect();
                const targetTop =
                    scrollContainer.scrollTop +
                    (tRect.top - cRect.top) -
                    Math.max(40, cRect.height * 0.25);
                scrollContainer.scrollTo({ top: Math.max(0, targetTop), behavior: 'instant' });
            } else {
                liveTurn.scrollIntoView({ block: 'center', behavior: 'instant' });
            }
            await waitForTurnToRender(liveTurn, navToken);
            if (navToken !== currentNavToken) return null;
            if (liveTurn.isConnected && !isTurnEmptyPlaceholder(liveTurn)) {
                return liveTurn;
            }
        }

        // 2. If turn has a native scrollbar button, click it to jump natively
        if (match.turnId) {
            const navBtn = document.querySelector(
                `ms-prompt-scrollbar button[aria-controls="${CSS.escape(match.turnId)}"], ` +
                    `ms-items-scrollbar button[aria-controls="${CSS.escape(match.turnId)}"]`
            );
            if (navBtn) {
                navBtn.click();
                await sleep(60);
                if (navToken !== currentNavToken) return null;
                liveTurn = findLiveTurnElement(match);
                if (liveTurn) {
                    await waitForTurnToRender(liveTurn, navToken);
                    if (navToken !== currentNavToken) return null;
                    if (!isTurnEmptyPlaceholder(liveTurn)) return liveTurn;
                }
            }
        }

        // 3. Scroll directly to the cached Y offset and nudge if virtual heights shifted
        if (scrollContainer) {
            const approxTop = Math.max(0, match.turnTop - scrollContainer.clientHeight * 0.35);
            scrollContainer.scrollTo({ top: approxTop, behavior: 'instant' });
            await nextFrame();
            await sleep(40);

            for (let attempt = 0; attempt < 12; attempt++) {
                if (navToken !== currentNavToken) return null;

                liveTurn = findLiveTurnElement(match);
                if (liveTurn) {
                    const cRect = scrollContainer.getBoundingClientRect();
                    const tRect = liveTurn.getBoundingClientRect();
                    if (tRect.bottom < cRect.top || tRect.top > cRect.bottom) {
                        const targetTop =
                            scrollContainer.scrollTop +
                            (tRect.top - cRect.top) -
                            Math.max(40, cRect.height * 0.25);
                        scrollContainer.scrollTo({ top: Math.max(0, targetTop), behavior: 'instant' });
                    }
                    await waitForTurnToRender(liveTurn, navToken);
                    if (navToken !== currentNavToken) return null;
                    if (liveTurn.isConnected && !isTurnEmptyPlaceholder(liveTurn)) {
                        return liveTurn;
                    }
                }

                const mounted = Array.from(document.querySelectorAll(SELECTORS.turn));
                const orders = mounted
                    .map((t) => cachedTurnsByKey.get(getExistingTurnKey(t))?.order)
                    .filter((o) => typeof o === 'number');

                if (orders.length > 0 && typeof match.turnOrder === 'number') {
                    const minOrd = Math.min(...orders);
                    const maxOrd = Math.max(...orders);
                    const step = Math.max(250, Math.floor(scrollContainer.clientHeight * 0.65));

                    if (match.turnOrder < minOrd) {
                        scrollContainer.scrollTo({
                            top: Math.max(0, scrollContainer.scrollTop - step),
                            behavior: 'instant'
                        });
                        await sleep(45);
                        continue;
                    }
                    if (match.turnOrder > maxOrd) {
                        scrollContainer.scrollTo({
                            top: Math.min(scrollContainer.scrollHeight, scrollContainer.scrollTop + step),
                            behavior: 'instant'
                        });
                        await sleep(45);
                        continue;
                    }
                }

                // Fallback: match by exact turn text if node lost its ID/key
                const expectedText = cachedTurnsByKey.get(match.turnKey)?.fullText;
                if (expectedText) {
                    for (const t of mounted) {
                        if (!isTurnEmptyPlaceholder(t) && collectTurnText(t).fullText === expectedText) {
                            return t;
                        }
                    }
                }
                break;
            }
        }

        return liveTurn && !isTurnEmptyPlaceholder(liveTurn) ? liveTurn : null;
    }

    async function goToMatch(index) {
        if (searchMatches.length === 0) return;

        const navToken = ++currentNavToken;
        const wrappedIndex = ((index % searchMatches.length) + searchMatches.length) % searchMatches.length;
        activeMatchIndex = wrappedIndex;

        updateSearchUI();

        const match = searchMatches[wrappedIndex];

        // Mount & resolve live range if the match is currently off-screen / virtualized
        if (!match.range || !match.range.startContainer.isConnected) {
            const mountedTurn = await ensureMatchMounted(match, navToken);
            if (navToken !== currentNavToken || !mountedTurn) return;

            match.turnElement = mountedTurn;
            if (!SUPPORTS_CSS_HIGHLIGHT) clearFallbackMarks();
            refreshLiveRangesForMountedTurns();
            applyVisibleHighlights();
        } else {
            if (!SUPPORTS_CSS_HIGHLIGHT && fallbackMarks.length === 0) {
                applyVisibleHighlights();
            } else {
                updateActiveHighlightOnly();
            }
        }

        if (navToken !== currentNavToken) return;

        const targetEl = getMatchTargetElement(match);
        if (!targetEl) return;

        const panel = targetEl.closest('mat-expansion-panel');
        const header = panel ? panel.querySelector(':scope > mat-expansion-panel-header') : null;
        if (header && header.getAttribute('aria-expanded') === 'false') {
            header.click();
            await waitUntil(() => {
                if (navToken !== currentNavToken) return true;
                if (header.getAttribute('aria-expanded') !== 'true') return false;
                const r = getMatchTargetRect(match, targetEl);
                return Boolean(r && (r.width > 0 || r.height > 0));
            }, 600, 30);
            if (navToken !== currentNavToken) return;
            await sleep(220);
            if (navToken !== currentNavToken) return;
        }

        scrollMatchIntoView(match);
    }

    function jumpToNextMatch() {
        if (searchMatches.length === 0) return;
        const nextIndex = activeMatchIndex < 0 ? 0 : activeMatchIndex + 1;
        goToMatch(nextIndex);
    }

    function jumpToPrevMatch() {
        if (searchMatches.length === 0) return;
        const prevIndex = activeMatchIndex < 0 ? searchMatches.length - 1 : activeMatchIndex - 1;
        goToMatch(prevIndex);
    }

    async function runSearch({ jump = true, jumpToLast = false } = {}) {
        const query = searchInput ? searchInput.value : '';
        lastSearchQuery = query;

        clearHighlights();

        if (!query || !query.trim()) {
            clearSearchResults();
            return;
        }

        const scanToken = ++currentScanToken;
        lastExecutedQuery = query;
        lastExecutedCaseSensitive = searchCaseSensitive;
        hasExecutedSearch = true;

        const scrollContainer = getPrimaryChatScrollContainer();
        let savedScrollTopBeforeScan = null;

        if (scrollContainer && needsFullVirtualScan(scrollContainer)) {
            searchPrevBtn.disabled = true;
            searchNextBtn.disabled = true;
            savedScrollTopBeforeScan = await scanEntireChat(scrollContainer, scanToken);
            if (scanToken !== currentScanToken || !isSearchOpen) return;
        } else {
            syncMountedTurnsIntoCache(scrollContainer);
            lastScrollbarCount = document.querySelectorAll(SELECTORS.scrollbarButtons).length;
            lastDomTurnCount = document.querySelectorAll(SELECTORS.turn).length;
        }

        const { matches, truncated } = findMatchesFromTurnList(
            cachedTurnList,
            query,
            searchCaseSensitive
        );

        searchMatches = matches;
        searchMatchesTruncated = truncated;

        if (matches.length === 0) {
            activeMatchIndex = -1;
            if (scrollContainer && savedScrollTopBeforeScan !== null) {
                scrollContainer.scrollTo({ top: savedScrollTopBeforeScan, behavior: 'instant' });
            }
            updateSearchUI();
            return;
        }

        const targetIndex = jumpToLast ? matches.length - 1 : 0;
        activeMatchIndex = jump || jumpToLast ? targetIndex : -1;

        applyVisibleHighlights();
        updateSearchUI();

        if ((jump || jumpToLast) && activeMatchIndex >= 0) {
            await goToMatch(activeMatchIndex);
        }
    }

    // =========================================================================
    // Feature 5: Auto-delete thoughts (Tools toggle + live deletion)
    // =========================================================================

    function loadAutoDeleteThoughtsSetting() {
        try {
            return window.localStorage.getItem(AUTO_DELETE_STORAGE_KEY) === 'true';
        } catch {
            return false;
        }
    }

    function saveAutoDeleteThoughtsSetting(enabled) {
        try {
            window.localStorage.setItem(AUTO_DELETE_STORAGE_KEY, enabled ? 'true' : 'false');
        } catch {
            // Ignore storage restrictions
        }
    }

    function ensureAutoDeleteStyles() {
        if (document.getElementById(AUTO_DELETE_STYLE_ID)) return;

        const style = document.createElement('style');
        style.id = AUTO_DELETE_STYLE_ID;
        style.textContent = `
            [${HIDDEN_THOUGHT_ATTR}="1"] {
                display: none !important;
            }
            #${AUTO_DELETE_ROW_ID} mat-slide-toggle,
            #${AUTO_DELETE_ROW_ID} button[role="switch"] {
                cursor: pointer;
            }
            #${AUTO_DELETE_ROW_ID}:not([data-cloned-native="1"]) {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                min-height: 36px;
                padding: 4px 0;
            }
            #${AUTO_DELETE_ROW_ID}:not([data-cloned-native="1"]) .custom-auto-delete-label {
                font-size: 13px;
                font-weight: 400;
                line-height: 1.4;
                margin: 0;
                color: inherit;
            }
            #${AUTO_DELETE_ROW_ID}:not([data-cloned-native="1"]) .custom-fallback-switch {
                position: relative;
                box-sizing: border-box;
                width: 36px;
                height: 20px;
                padding: 0;
                margin: 0;
                border: 1px solid light-dark(rgba(0, 0, 0, 0.32), rgba(255, 255, 255, 0.35));
                border-radius: 999px;
                background-color: light-dark(rgba(60, 64, 67, 0.14), rgba(255, 255, 255, 0.14));
                cursor: pointer;
                transition: background-color 0.15s ease, border-color 0.15s ease;
                flex: 0 0 auto;
            }
            #${AUTO_DELETE_ROW_ID}:not([data-cloned-native="1"]) .custom-fallback-switch::after {
                content: '';
                position: absolute;
                top: 2px;
                left: 2px;
                width: 14px;
                height: 14px;
                border-radius: 50%;
                background-color: light-dark(#5f6368, #c4c7c5);
                transition: transform 0.15s ease, background-color 0.15s ease;
            }
            #${AUTO_DELETE_ROW_ID}:not([data-cloned-native="1"]) .custom-fallback-switch[aria-checked="true"] {
                background-color: light-dark(#1a73e8, #8ab4f8);
                border-color: light-dark(#1a73e8, #8ab4f8);
            }
            #${AUTO_DELETE_ROW_ID}:not([data-cloned-native="1"]) .custom-fallback-switch[aria-checked="true"]::after {
                transform: translateX(16px);
                background-color: light-dark(#ffffff, #062e6f);
            }
        `;
        (document.head || document.documentElement).appendChild(style);
    }

    function findVisibleRunSettings() {
        for (const el of document.querySelectorAll(SELECTORS.runSettings)) {
            if (isVisible(el)) return el;
        }
        return null;
    }

    function findToolsSection(runSettings) {
        if (!runSettings) return null;

        let toolsHeader = null;
        for (const header of runSettings.querySelectorAll(SELECTORS.settingsGroupHeader)) {
            if (/^tools$/i.test(getLabelTextWithoutIcons(header))) {
                toolsHeader = header;
                break;
            }
        }

        let toolsGroup = toolsHeader
            ? toolsHeader.closest('.field-group, .settings-group, mat-expansion-panel')
            : null;

        // Language-agnostic fallback using known native tool selectors
        if (!toolsGroup || toolsGroup === runSettings) {
            const knownTool = runSettings.querySelector(SELECTORS.toolSwitchItems);
            if (knownTool) {
                const candidateGroup = knownTool.closest(
                    '.field-group, .settings-group, mat-expansion-panel'
                );
                if (candidateGroup && candidateGroup !== runSettings) {
                    toolsGroup = candidateGroup;
                    if (!toolsHeader) {
                        toolsHeader = toolsGroup.querySelector(SELECTORS.settingsGroupHeader);
                    }
                }
            }
        }

        const listItems = [];
        const seen = new Set();

        const addListItem = (item) => {
            if (!item || item.id === AUTO_DELETE_ROW_ID) return;
            if (item.matches(SELECTORS.settingsGroupHeader)) return;
            if (item.closest(`#${AUTO_DELETE_ROW_ID}`)) return;

            // If a tool row sits inside a custom element wrapper (e.g. ms-browse-as-a-tool), use the wrapper as list anchor
            const browseWrapper = item.closest('ms-browse-as-a-tool');
            const normalized =
                browseWrapper && (!toolsGroup || toolsGroup.contains(browseWrapper))
                    ? browseWrapper
                    : item;

            if (!seen.has(normalized)) {
                seen.add(normalized);
                listItems.push(normalized);
            }
        };

        if (toolsGroup && toolsGroup !== runSettings) {
            for (const el of toolsGroup.querySelectorAll(
                `${SELECTORS.toolSwitchItems}, ${SELECTORS.settingsItem}:not(${SELECTORS.settingsGroupHeader})`
            )) {
                addListItem(el);
            }
        } else if (toolsHeader) {
            let sibling = toolsHeader.nextElementSibling;
            while (sibling) {
                if (
                    sibling.matches('.settings-group-header, mat-divider') ||
                    sibling.querySelector('.settings-group-header')
                ) {
                    break;
                }
                if (sibling.matches(`${SELECTORS.toolSwitchItems}, ${SELECTORS.settingsItem}`)) {
                    addListItem(sibling);
                } else {
                    for (const nested of sibling.querySelectorAll(
                        `${SELECTORS.toolSwitchItems}, ${SELECTORS.settingsItem}`
                    )) {
                        addListItem(nested);
                    }
                }
                sibling = sibling.nextElementSibling;
            }
        }

        if (listItems.length === 0) return null;

        const visibleItems = listItems.filter(isVisible);
        if (visibleItems.length === 0) {
            return { collapsed: true, listItems, visibleItems, toolsGroup, toolsHeader };
        }

        return {
            collapsed: false,
            listItems,
            visibleItems,
            lastVisibleItem: visibleItems[visibleItems.length - 1],
            toolsGroup,
            toolsHeader
        };
    }

    function findTemplateToolRow(section, runSettings) {
        const preferredSelectors = [
            '[data-test-id="codeExecutionTooltip"]',
            '[data-test-id="browseAsAToolTooltip"]',
            '[data-test-id="searchAsAToolTooltip"]',
            '[data-test-id="structuredOutputTooltip"]',
            '[data-test-id="functionCallingTooltip"]'
        ];

        const resolveRow = (el) => {
            if (!el) return null;
            if (el.matches(SELECTORS.settingsItem)) return el;
            return el.querySelector(SELECTORS.settingsItem) || el.closest(SELECTORS.settingsItem) || el;
        };

        const roots = [section.toolsGroup, runSettings].filter(Boolean);
        for (const root of roots) {
            for (const sel of preferredSelectors) {
                const match = root.querySelector(sel);
                if (!match || match.id === AUTO_DELETE_ROW_ID) continue;
                const row = resolveRow(match);
                if (
                    row &&
                    row.id !== AUTO_DELETE_ROW_ID &&
                    isVisible(row) &&
                    row.querySelector('button[role="switch"], input[type="checkbox"]')
                ) {
                    return row;
                }
            }
        }

        for (const item of section.visibleItems) {
            const row = resolveRow(item);
            if (
                row &&
                row.id !== AUTO_DELETE_ROW_ID &&
                row.querySelector('button[role="switch"], input[type="checkbox"]')
            ) {
                return row;
            }
        }

        return null;
    }

    function syncAutoDeleteToggleVisual(row, enabled) {
        if (!row) return;

        const slideToggle = row.querySelector('mat-slide-toggle');
        if (slideToggle) {
            if (slideToggle.classList.contains('mat-mdc-slide-toggle-checked') !== enabled) {
                slideToggle.classList.toggle('mat-mdc-slide-toggle-checked', enabled);
            }
        }

        const switchBtn = row.querySelector('button[role="switch"], [role="switch"]');
        if (switchBtn) {
            const expectedAria = enabled ? 'true' : 'false';
            if (switchBtn.getAttribute('aria-checked') !== expectedAria) {
                switchBtn.setAttribute('aria-checked', expectedAria);
            }
            if (switchBtn.classList.contains('mdc-switch')) {
                if (switchBtn.classList.contains('mdc-switch--selected') !== enabled) {
                    switchBtn.classList.toggle('mdc-switch--selected', enabled);
                }
                if (switchBtn.classList.contains('mdc-switch--checked') !== enabled) {
                    switchBtn.classList.toggle('mdc-switch--checked', enabled);
                }
                if (switchBtn.classList.contains('mdc-switch--unselected') === enabled) {
                    switchBtn.classList.toggle('mdc-switch--unselected', !enabled);
                }
            }
        }

        const checkboxInput = row.querySelector('input[type="checkbox"]');
        if (checkboxInput && checkboxInput.checked !== enabled) {
            checkboxInput.checked = enabled;
        }
    }

    function setAutoDeleteThoughtsEnabled(enabled) {
        const nextVal = Boolean(enabled);
        const wasEnabled = autoDeleteThoughtsEnabled;
        autoDeleteThoughtsEnabled = nextVal;
        saveAutoDeleteThoughtsSetting(nextVal);

        const row = document.getElementById(AUTO_DELETE_ROW_ID);
        if (row) {
            syncAutoDeleteToggleVisual(row, nextVal);
        }

        if (!nextVal) {
            clearPendingAutoDeleteState();
        } else if (!wasEnabled) {
            // Only apply to newly completing thoughts after enabling; keep any currently-thinking turn armed
            markExistingTurnsAsHistorical({ includeActiveThinking: false });
            scheduleAutoDeleteScan();
        }
    }

    function createAutoDeleteRowFromNative(templateRow) {
        const row = templateRow.cloneNode(true);
        row.id = AUTO_DELETE_ROW_ID;
        row.dataset.clonedNative = '1';

        const stripAttrs = [
            'disabled',
            'aria-disabled',
            'aria-describedby',
            'aria-label',
            'cdk-describedby-host',
            'jsaction',
            'jslog',
            'mattooltip',
            'title',
            'style'
        ];
        const cleanNodeAttrs = (el, isRoot = false) => {
            if (!isRoot) {
                el.removeAttribute('id');
            }
            el.removeAttribute('for');
            el.removeAttribute('aria-labelledby');
            el.removeAttribute('aria-controls');
            el.removeAttribute('aria-owns');
            for (const attr of stripAttrs) {
                el.removeAttribute(attr);
            }
            for (const attr of Array.from(el.attributes)) {
                if (attr.name.startsWith('data-test')) {
                    el.removeAttribute(attr.name);
                }
            }
            el.classList.remove(
                'mat-mdc-slide-toggle-disabled',
                'mdc-switch--disabled',
                'cdk-focused',
                'cdk-mouse-focused',
                'cdk-keyboard-focused',
                'cdk-program-focused',
                'disabled'
            );
        };

        cleanNodeAttrs(row, true);
        for (const desc of row.querySelectorAll('*')) {
            cleanNodeAttrs(desc, false);
        }

        // Strip tool-specific extras (search sub-labels, edit buttons, badges, tooltips, hidden labels)
        for (const extra of row.querySelectorAll(
            '.search-source, .edit-function-declarations-button, button:not([role="switch"]), a, mat-select, [class*="badge" i], [class*="chip" i], [class*="subtitle" i], .cdk-visually-hidden, .sr-only, .visually-hidden'
        )) {
            extra.remove();
        }

        const collectTextNodes = (excludeToggle) => {
            const nodes = [];
            const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
            let node;
            while ((node = walker.nextNode())) {
                if (!node.nodeValue || node.nodeValue.trim().length === 0) continue;
                const parent = node.parentElement;
                if (!parent) continue;
                if (parent.closest(`${SELECTORS.icon}, svg, script, style`)) continue;
                if (excludeToggle && parent.closest('mat-slide-toggle, .mdc-switch, [role="switch"]')) continue;
                nodes.push(node);
            }
            return nodes;
        };

        let labelNodes = collectTextNodes(true);
        if (labelNodes.length === 0) {
            labelNodes = collectTextNodes(false);
        }

        if (labelNodes.length > 0) {
            const preferredNode =
                labelNodes.find((n) =>
                    n.parentElement.closest(
                        '.item-description, h1, h2, h3, h4, p, [class*="title" i], [class*="label" i], [class*="name" i]'
                    )
                ) || labelNodes[0];

            preferredNode.nodeValue = 'Auto-delete thoughts';

            // Clear every other non-icon text node (including cloned descriptions or switch <label> text)
            for (const n of collectTextNodes(false)) {
                if (n === preferredNode) continue;
                const p = n.parentElement;
                n.nodeValue = '';
                if (
                    p &&
                    p !== row &&
                    !p.closest('mat-slide-toggle, .item-input-toggle') &&
                    p.textContent.trim() === '' &&
                    p.children.length === 0 &&
                    !p.contains(preferredNode)
                ) {
                    p.remove();
                }
            }
        } else {
            const fallbackTitle = document.createElement('span');
            fallbackTitle.textContent = 'Auto-delete thoughts';
            const aboutArea = row.querySelector('.item-description, .item-about');
            if (aboutArea) {
                aboutArea.prepend(fallbackTitle);
            } else {
                row.prepend(fallbackTitle);
            }
        }

        row.title = 'Automatically delete model thoughts right after text output begins';

        const switchBtn = row.querySelector('button[role="switch"], [role="switch"]');
        if (switchBtn) {
            if (switchBtn.tagName === 'BUTTON') switchBtn.type = 'button';
            switchBtn.disabled = false;
            switchBtn.setAttribute('aria-label', 'Auto-delete thoughts');
        }

        const clickTarget = row.querySelector('mat-slide-toggle') || switchBtn || row;
        clickTarget.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            setAutoDeleteThoughtsEnabled(!autoDeleteThoughtsEnabled);
        });

        syncAutoDeleteToggleVisual(row, autoDeleteThoughtsEnabled);
        return row;
    }

    function createFallbackAutoDeleteRow() {
        const row = document.createElement('div');
        row.id = AUTO_DELETE_ROW_ID;
        row.className = 'settings-item';
        row.title = 'Automatically delete model thoughts right after text output begins';

        const label = document.createElement('span');
        label.className = 'custom-auto-delete-label';
        label.textContent = 'Auto-delete thoughts';

        const switchBtn = document.createElement('button');
        switchBtn.type = 'button';
        switchBtn.className = 'custom-fallback-switch';
        switchBtn.setAttribute('role', 'switch');
        switchBtn.setAttribute('aria-label', 'Auto-delete thoughts');

        switchBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            setAutoDeleteThoughtsEnabled(!autoDeleteThoughtsEnabled);
        });

        row.append(label, switchBtn);
        syncAutoDeleteToggleVisual(row, autoDeleteThoughtsEnabled);
        return row;
    }

    const runSettingsObserver = new MutationObserver(() => {
        scheduleToolsToggleSync();
    });

    function scheduleToolsToggleSync() {
        if (toolsToggleSyncQueued) return;
        toolsToggleSyncQueued = true;
        requestAnimationFrame(() => {
            toolsToggleSyncQueued = false;
            ensureAutoDeleteToolsToggle();
        });
    }

    function ensureAutoDeleteToolsToggle() {
        ensureAutoDeleteStyles();

        const runSettings = findVisibleRunSettings();
        const existingRow = document.getElementById(AUTO_DELETE_ROW_ID);

        if (!runSettings) {
            if (observedRunSettings) {
                runSettingsObserver.disconnect();
                observedRunSettings = null;
            }
            return;
        }

        if (observedRunSettings !== runSettings) {
            runSettingsObserver.disconnect();
            observedRunSettings = runSettings;
            runSettingsObserver.observe(runSettings, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ['style', 'class', 'hidden', 'aria-expanded']
            });
        }

        const section = findToolsSection(runSettings);
        if (!section || section.collapsed || !section.lastVisibleItem) {
            if (existingRow) existingRow.remove();
            return;
        }

        const anchor = section.lastVisibleItem;
        const templateRow = findTemplateToolRow(section, runSettings);

        let row = existingRow;
        if (!row) {
            row = templateRow
                ? createAutoDeleteRowFromNative(templateRow)
                : createFallbackAutoDeleteRow();
        } else if (row.dataset.clonedNative !== '1' && templateRow) {
            const upgraded = createAutoDeleteRowFromNative(templateRow);
            row.replaceWith(upgraded);
            row = upgraded;
        } else {
            syncAutoDeleteToggleVisual(row, autoDeleteThoughtsEnabled);
        }

        const alreadyInPlace =
            row.parentElement === anchor.parentElement &&
            anchor.nextElementSibling === row;

        if (!alreadyInPlace) {
            anchor.after(row);
        }
    }

    // --- Live thought detection & deletion ---

    function findTurnOptionsButton(turn) {
        if (!turn) return null;
        const direct = turn.querySelector(SELECTORS.turnOptionsBtn);
        if (direct) return direct;

        const fallbackSelectors = [
            'button[aria-label*="More options" i]',
            'button[aria-label*="View more actions" i]',
            'button[aria-label*="More actions" i]',
            'button[aria-label*="Open options" i]',
            'button[aria-haspopup="menu"]',
            'button.mat-mdc-menu-trigger'
        ];

        for (const sel of fallbackSelectors) {
            for (const btn of turn.querySelectorAll(sel)) {
                if (isInsideThought(btn)) continue;
                const icon = btn.querySelector(SELECTORS.icon);
                const iconName = icon ? icon.textContent.trim() : '';
                if (
                    iconName === 'more_vert' ||
                    iconName === 'more_horiz' ||
                    /more|options|actions/i.test(btn.getAttribute('aria-label') || '')
                ) {
                    return btn;
                }
            }
        }
        return null;
    }

    function isThoughtHeaderElement(el) {
        if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
        if (!el.matches(THOUGHT_HEADER_CANDIDATE_SELECTOR)) return false;
        if (el.closest(NON_THOUGHT_MARKDOWN_SELECTOR)) return false;
        const label = getLabelTextWithoutIcons(el);
        return THOUGHT_HEADER_TEXT_RE.test(label);
    }

    function isThoughtStepDetailContainer(el) {
        if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
        if (el.querySelector(NON_THOUGHT_STEP_CONTENT_SELECTOR)) {
            return false;
        }
        if (
            el.matches('[class*="thought" i], [class*="thinking" i], [class*="thou" i]') ||
            el.querySelector(
                'ms-conversation-markdown.scroll-box[class*="thou" i], ms-conversation-markdown[class*="thought" i], ms-conversation-markdown[class*="thinking" i], [class*="thought" i], [class*="thinking" i], .thinking-shimmer, [class*="thinking-shimmer" i]'
            )
        ) {
            return true;
        }

        const stepWrapper = el.parentElement;
        if (stepWrapper) {
            if (stepWrapper.matches('[class*="thought" i], [class*="thinking" i]')) {
                return true;
            }
            const header =
                (el.previousElementSibling &&
                el.previousElementSibling.matches(
                    'mat-expansion-panel-header, [class*="step-header" i], [class*="header" i], button'
                )
                    ? el.previousElementSibling
                    : null) ||
                stepWrapper.querySelector(
                    ':scope > mat-expansion-panel-header, :scope > [class*="step-header" i], :scope > [class*="thought-header" i], :scope > [class*="thinking-header" i], :scope > button'
                );

            if (header && !el.contains(header)) {
                const label = getLabelTextWithoutIcons(header);
                if (THOUGHT_HEADER_TEXT_RE.test(label)) return true;
                if (
                    /\b(function|tool|search|grounding|url|browse|code|execution|maps|file)\b/i.test(
                        label
                    )
                ) {
                    return false;
                }
            }
        }

        if (
            el.querySelector('ms-conversation-markdown.scroll-box') &&
            !el.querySelector('ms-code-block')
        ) {
            return true;
        }

        return false;
    }

    function isInsideThought(node) {
        if (!node) return false;
        const el = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
        if (!el) return false;

        if (el.closest(SELECTORS.thoughtChunk)) return true;
        if (el.closest(`[${HIDDEN_THOUGHT_ATTR}="1"]`)) return true;

        const stepDetail = el.closest(SELECTORS.thoughtStepDetail);
        if (stepDetail && isThoughtStepDetailContainer(stepDetail)) return true;

        const headerEl = el.closest(THOUGHT_HEADER_CANDIDATE_SELECTOR);
        if (headerEl && isThoughtHeaderElement(headerEl)) return true;

        return false;
    }

    function findThoughtElementsInTurn(turn, { includeHidden = false } = {}) {
        if (!turn || !turn.isConnected) return [];

        const candidates = [];
        const addCandidate = (el) => {
            if (!el || !el.isConnected) return;
            if (!includeHidden && el.closest(`[${HIDDEN_THOUGHT_ATTR}="1"]`)) return;
            if (!candidates.includes(el)) candidates.push(el);
        };

        for (const el of turn.querySelectorAll(SELECTORS.thoughtChunk)) {
            addCandidate(el);
        }
        for (const el of turn.querySelectorAll(SELECTORS.thoughtStepDetail)) {
            if (isThoughtStepDetailContainer(el)) addCandidate(el);
        }
        for (const el of turn.querySelectorAll(THOUGHT_HEADER_CANDIDATE_SELECTOR)) {
            if (isThoughtHeaderElement(el)) addCandidate(el);
        }

        // Keep only outermost matched elements
        return candidates.filter(
            (el) => !candidates.some((other) => other !== el && other.contains(el))
        );
    }

    function hasThoughtInTurn(turn, opts = {}) {
        return findThoughtElementsInTurn(turn, opts).length > 0;
    }

    function isUserTurn(turn) {
        if (!turn) return false;
        const role = (
            turn.getAttribute('data-turn-role') ||
            turn.getAttribute('data-role') ||
            ''
        ).toLowerCase();
        if (role === 'user') return true;
        if (role === 'model' || role === 'assistant') return false;

        if (
            turn.classList.contains('user') ||
            turn.classList.contains('user-turn') ||
            turn.classList.contains('user-message')
        ) {
            return true;
        }

        if (
            turn.querySelector(
                '.chat-turn-container.user, .user-prompt-container, .user-turn-container, .user-bubble, [class*="user-bubble" i], [data-turn-role="User" i], [data-role="user" i]'
            )
        ) {
            return true;
        }

        const authorLabel = turn.querySelector('.author-label');
        if (
            authorLabel &&
            !authorLabel.closest(SELECTORS.outputContentChunks) &&
            /^user$/i.test(authorLabel.textContent.trim())
        ) {
            return true;
        }

        return false;
    }

    function isModelGenerating() {
        if (document.querySelector(SELECTORS.stopBtn)) return true;
        for (const btn of document.querySelectorAll(
            'run-button button, ms-prompt-box button, .prompt-box-container button, footer button'
        )) {
            const icon = btn.querySelector(SELECTORS.icon);
            const iconName = icon ? icon.textContent.trim() : '';
            if (iconName === 'stop' || iconName === 'stop_circle') return true;
        }
        if (document.querySelector('.thinking-shimmer, [class*="thinking-shimmer" i]')) {
            return true;
        }
        return false;
    }

    function extractCleanNonThoughtText(root, { ignoreThoughtHeaders = false } = {}) {
        if (!root || !root.isConnected) return '';
        let text = '';
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
            const val = node.nodeValue;
            if (!val || !val.trim()) continue;

            const parent = node.parentElement;
            if (!parent) continue;
            if (SEARCH_EXCLUDED_TAGS.has(parent.tagName)) continue;
            if (parent.closest(THOUGHT_OUTPUT_EXCLUDED_SELECTOR)) continue;
            if (parent.closest('button, [role="button"], mat-icon, ms-chat-turn-options')) continue;
            if (isInsideThought(parent)) continue;
            if (ignoreThoughtHeaders && THOUGHT_HEADER_TEXT_RE.test(val.trim())) continue;

            text += val;
            if (text.trim().length > 0) return text;
        }
        return text;
    }

    function hasNonThoughtOutputText(turn) {
        if (!turn || !turn.isConnected || isUserTurn(turn)) return false;

        const chunks = turn.querySelectorAll(SELECTORS.outputContentChunks);
        for (const chunk of chunks) {
            if (isInsideThought(chunk)) continue;
            if (chunk.closest(THOUGHT_OUTPUT_EXCLUDED_SELECTOR)) continue;
            if (extractCleanNonThoughtText(chunk).trim().length > 0) {
                return true;
            }
        }

        if (chunks.length === 0) {
            const turnContent = turn.querySelector(
                '.turn-content, .model-turn-container, .chat-turn-container.model, [class*="model-bubble" i], .message-content'
            );
            if (
                turnContent &&
                extractCleanNonThoughtText(turnContent, { ignoreThoughtHeaders: true }).trim().length > 0
            ) {
                return true;
            }
        }

        return false;
    }

    function subtreeHasNonThoughtOutput(root) {
        if (!root || !root.isConnected) return false;
        for (const chunk of root.querySelectorAll(SELECTORS.outputContentChunks)) {
            if (isInsideThought(chunk)) continue;
            if (chunk.closest(THOUGHT_OUTPUT_EXCLUDED_SELECTOR)) continue;
            if (extractCleanNonThoughtText(chunk).trim().length > 0) {
                return true;
            }
        }
        return extractCleanNonThoughtText(root, { ignoreThoughtHeaders: true }).trim().length > 0;
    }

    function isThoughtOnlyTurn(turn) {
        if (!turn || !turn.isConnected || isUserTurn(turn)) return false;
        if (!hasThoughtInTurn(turn, { includeHidden: true })) return false;
        if (hasNonThoughtOutputText(turn)) return false;
        if (turn.querySelector(NON_THOUGHT_STEP_CONTENT_SELECTOR)) {
            return false;
        }
        return true;
    }

    function isActivelyThinkingTurn(turn) {
        if (!isThoughtOnlyTurn(turn)) return false;
        if (turn.querySelector('.thinking-shimmer, [class*="thinking-shimmer" i]')) return true;
        if (!isModelGenerating()) return false;

        let next = turn.nextElementSibling;
        while (next) {
            if (next.matches && next.matches(SELECTORS.turn)) {
                if (isUserTurn(next)) break;
                if (hasNonThoughtOutputText(next)) return false;
                if (!isTurnEmptyPlaceholder(next)) return false;
            }
            next = next.nextElementSibling;
        }
        return true;
    }

    function markExistingTurnsAsHistorical({ includeActiveThinking = true } = {}) {
        for (const turn of document.querySelectorAll(SELECTORS.turn)) {
            if (!includeActiveThinking && isActivelyThinkingTurn(turn)) continue;
            ignoredHistoricalTurns.add(turn);
        }
    }

    function clearPendingAutoDeleteState() {
        pendingAutoDeleteTurns.clear();
        clearTimeout(autoDeleteRetryTimer);
        autoDeleteRetryTimer = null;
    }

    function resetAutoDeleteForRouteChange() {
        clearPendingAutoDeleteState();
        routeIgnoreUntil = Date.now() + 1200;
        lastGenerationTriggerAt = 0;
        ignoredHistoricalTurns = new WeakSet();
        armedThoughtTurns = new WeakSet();
        handledThoughtTurns = new WeakSet();
        waitForStreamEndTurns = new WeakSet();
        thoughtDeleteAttempts = new WeakMap();
        markExistingTurnsAsHistorical({ includeActiveThinking: true });
    }

    function scheduleAutoDeleteRetry(delayMs = 150) {
        if (autoDeleteRetryTimer !== null) return;
        autoDeleteRetryTimer = setTimeout(() => {
            autoDeleteRetryTimer = null;
            if (!autoDeleteThoughtsEnabled || isDeleting) return;
            drainAutoDeleteQueue();
        }, delayMs);
    }

    function scheduleAutoDeleteScan() {
        if (!autoDeleteThoughtsEnabled || isDeleting || autoDeleteScanQueued) return;
        autoDeleteScanQueued = true;
        queueMicrotask(() => {
            autoDeleteScanQueued = false;
            scanForAutoDeleteThoughts();
        });
    }

    function findThoughtOnlyContainerInTurn(turn, thoughtEl) {
        if (!thoughtEl || !turn || !turn.contains(thoughtEl)) return thoughtEl;

        let cur = thoughtEl;
        while (cur.parentElement && cur.parentElement !== turn) {
            const parent = cur.parentElement;
            if (parent.matches(TURN_CONTENT_BOUNDARY_SELECTOR)) break;
            if (
                parent.querySelector(
                    `ms-chat-turn-options, .turn-actions, .turn-footer, .actions, ${NON_THOUGHT_STEP_CONTENT_SELECTOR}`
                )
            ) {
                break;
            }
            if (subtreeHasNonThoughtOutput(parent)) break;
            cur = parent;
        }
        return cur;
    }

    async function handleInlineThoughtChunkRemoval(turn) {
        const thoughtEls = findThoughtElementsInTurn(turn, { includeHidden: false });
        const turnLevelOpt = findTurnOptionsButton(turn);

        for (const el of thoughtEls) {
            if (!el.isConnected || el.closest(`[${HIDDEN_THOUGHT_ATTR}="1"]`)) continue;

            const container = findThoughtOnlyContainerInTurn(turn, el);
            if (!container || !container.isConnected || container.closest(`[${HIDDEN_THOUGHT_ATTR}="1"]`)) {
                continue;
            }

            // Only click a native delete/options control if it is strictly scoped to the thought container itself
            const scopedDeleteBtn = Array.from(container.querySelectorAll('button')).find((btn) => {
                if (btn === turnLevelOpt) return false;
                if (btn.closest('mat-expansion-panel-header, [class*="step-header" i]')) return false;
                const icon = btn.querySelector(SELECTORS.icon);
                const iconName = icon ? icon.textContent.trim() : '';
                const aria = btn.getAttribute('aria-label') || '';
                return (
                    iconName === 'delete' ||
                    iconName === 'delete_outline' ||
                    iconName === 'delete_forever' ||
                    /\bdelete\b/i.test(aria)
                );
            });

            if (
                scopedDeleteBtn &&
                !scopedDeleteBtn.disabled &&
                scopedDeleteBtn.getAttribute('aria-disabled') !== 'true'
            ) {
                scopedDeleteBtn.click();
                await sleep(30);
                if (!container.isConnected) continue;
            }

            if (container.isConnected) {
                container.setAttribute(HIDDEN_THOUGHT_ATTR, '1');
                if (
                    container.matches(
                        'div.step-detail-container, .step-detail-container, ms-conversation-markdown.scroll-box[class*="thou" i]'
                    )
                ) {
                    const prev = container.previousElementSibling;
                    if (
                        prev &&
                        !prev.hasAttribute(HIDDEN_THOUGHT_ATTR) &&
                        isThoughtHeaderElement(prev) &&
                        !subtreeHasNonThoughtOutput(prev)
                    ) {
                        prev.setAttribute(HIDDEN_THOUGHT_ATTR, '1');
                    }
                }
            }
        }
    }

    async function autoDeleteThoughtTurn(turn) {
        const startPathname = window.location.pathname;
        if (!autoDeleteThoughtsEnabled || isDeleting) return 'abort';
        if (!turn || !turn.isConnected || !isThoughtOnlyTurn(turn)) return 'done';

        // Defer cleanly if the user already has a menu open
        if (document.querySelector(SELECTORS.menuContent)) {
            return 'retry-soon';
        }

        const scrollContainer = getPrimaryChatScrollContainer();
        const prevScrollTop = scrollContainer ? scrollContainer.scrollTop : 0;
        const wasNearBottom = Boolean(
            scrollContainer &&
            scrollContainer.scrollHeight - scrollContainer.scrollTop - scrollContainer.clientHeight < 140
        );

        turn.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
        for (const inner of turn.querySelectorAll(
            '.chat-turn-container, [class*="bubble" i], [class*="turn-container" i]'
        )) {
            inner.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
        }

        let optBtn = findTurnOptionsButton(turn);
        if (!optBtn) {
            await waitUntil(
                () =>
                    !turn.isConnected ||
                    !autoDeleteThoughtsEnabled ||
                    isDeleting ||
                    Boolean(findTurnOptionsButton(turn)),
                300,
                20
            );
            if (!turn.isConnected) return 'done';
            if (!autoDeleteThoughtsEnabled || isDeleting) return 'abort';
            optBtn = findTurnOptionsButton(turn);
        }

        if (!optBtn || optBtn.disabled || optBtn.getAttribute('aria-disabled') === 'true') {
            return isModelGenerating() ? 'wait-stream' : 'retry';
        }

        const optRect = optBtn.getBoundingClientRect();
        if (optRect.width === 0 || optRect.height === 0) {
            turn.scrollIntoView({ block: 'center', behavior: 'instant' });
        }

        optBtn.click();

        const menu = await waitForElement(SELECTORS.menuContent, 1000);
        if (!menu || window.location.pathname !== startPathname) {
            if (document.querySelector(SELECTORS.menuContent)) await closeOpenMenus();
            return isModelGenerating() ? 'wait-stream' : 'retry';
        }

        const deleteBtn = findNativeDeleteButton(menu);
        if (!deleteBtn || deleteBtn.disabled || deleteBtn.getAttribute('aria-disabled') === 'true') {
            await closeOpenMenus();
            return isModelGenerating() ? 'wait-stream' : 'retry';
        }

        deleteBtn.click();

        const deleted = await waitUntil(
            () =>
                ((!document.body.contains(turn) || !hasThoughtInTurn(turn, { includeHidden: true })) &&
                    !document.querySelector(SELECTORS.menuContent)) ||
                window.location.pathname !== startPathname,
            2000,
            15
        );

        if (!deleted) {
            await closeOpenMenus();
            return isModelGenerating() ? 'wait-stream' : 'retry';
        }

        invalidateChatCache(false);

        // Guard against Angular Material focus restoration causing a scroll jump on close
        if (scrollContainer && scrollContainer.isConnected) {
            await nextFrame();
            if (wasNearBottom) {
                const distFromBottom =
                    scrollContainer.scrollHeight -
                    scrollContainer.scrollTop -
                    scrollContainer.clientHeight;
                if (distFromBottom > 140) {
                    scrollContainer.scrollTop = scrollContainer.scrollHeight;
                }
            } else if (Math.abs(scrollContainer.scrollTop - prevScrollTop) > 120) {
                scrollContainer.scrollTop = prevScrollTop;
            }
        }

        return 'done';
    }

    async function drainAutoDeleteQueue() {
        if (isAutoDeletingThought || isDeleting || !autoDeleteThoughtsEnabled) return;

        // Clean up disconnected or already-handled turns
        for (const t of Array.from(pendingAutoDeleteTurns)) {
            if (!t.isConnected || handledThoughtTurns.has(t) || !hasThoughtInTurn(t, { includeHidden: true })) {
                pendingAutoDeleteTurns.delete(t);
                waitForStreamEndTurns.delete(t);
            }
        }

        if (pendingAutoDeleteTurns.size === 0) return;

        const generating = isModelGenerating();
        let nextTurn = null;
        for (const t of pendingAutoDeleteTurns) {
            if (waitForStreamEndTurns.has(t) && generating) {
                continue;
            }
            nextTurn = t;
            break;
        }

        if (!nextTurn) {
            scheduleAutoDeleteRetry(150);
            return;
        }

        // If the thought turn now shares the same ms-chat-turn with non-thought output text,
        // avoid deleting the whole turn (which would delete the response text too)
        if (!isThoughtOnlyTurn(nextTurn)) {
            pendingAutoDeleteTurns.delete(nextTurn);
            waitForStreamEndTurns.delete(nextTurn);
            if (hasThoughtInTurn(nextTurn, { includeHidden: false }) && hasNonThoughtOutputText(nextTurn)) {
                await handleInlineThoughtChunkRemoval(nextTurn);
            }
            if (pendingAutoDeleteTurns.size > 0) scheduleAutoDeleteRetry(40);
            return;
        }

        isAutoDeletingThought = true;
        try {
            const status = await autoDeleteThoughtTurn(nextTurn);

            if (status === 'done' || status === 'abort') {
                pendingAutoDeleteTurns.delete(nextTurn);
                waitForStreamEndTurns.delete(nextTurn);
                if (status === 'done') handledThoughtTurns.add(nextTurn);
            } else if (status === 'wait-stream') {
                waitForStreamEndTurns.add(nextTurn);
            } else if (status === 'retry') {
                const attempts = (thoughtDeleteAttempts.get(nextTurn) || 0) + 1;
                thoughtDeleteAttempts.set(nextTurn, attempts);
                if (attempts >= 3 && !isModelGenerating()) {
                    pendingAutoDeleteTurns.delete(nextTurn);
                    waitForStreamEndTurns.delete(nextTurn);
                    handledThoughtTurns.add(nextTurn);
                }
            }
        } finally {
            isAutoDeletingThought = false;
            if (pendingAutoDeleteTurns.size > 0) {
                scheduleAutoDeleteRetry(120);
            }
        }
    }

    function isLatestUserTurnInChat(turn) {
        if (!turn || !isUserTurn(turn)) return false;
        const turns = Array.from(document.querySelectorAll(SELECTORS.turn));
        const idx = turns.indexOf(turn);
        if (idx === -1) return false;
        for (let i = idx + 1; i < turns.length; i++) {
            if (isUserTurn(turns[i])) return false;
        }
        return true;
    }

    function scanForAutoDeleteThoughts() {
        if (!autoDeleteThoughtsEnabled || isDeleting) return;

        const turns = Array.from(document.querySelectorAll(SELECTORS.turn));
        if (turns.length === 0) return;

        const now = Date.now();
        const generating = isModelGenerating();
        const recentlyTriggered = now - lastGenerationTriggerAt < 180000;
        const recentlyScrolled = now - lastUserScrollAt < 350;

        // 1. Arm genuinely live thought turns
        for (let i = 0; i < turns.length; i++) {
            const turn = turns[i];
            if (
                ignoredHistoricalTurns.has(turn) ||
                handledThoughtTurns.has(turn) ||
                armedThoughtTurns.has(turn)
            ) {
                continue;
            }
            if (isUserTurn(turn) || !hasThoughtInTurn(turn, { includeHidden: false })) continue;

            // Check if any subsequent sibling model turn already has output text
            let hasSubsequentOutput = false;
            let hasSubsequentTurn = false;
            for (let j = i + 1; j < turns.length; j++) {
                if (isUserTurn(turns[j])) break;
                hasSubsequentTurn = true;
                if (hasNonThoughtOutputText(turns[j])) {
                    hasSubsequentOutput = true;
                    break;
                }
            }

            const hasShimmer = Boolean(
                turn.querySelector('.thinking-shimmer, [class*="thinking-shimmer" i]')
            );
            const isActivelyThinking =
                !hasNonThoughtOutputText(turn) &&
                !hasSubsequentOutput &&
                (hasShimmer ||
                    (!hasSubsequentTurn &&
                        (generating || recentlyTriggered || (now > routeIgnoreUntil && !recentlyScrolled))));

            // Also cover fast models where thought + first text token mount in the same batch at the end of chat
            const isFastTailGeneration =
                ((generating && now > routeIgnoreUntil) || recentlyTriggered) &&
                !recentlyScrolled &&
                i >= turns.length - 2 &&
                !turns.slice(i + 1).some(isUserTurn);

            if (isActivelyThinking || isFastTailGeneration) {
                armedThoughtTurns.add(turn);
            }
        }

        // 2. Immediately queue armed thought turns as soon as non-thought text output starts
        let queuedAny = false;
        for (let i = 0; i < turns.length; i++) {
            const turn = turns[i];
            if (!armedThoughtTurns.has(turn) || handledThoughtTurns.has(turn)) continue;

            if (isThoughtOnlyTurn(turn)) {
                let textOutputStarted = false;
                for (let j = i + 1; j < turns.length; j++) {
                    if (isUserTurn(turns[j])) break;
                    if (hasNonThoughtOutputText(turns[j])) {
                        textOutputStarted = true;
                        break;
                    }
                }

                if (textOutputStarted && !pendingAutoDeleteTurns.has(turn)) {
                    pendingAutoDeleteTurns.add(turn);
                    queuedAny = true;
                }
            } else if (hasThoughtInTurn(turn, { includeHidden: false }) && hasNonThoughtOutputText(turn)) {
                // Single-turn fallback: thought step shares the same turn as text output
                handleInlineThoughtChunkRemoval(turn);
            }
        }

        if (queuedAny || (!isAutoDeletingThought && pendingAutoDeleteTurns.size > 0)) {
            drainAutoDeleteQueue();
        }
    }

    // =========================================================================
    // Observers & Init
    // =========================================================================

    const mainObserver = new MutationObserver((mutations) => {
        // 1. Inject menu items into open overlays:
        //    - "Clear chat" underneath "Raw Mode" in the toolbar three-dots menu
        //    - "Delete from here" underneath "Delete" in a chat turn's three-dots menu
        if (!isDeleting && !isAutoDeletingThought) {
            for (const menu of document.querySelectorAll(SELECTORS.menuContent)) {
                if (!menu.isConnected) continue;

                const rawModeAnchor = findRawModeMenuItem(menu);
                if (rawModeAnchor) {
                    injectClearChatMenuItem(menu, rawModeAnchor);
                } else if (lastClickedTurn && !menu.querySelector(`#${MENU_BTN_ID}`)) {
                    const nativeDeleteBtn = findNativeDeleteButton(menu);
                    if (nativeDeleteBtn) {
                        const customBtn = createDeleteFromHereButton(nativeDeleteBtn);
                        nativeDeleteBtn.after(customBtn);
                    }
                }
            }
        }

        // 2. Keep "Search text", "Go to top", and "Auto-delete thoughts" synced across route/DOM changes
        const pathChanged = window.location.pathname !== lastPathname;
        if (pathChanged) {
            const prevPathname = lastPathname;
            lastPathname = window.location.pathname;
            resetAutoDeleteForRouteChange();
            if (!prevPathname.endsWith('/new_chat')) {
                invalidateChatCache(true);
                if (isSearchOpen) closeSearchPanel();
            } else {
                invalidateChatCache(false);
            }
        } else if (Date.now() > routeIgnoreUntil) {
            // Detect newly submitted user turns at the end of the chat as a generation trigger
            for (const m of mutations) {
                for (const node of m.addedNodes) {
                    if (node.nodeType !== Node.ELEMENT_NODE || !node.matches) continue;
                    const addedTurn = node.matches(SELECTORS.turn)
                        ? node
                        : node.querySelector?.(SELECTORS.turn);
                    if (isLatestUserTurnInChat(addedTurn)) {
                        lastGenerationTriggerAt = Date.now();
                    }
                }
            }
        }

        const searchBtn = document.getElementById(SEARCH_BTN_ID);
        const goTopBtn = document.getElementById(GO_TOP_BTN_ID);
        if (
            pathChanged ||
            !searchBtn ||
            !searchBtn.isConnected ||
            !goTopBtn ||
            !goTopBtn.isConnected ||
            !observedToolbar ||
            !observedToolbar.isConnected
        ) {
            scheduleToolbarSync();
        }

        const autoDeleteRow = document.getElementById(AUTO_DELETE_ROW_ID);
        if (
            pathChanged ||
            !autoDeleteRow ||
            !autoDeleteRow.isConnected ||
            !observedRunSettings ||
            !observedRunSettings.isConnected
        ) {
            scheduleToolsToggleSync();
        }

        if (autoDeleteThoughtsEnabled && !isDeleting) {
            scheduleAutoDeleteScan();
        }
    });

    function init() {
        markExistingTurnsAsHistorical({ includeActiveThinking: true });
        ensureToolbarButtons();
        ensureAutoDeleteToolsToggle();
        mainObserver.observe(document.body, { childList: true, subtree: true });

        window.addEventListener('popstate', () => {
            resetAutoDeleteForRouteChange();
            invalidateChatCache(true);
            if (isSearchOpen) closeSearchPanel();
            scheduleToolbarSync();
            scheduleToolsToggleSync();
        });
        window.addEventListener('resize', () => {
            if (isSearchOpen) positionSearchPanel();
        });
        window.addEventListener('storage', (e) => {
            if (e.key === AUTO_DELETE_STORAGE_KEY) {
                setAutoDeleteThoughtsEnabled(e.newValue === 'true');
            }
        });
    }

    if (document.body) {
        init();
    } else {
        document.addEventListener('DOMContentLoaded', init);
    }
})();