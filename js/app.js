/**
 * Main Controller Application for AmanProjects WhatsApp Bulk Message Sender
 * Supports 5 Endpoints:
 * - Text (/send-message)
 * - Button (/send-button)
 * - List (/send-list)
 * - Channel (/send-text-channel)
 * - Poll (/send-poll)
 */

import { StorageManager } from './storage.js';
import { ApiService } from './api.js';

class AppController {
    constructor() {
        this.settings = StorageManager.getSettings();
        this.templates = StorageManager.getTemplates();
        this.logs = StorageManager.getLogs();
        
        this.messageType = this.settings.messageType || 'button';
        this.imageUrl = '';
        
        // Buttons state (/send-button)
        this.buttons = [
            { type: 'reply', displayText: '💬 Quick Reply' },
            { type: 'call', displayText: '📞 Call Support', phoneNumber: '' },
            { type: 'url', displayText: '🌐 Visit Website', url: 'https://amanprojects.com' },
            { type: 'copy', displayText: '📋 Copy Coupon', copyText: 'AMAN2026' }
        ];

        // List state (/send-list)
        this.listName = 'AmanProjects Services List';
        this.listTitle = 'Explore Digital Solutions';
        this.buttonText = 'Open Menu 📋';
        this.sections = [
            {
                title: 'Main Software Solutions',
                rows: [
                    { title: '💻 Website Development', rowId: 'srv_web' },
                    { title: '📱 Mobile App Development', rowId: 'srv_app' }
                ]
            },
            {
                title: 'Marketing & Security',
                rows: [
                    { title: '🔑 Cyber Security Audit', rowId: 'srv_sec' },
                    { title: '🌐 SEO & Growth Marketing', rowId: 'srv_seo' }
                ]
            }
        ];

        // Poll state (/send-poll)
        this.pollName = 'Which service do you need for your business?';
        this.pollOptions = ['Website Development', 'Mobile App Development', 'UI/UX Design', 'SEO & Marketing'];
        this.countable = 1;

        // Channel state (/send-text-channel)
        this.channelUrl = 'https://whatsapp.com/channel/0029VaAmanProjectsChannel';

        this.isSending = false;
        this.shouldStop = false;
        
        this.initDOMElements();
        this.bindEvents();
        this.loadInitialState();
        this.renderTemplateChips();
        this.renderButtonRows();
        this.renderListSections();
        this.setMessageType(this.messageType);
        
        // Initialize MDB Inputs so labels float properly when values exist
        setTimeout(() => {
            document.querySelectorAll('.form-outline').forEach((formOutline) => {
                if (window.mdb && mdb.Input) {
                    new mdb.Input(formOutline).init();
                }
            });
        }, 100);

        this.updateLivePreview();
        this.renderLogs();
        this.checkServerHealth();
    }

    initDOMElements() {
        // Quick Access Bar
        this.quickSender = document.getElementById('quickSender');
        this.quickApiKey = document.getElementById('quickApiKey');
        this.quickBaseUrl = document.getElementById('quickBaseUrl');
        this.quickTestBtn = document.getElementById('quickTestBtn');

        // Mode Switcher Tabs
        this.typeTextBtn = document.getElementById('typeTextBtn');
        this.typeButtonBtn = document.getElementById('typeButtonBtn');
        this.typeListBtn = document.getElementById('typeListBtn');
        this.typeChannelBtn = document.getElementById('typeChannelBtn');
        this.typePollBtn = document.getElementById('typePollBtn');

        // Drawer & Settings
        this.toggleSettingsBtn = document.getElementById('toggleSettingsBtn');
        this.closeSettingsBtn = document.getElementById('closeSettingsBtn');
        this.settingsDrawer = document.getElementById('settingsDrawer');
        this.settingCountryCode = document.getElementById('settingCountryCode');
        this.settingFooter = document.getElementById('settingFooter');

        // Status
        this.serverStatusDot = document.getElementById('serverStatusDot');
        this.serverStatusText = document.getElementById('serverStatusText');

        // Inputs & Recipients
        this.recipientsGroup = document.getElementById('recipientsGroup');
        this.recipientsInput = document.getElementById('recipientsInput');
        this.cleanedCountBadge = document.getElementById('cleanedCountBadge');
        this.pasteClipboardBtn = document.getElementById('pasteClipboardBtn');
        this.fileUploadInput = document.getElementById('fileUploadInput');
        this.cleanNumbersBtn = document.getElementById('cleanNumbersBtn');
        this.clearRecipientsBtn = document.getElementById('clearRecipientsBtn');

        // Channel Inputs (/send-text-channel)
        this.channelUrlGroup = document.getElementById('channelUrlGroup');
        this.channelUrlInput = document.getElementById('channelUrlInput');

        // Message & Image
        this.templateChipsContainer = document.getElementById('templateChipsContainer');
        this.saveTemplateModalBtn = document.getElementById('saveTemplateModalBtn');
        this.imageUrlGroup = document.getElementById('imageUrlGroup');
        this.imageUrlInput = document.getElementById('imageUrlInput');
        this.messageTextGroup = document.getElementById('messageTextGroup');
        this.messageInputLabel = document.getElementById('messageInputLabel');
        this.messageInput = document.getElementById('messageInput');
        this.footerGroup = document.getElementById('footerGroup');
        this.footerInput = document.getElementById('footerInput');
        this.charCountDisplay = document.getElementById('charCountDisplay');

        // Button Builder (/send-button)
        this.buttonBuilderSection = document.getElementById('buttonBuilderSection');
        this.buttonRowsContainer = document.getElementById('buttonRowsContainer');
        this.addButtonBtn = document.getElementById('addButtonBtn');

        // List Builder (/send-list)
        this.listBuilderSection = document.getElementById('listBuilderSection');
        this.listNameInput = document.getElementById('listNameInput');
        this.listTitleInput = document.getElementById('listTitleInput');
        this.buttonTextInput = document.getElementById('buttonTextInput');
        this.listSectionsContainer = document.getElementById('listSectionsContainer');
        this.addListSectionBtn = document.getElementById('addListSectionBtn');

        // Poll Builder (/send-poll)
        this.pollBuilderSection = document.getElementById('pollBuilderSection');
        this.pollNameInput = document.getElementById('pollNameInput');
        this.pollOptionsInput = document.getElementById('pollOptionsInput');
        this.countableSelect = document.getElementById('countableSelect');

        // Live WhatsApp Preview
        this.previewModeBadge = document.getElementById('previewModeBadge');
        this.previewSenderId = document.getElementById('previewSenderId');
        this.previewSubTitle = document.getElementById('previewSubTitle');
        this.previewChatMessage = document.getElementById('previewChatMessage');
        this.previewChatFooter = document.getElementById('previewChatFooter');
        this.previewChatTime = document.getElementById('previewChatTime');
        this.waPreviewImage = document.getElementById('waPreviewImage');
        this.waPreviewButtons = document.getElementById('waPreviewButtons');
        this.waPreviewListButton = document.getElementById('waPreviewListButton');
        this.waPreviewPollBox = document.getElementById('waPreviewPollBox');

        this.generatedUrlPreview = document.getElementById('generatedUrlPreview');
        this.copyUrlBtn = document.getElementById('copyUrlBtn');

        // Send Controls
        this.modeBatchBtn = document.getElementById('modeBatchBtn');
        this.modeSeqBtn = document.getElementById('modeSeqBtn');
        this.delaySliderGroup = document.getElementById('delaySliderGroup');
        this.delayRange = document.getElementById('delayRange');
        this.delayValueLabel = document.getElementById('delayValueLabel');
        this.startSendBtn = document.getElementById('startSendBtn');
        this.stopSendBtn = document.getElementById('stopSendBtn');

        // Progress & Logs
        this.progressBarFill = document.getElementById('progressBarFill');
        this.logSuccessBadge = document.getElementById('logSuccessBadge');
        this.logFailedBadge = document.getElementById('logFailedBadge');
        this.exportCsvBtn = document.getElementById('exportCsvBtn');
        this.clearLogsBtn = document.getElementById('clearLogsBtn');
        this.logTableBody = document.getElementById('logTableBody');
        this.toastContainer = document.getElementById('toastContainer');
    }

    loadInitialState() {
        this.quickSender.value = this.settings.sender || "";
        this.quickApiKey.value = this.settings.apiKey || "";
        this.quickBaseUrl.value = this.settings.baseUrl || "http://127.0.0.1:8000/send-message";

        this.settingCountryCode.value = this.settings.defaultCountryCode || "91";
        this.settingFooter.value = this.settings.defaultFooter || "AmanProjects | Building Smart Digital Solutions";

        this.recipientsInput.value = "";
        this.imageUrlInput.value = "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=600&auto=format&fit=crop&q=80";

        this.channelUrlInput.value = this.channelUrl;
        this.listNameInput.value = this.listName;
        this.listTitleInput.value = this.listTitle;
        this.buttonTextInput.value = this.buttonText;

        this.pollNameInput.value = this.pollName;
        this.pollOptionsInput.value = this.pollOptions.join(', ');
        this.countableSelect.value = "1";

        this.messageInput.value = `Hello! Welcome to AmanProjects Interactive Services 👋

Please choose an option below to connect with our team or explore digital solutions.`;
        
        this.footerInput.value = this.settingFooter.value;
        this.updateNumberStats();
    }

    bindEvents() {
        const onQuickSettingChange = () => {
            this.settings.sender = this.quickSender.value.trim();
            this.settings.apiKey = this.quickApiKey.value.trim();
            this.settings.baseUrl = this.quickBaseUrl.value.trim();
            StorageManager.saveSettings(this.settings);
            this.updateLivePreview();
        };

        this.quickSender.addEventListener('input', onQuickSettingChange);
        this.quickApiKey.addEventListener('input', onQuickSettingChange);
        this.quickBaseUrl.addEventListener('input', onQuickSettingChange);
        this.quickTestBtn.addEventListener('click', () => this.testApiConnection());

        // Mode Switcher Listeners
        this.typeTextBtn.addEventListener('click', () => this.setMessageType('text'));
        this.typeButtonBtn.addEventListener('click', () => this.setMessageType('button'));
        this.typeListBtn.addEventListener('click', () => this.setMessageType('list'));
        this.typeChannelBtn.addEventListener('click', () => this.setMessageType('channel'));
        this.typePollBtn.addEventListener('click', () => this.setMessageType('poll'));

        // Settings Drawer
        this.toggleSettingsBtn.addEventListener('click', () => {
            this.settingsDrawer.classList.toggle('d-none');
        });
        this.closeSettingsBtn.addEventListener('click', () => {
            this.settingsDrawer.classList.add('d-none');
        });

        // Input Listeners for Live Preview
        this.messageInput.addEventListener('input', () => this.updateLivePreview());
        this.footerInput.addEventListener('input', () => this.updateLivePreview());
        this.imageUrlInput.addEventListener('input', () => this.updateLivePreview());
        this.channelUrlInput.addEventListener('input', () => this.updateLivePreview());

        this.listNameInput.addEventListener('input', () => this.updateLivePreview());
        this.listTitleInput.addEventListener('input', () => this.updateLivePreview());
        this.buttonTextInput.addEventListener('input', () => this.updateLivePreview());

        this.pollNameInput.addEventListener('input', () => this.updateLivePreview());
        this.pollOptionsInput.addEventListener('input', () => this.updateLivePreview());
        this.countableSelect.addEventListener('change', () => this.updateLivePreview());
        
        this.recipientsInput.addEventListener('input', () => {
            this.updateNumberStats();
            this.updateLivePreview();
        });

        // Clipboard
        this.pasteClipboardBtn.addEventListener('click', async () => {
            try {
                const text = await navigator.clipboard.readText();
                if (text) {
                    this.recipientsInput.value = text;
                    this.updateNumberStats();
                    this.updateLivePreview();
                    this.showToast('Pasted numbers from clipboard', 'success');
                }
            } catch (e) {
                this.showToast('Clipboard access denied or unsupported', 'warning');
            }
        });

        // Keyboard Shortcut: Ctrl + Enter to Send
        this.messageInput.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                this.startSendingProcess();
            }
        });

        this.fileUploadInput.addEventListener('change', (e) => this.handleFileUpload(e));
        this.cleanNumbersBtn.addEventListener('click', () => this.cleanAndFormatNumbers());
        this.clearRecipientsBtn.addEventListener('click', () => {
            this.recipientsInput.value = '';
            this.updateNumberStats();
            this.updateLivePreview();
            this.showToast('Recipients cleared', 'info');
        });

        // Emojis
        document.querySelectorAll('.emoji-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const emoji = e.target.getAttribute('data-emoji');
                this.insertAtCursor(this.messageInput, emoji);
                this.updateLivePreview();
            });
        });

        // Add Button control
        this.addButtonBtn.addEventListener('click', () => {
            if (this.buttons.length >= 4) {
                this.showToast('Maximum 4 interactive buttons allowed!', 'warning');
                return;
            }
            this.buttons.push({ type: 'reply', displayText: `Button ${this.buttons.length + 1}` });
            this.renderButtonRows();
            this.updateLivePreview();
        });

        // Add List Section control
        this.addListSectionBtn.addEventListener('click', () => {
            this.sections.push({
                title: `New Section ${this.sections.length + 1}`,
                rows: [{ title: 'Option 1', rowId: `row_${Date.now()}` }]
            });
            this.renderListSections();
            this.updateLivePreview();
        });

        // Save Template
        this.saveTemplateModalBtn.addEventListener('click', () => this.saveCurrentAsTemplate());

        // Send Mode toggles
        this.modeBatchBtn.addEventListener('click', () => this.setSendMode('batch'));
        this.modeSeqBtn.addEventListener('click', () => this.setSendMode('sequential'));
        this.delayRange.addEventListener('input', (e) => {
            this.delayValueLabel.textContent = `${parseFloat(e.target.value).toFixed(1)} sec`;
        });

        this.copyUrlBtn.addEventListener('click', () => this.copyGeneratedUrl());
        this.startSendBtn.addEventListener('click', () => this.startSendingProcess());
        this.stopSendBtn.addEventListener('click', () => this.stopSendingProcess());

        this.exportCsvBtn.addEventListener('click', () => this.exportLogsToCsv());
        this.clearLogsBtn.addEventListener('click', () => this.clearAllLogs());
    }

    setMessageType(type) {
        this.messageType = type;
        this.settings.messageType = type;
        StorageManager.saveSettings(this.settings);

        // Update active tab styles
        [this.typeTextBtn, this.typeButtonBtn, this.typeListBtn, this.typeChannelBtn, this.typePollBtn].forEach(btn => {
            btn.classList.remove('active');
        });

        if (type === 'button') {
            this.typeButtonBtn.classList.add('active');
            this.previewModeBadge.textContent = 'Button Mode';
        } else if (type === 'list') {
            this.typeListBtn.classList.add('active');
            this.previewModeBadge.textContent = 'List Mode';
        } else if (type === 'channel') {
            this.typeChannelBtn.classList.add('active');
            this.previewModeBadge.textContent = 'Channel Mode';
        } else if (type === 'poll') {
            this.typePollBtn.classList.add('active');
            this.previewModeBadge.textContent = 'Poll Mode';
        } else {
            this.typeTextBtn.classList.add('active');
            this.previewModeBadge.textContent = 'Text Mode';
        }

        // Toggle Form Visibility for each mode
        this.recipientsGroup.style.display = (type === 'channel') ? 'none' : 'block';
        this.channelUrlGroup.style.display = (type === 'channel') ? 'block' : 'none';
        this.imageUrlGroup.style.display = (type === 'button' || type === 'list') ? 'block' : 'none';
        
        this.messageTextGroup.style.display = (type === 'poll') ? 'none' : 'block';
        this.buttonBuilderSection.style.display = (type === 'button') ? 'flex' : 'none';
        this.listBuilderSection.style.display = (type === 'list') ? 'flex' : 'none';
        this.pollBuilderSection.style.display = (type === 'poll') ? 'flex' : 'none';
        this.footerGroup.style.display = (type === 'poll') ? 'none' : 'block';

        const endpointLabels = {
            'text': 'Text Mode (/send-message)',
            'button': 'Button Mode (/send-button)',
            'list': 'Menu List Mode (/send-list)',
            'channel': 'Channel Post (/send-text-channel)',
            'poll': 'Poll Vote (/send-poll)'
        };
        this.previewModeBadge.textContent = endpointLabels[type] || 'Text Mode';

        this.updateLivePreview();
    }

    renderButtonRows() {
        this.buttonRowsContainer.innerHTML = '';
        this.buttons.forEach((btn, index) => {
            const row = document.createElement('div');
            row.className = 'button-row';

            let extraFieldHtml = '';
            if (btn.type === 'call') {
                extraFieldHtml = `<div class="form-outline mb-0"><input type="text" class="form-control btn-extra-input" placeholder="Phone Number (e.g. 9470080756)" value="${btn.phoneNumber || ''}"></div>`;
            } else if (btn.type === 'url') {
                extraFieldHtml = `<div class="form-outline mb-0"><input type="url" class="form-control btn-extra-input" placeholder="URL (e.g. https://google.com)" value="${btn.url || ''}"></div>`;
            } else if (btn.type === 'copy') {
                extraFieldHtml = `<div class="form-outline mb-0"><input type="text" class="form-control btn-extra-input" placeholder="Copy Text (e.g. 123123)" value="${btn.copyText || ''}"></div>`;
            } else {
                extraFieldHtml = `<div class="form-outline mb-0"><input type="text" class="form-control btn-extra-input" placeholder="Quick Reply Payload (Optional)" value="${btn.payload || ''}"></div>`;
            }

            row.innerHTML = `
                <div class="d-flex justify-content-between align-items-center">
                    <span class="fw-bold text-muted small text-uppercase">Button #${index + 1}</span>
                    <button class="btn btn-danger btn-sm remove-btn-row px-2 py-1"><i class="fas fa-trash"></i></button>
                </div>
                <div class="button-grid align-items-center">
                    <select class="form-select btn-type-select">
                        <option value="reply" ${btn.type === 'reply' ? 'selected' : ''}>💬 Quick Reply</option>
                        <option value="call" ${btn.type === 'call' ? 'selected' : ''}>📞 Phone Call</option>
                        <option value="url" ${btn.type === 'url' ? 'selected' : ''}>🌐 URL Link</option>
                        <option value="copy" ${btn.type === 'copy' ? 'selected' : ''}>📋 Copy Text</option>
                    </select>
                    <div class="form-outline mb-0">
                        <input type="text" class="form-control btn-label-input" placeholder="Display Text" value="${btn.displayText || ''}">
                    </div>
                    ${extraFieldHtml}
                </div>
            `;

            row.querySelector('.btn-type-select').addEventListener('change', (e) => {
                this.buttons[index].type = e.target.value;
                this.renderButtonRows();
                this.updateLivePreview();
            });

            row.querySelector('.btn-label-input').addEventListener('input', (e) => {
                this.buttons[index].displayText = e.target.value;
                this.updateLivePreview();
            });

            const extraInput = row.querySelector('.btn-extra-input');
            if (extraInput) {
                extraInput.addEventListener('input', (e) => {
                    const val = e.target.value;
                    if (this.buttons[index].type === 'call') this.buttons[index].phoneNumber = val;
                    else if (this.buttons[index].type === 'url') this.buttons[index].url = val;
                    else if (this.buttons[index].type === 'copy') this.buttons[index].copyText = val;
                    else this.buttons[index].payload = val;
                    this.updateLivePreview();
                });
            }

            row.querySelector('.remove-btn-row').addEventListener('click', () => {
                this.buttons.splice(index, 1);
                this.renderButtonRows();
                this.updateLivePreview();
            });

            this.buttonRowsContainer.appendChild(row);
        });
        
        // Re-initialize MDB inputs for dynamic elements
        setTimeout(() => {
            if (window.mdb && mdb.Input) {
                this.buttonRowsContainer.querySelectorAll('.form-outline').forEach(el => new mdb.Input(el).init());
            }
        }, 50);
    }

    renderListSections() {
        this.listSectionsContainer.innerHTML = '';
        this.sections.forEach((sec, secIndex) => {
            const secCard = document.createElement('div');
            secCard.className = 'list-section-card';

            let rowsHtml = '';
            sec.rows.forEach((r, rIndex) => {
                rowsHtml += `
                    <div class="list-row-item mb-2 bg-body-tertiary p-2 rounded border">
                        <input type="text" class="form-control form-control-sm sec-row-title" data-sec="${secIndex}" data-row="${rIndex}" placeholder="Row Title (e.g. Option 1)" value="${r.title}">
                        <input type="text" class="form-control form-control-sm sec-row-id" data-sec="${secIndex}" data-row="${rIndex}" placeholder="Row ID (e.g. id1)" value="${r.rowId}">
                        <button class="btn btn-danger btn-sm remove-list-row px-2 py-1" data-sec="${secIndex}" data-row="${rIndex}"><i class="fas fa-times"></i></button>
                    </div>`;
            });

            secCard.innerHTML = `
                <div class="d-flex justify-content-between align-items-center border-bottom pb-2 mb-2">
                    <input type="text" class="form-control sec-title-input w-50 fw-bold" data-sec="${secIndex}" placeholder="Section Title (e.g. Main Options)" value="${sec.title}">
                    <div class="d-flex gap-2">
                        <button class="btn btn-outline-success btn-sm add-row-to-sec" data-sec="${secIndex}"><i class="fas fa-plus me-1"></i>Row</button>
                        <button class="btn btn-danger btn-sm remove-sec" data-sec="${secIndex}"><i class="fas fa-trash"></i></button>
                    </div>
                </div>
                <div class="d-flex flex-column">
                    ${rowsHtml}
                </div>
            `;

            secCard.querySelector('.sec-title-input').addEventListener('input', (e) => {
                this.sections[secIndex].title = e.target.value;
                this.updateLivePreview();
            });

            secCard.querySelectorAll('.sec-row-title').forEach(inp => {
                inp.addEventListener('input', (e) => {
                    const rIdx = parseInt(e.target.getAttribute('data-row'));
                    this.sections[secIndex].rows[rIdx].title = e.target.value;
                    this.updateLivePreview();
                });
            });

            secCard.querySelectorAll('.sec-row-id').forEach(inp => {
                inp.addEventListener('input', (e) => {
                    const rIdx = parseInt(e.target.getAttribute('data-row'));
                    this.sections[secIndex].rows[rIdx].rowId = e.target.value;
                    this.updateLivePreview();
                });
            });

            secCard.querySelectorAll('.remove-list-row').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const rIdx = parseInt(e.target.getAttribute('data-row'));
                    this.sections[secIndex].rows.splice(rIdx, 1);
                    this.renderListSections();
                    this.updateLivePreview();
                });
            });

            secCard.querySelector('.add-row-to-sec').addEventListener('click', () => {
                this.sections[secIndex].rows.push({ title: `Option ${this.sections[secIndex].rows.length + 1}`, rowId: `id_${Date.now()}` });
                this.renderListSections();
                this.updateLivePreview();
            });

            secCard.querySelector('.remove-sec').addEventListener('click', () => {
                this.sections.splice(secIndex, 1);
                this.renderListSections();
                this.updateLivePreview();
            });

            this.listSectionsContainer.appendChild(secCard);
        });

        // Re-initialize MDB inputs for dynamic elements
        setTimeout(() => {
            if (window.mdb && mdb.Input) {
                this.listSectionsContainer.querySelectorAll('.form-outline').forEach(el => new mdb.Input(el).init());
            }
        }, 50);
    }

    renderTemplateChips() {
        this.templateChipsContainer.innerHTML = '';
        this.templates.forEach((t, i) => {
            const chip = document.createElement('button');
            chip.className = 'btn btn-outline-secondary btn-sm template-chip text-nowrap rounded-pill' + (i === 0 ? ' active' : '');
            chip.textContent = t.name;
            chip.addEventListener('click', () => {
                document.querySelectorAll('.template-chip').forEach(c => c.classList.remove('active'));
                chip.classList.add('active');

                if (t.messageType) this.setMessageType(t.messageType);
                if (t.message) this.messageInput.value = t.message;
                if (t.footer) this.footerInput.value = t.footer;
                if (t.imageUrl) this.imageUrlInput.value = t.imageUrl;
                if (t.channelUrl) this.channelUrlInput.value = t.channelUrl;

                if (t.buttons && Array.isArray(t.buttons)) {
                    this.buttons = JSON.parse(JSON.stringify(t.buttons));
                    this.renderButtonRows();
                }

                if (t.sections && Array.isArray(t.sections)) {
                    this.sections = JSON.parse(JSON.stringify(t.sections));
                    if (t.listName) this.listNameInput.value = t.listName;
                    if (t.listTitle) this.listTitleInput.value = t.listTitle;
                    if (t.buttonText) this.buttonTextInput.value = t.buttonText;
                    this.renderListSections();
                }

                if (t.pollName) this.pollNameInput.value = t.pollName;
                if (t.pollOptions && Array.isArray(t.pollOptions)) this.pollOptionsInput.value = t.pollOptions.join(', ');
                if (t.countable !== undefined) this.countableSelect.value = String(t.countable);

                // Update input floating labels
                setTimeout(() => {
                    document.querySelectorAll('.form-outline').forEach((formOutline) => {
                        if (window.mdb && mdb.Input) {
                            const input = formOutline.querySelector('.form-control');
                            if (input && input.value) {
                                new mdb.Input(formOutline).update();
                            }
                        }
                    });
                }, 50);

                this.updateLivePreview();
                this.showToast(`Loaded "${t.name}"`, 'info');
            });
            this.templateChipsContainer.appendChild(chip);
        });
    }

    saveCurrentAsTemplate() {
        const name = prompt('Enter template title:', 'My Custom Template');
        if (name) {
            const pollOpts = this.pollOptionsInput.value.split(',').map(s => s.trim()).filter(Boolean);
            StorageManager.saveTemplate(name, {
                messageType: this.messageType,
                message: this.messageInput.value.trim(),
                footer: this.footerInput.value.trim(),
                imageUrl: this.imageUrlInput.value.trim(),
                channelUrl: this.channelUrlInput.value.trim(),
                buttons: this.buttons,
                listName: this.listNameInput.value.trim(),
                listTitle: this.listTitleInput.value.trim(),
                buttonText: this.buttonTextInput.value.trim(),
                sections: this.sections,
                pollName: this.pollNameInput.value.trim(),
                pollOptions: pollOpts,
                countable: parseInt(this.countableSelect.value)
            });

            this.templates = StorageManager.getTemplates();
            this.renderTemplateChips();
            this.showToast(`Saved template "${name}"!`, 'success');
        }
    }

    async checkServerHealth() {
        try {
            const options = this.getOptionsPayload();
            const testUrl = ApiService.buildUrl(
                this.quickBaseUrl.value,
                this.quickApiKey.value,
                this.quickSender.value,
                '910000000000',
                'ping',
                'ping',
                options
            );
            
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 2000);
            
            await fetch(testUrl, { method: 'GET', mode: 'no-cors', signal: controller.signal });
            clearTimeout(timeoutId);

            this.serverStatusDot.className = 'status-dot';
            this.serverStatusText.textContent = 'API Ready';
        } catch (e) {
            this.serverStatusDot.className = 'status-dot offline';
            this.serverStatusText.textContent = 'Server Offline / CORS';
        }
    }

    async testApiConnection() {
        this.showToast(`Testing ${this.messageType.toUpperCase()} API connection...`, 'info');
        const options = this.getOptionsPayload();

        const testNumber = this.quickSender.value.trim() || '910000000000';
        const res = await ApiService.sendMessage(
            this.quickBaseUrl.value,
            this.quickApiKey.value,
            this.quickSender.value,
            testNumber,
            'Test message from AmanProjects Studio',
            this.footerInput.value,
            options
        );

        if (res.success) {
            this.showToast(`API Connection Successful! (${res.durationMs}ms)`, 'success');
        } else {
            this.showToast(`API Connection Error: ${res.error}`, 'danger');
        }
    }

    getOptionsPayload() {
        const pollOpts = this.pollOptionsInput.value.split(',').map(s => s.trim()).filter(Boolean);
        return {
            messageType: this.messageType,
            imageUrl: this.imageUrlInput.value.trim(),
            channelUrl: this.channelUrlInput.value.trim(),
            buttons: this.buttons,
            listName: this.listNameInput.value.trim(),
            listTitle: this.listTitleInput.value.trim(),
            buttonText: this.buttonTextInput.value.trim(),
            sections: this.sections,
            pollName: this.pollNameInput.value.trim(),
            pollOptions: pollOpts,
            countable: parseInt(this.countableSelect.value)
        };
    }

    updateNumberStats() {
        const raw = this.recipientsInput.value;
        const cleaned = ApiService.parseNumbers(raw, this.settingCountryCode.value || '91');
        this.cleanedCountBadge.textContent = `${cleaned.length} Valid Numbers`;
    }

    cleanAndFormatNumbers() {
        const raw = this.recipientsInput.value;
        const cleaned = ApiService.parseNumbers(raw, this.settingCountryCode.value || '91');
        if (cleaned.length === 0) {
            this.showToast('No valid phone numbers found', 'warning');
            return;
        }

        this.recipientsInput.value = cleaned.join(' | ');
        this.updateNumberStats();
        this.updateLivePreview();
        this.showToast(`Cleaned & formatted ${cleaned.length} phone numbers`, 'success');
    }

    handleFileUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const content = event.target.result;
            const cleaned = ApiService.parseNumbers(content, this.settingCountryCode.value || '91');
            
            if (cleaned.length > 0) {
                this.recipientsInput.value = cleaned.join(' | ');
                this.updateNumberStats();
                this.updateLivePreview();
                this.showToast(`Imported ${cleaned.length} numbers from ${file.name}`, 'success');
            } else {
                this.showToast('No valid numbers extracted from file', 'danger');
            }
        };
        reader.readAsText(file);
    }

    updateLivePreview() {
        const messageText = this.messageInput.value || "Your message text will appear here...";
        const footerText = this.footerInput.value || "";
        const sender = this.quickSender.value || "";

        const imgUrl = this.imageUrlInput.value.trim();

        this.previewSenderId.textContent = sender ? `${sender} (AmanProjects)` : 'Your Sender Number';
        this.previewSubTitle.textContent = (this.messageType === 'channel') ? 'Official Channel Post' : 'Online • Business Account';
        
        if (this.messageType === 'poll') {
            this.previewChatMessage.textContent = `📊 ${this.pollNameInput.value || 'Poll Question'}`;
        } else {
            this.previewChatMessage.textContent = messageText;
        }

        // Image Preview
        if ((this.messageType === 'button' || this.messageType === 'list') && imgUrl) {
            this.waPreviewImage.src = imgUrl;
            this.waPreviewImage.style.display = 'block';
        } else {
            this.waPreviewImage.style.display = 'none';
        }

        // Footer Preview
        if (this.messageType !== 'poll' && footerText.trim()) {
            this.previewChatFooter.style.display = 'block';
            this.previewChatFooter.textContent = footerText;
        } else {
            this.previewChatFooter.style.display = 'none';
        }

        // Hide all custom elements by default
        this.waPreviewButtons.style.display = 'none';
        this.waPreviewListButton.style.display = 'none';
        this.waPreviewPollBox.style.display = 'none';

        // Render Mode Specific Card UI
        if (this.messageType === 'button' && this.buttons.length > 0) {
            this.waPreviewButtons.style.display = 'flex';
            this.waPreviewButtons.innerHTML = '';
            this.buttons.forEach(btn => {
                if (!btn.displayText) return;
                const bEl = document.createElement('div');
                bEl.className = 'wa-chat-btn';
                let icon = '💬';
                if (btn.type === 'call') icon = '📞';
                if (btn.type === 'url') icon = '🌐';
                if (btn.type === 'copy') icon = '📋';
                bEl.innerHTML = `<span>${icon}</span> <span>${btn.displayText}</span>`;
                this.waPreviewButtons.appendChild(bEl);
            });
        } else if (this.messageType === 'list') {
            this.waPreviewListButton.style.display = 'flex';
            this.waPreviewListButton.innerHTML = `
                <div class="wa-chat-btn" style="color: var(--wa-green);">
                    <span>📋</span> <span>${this.buttonTextInput.value || 'Menu'}</span>
                </div>`;
        } else if (this.messageType === 'poll') {
            this.waPreviewPollBox.style.display = 'flex';
            this.waPreviewPollBox.innerHTML = '';
            const opts = this.pollOptionsInput.value.split(',').map(s => s.trim()).filter(Boolean);
            opts.forEach(opt => {
                const optEl = document.createElement('div');
                optEl.className = 'wa-poll-option';
                optEl.innerHTML = `<span class="wa-poll-circle"></span> <span>${opt}</span>`;
                this.waPreviewPollBox.appendChild(optEl);
            });
        }

        const now = new Date();
        this.previewChatTime.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        const chars = messageText.length;
        const words = messageText.trim() ? messageText.trim().split(/\s+/).length : 0;
        this.charCountDisplay.textContent = `${chars} chars | ${words} words`;

        const cleanedNumbers = ApiService.parseNumbers(this.recipientsInput.value, this.settingCountryCode.value || '91');
        const numberParam = cleanedNumbers.length > 0 ? cleanedNumbers.join('|') : '';

        const optionsPayload = this.getOptionsPayload();

        // Build API GET URL Preview
        const generatedUrl = ApiService.buildUrl(
            this.quickBaseUrl.value || this.settings.baseUrl,
            this.quickApiKey.value || this.settings.apiKey,
            sender,
            numberParam,
            messageText,
            footerText,
            optionsPayload
        );

        this.generatedUrlPreview.textContent = generatedUrl;
    }

    copyGeneratedUrl() {
        const url = this.generatedUrlPreview.textContent;
        navigator.clipboard.writeText(url).then(() => {
            this.showToast('API GET URL copied to clipboard!', 'success');
        }).catch(() => {
            this.showToast('Failed to copy URL', 'danger');
        });
    }

    insertAtCursor(field, text) {
        const startPos = field.selectionStart;
        const endPos = field.selectionEnd;
        field.value = field.value.substring(0, startPos) + text + field.value.substring(endPos, field.value.length);
        field.selectionStart = startPos + text.length;
        field.selectionEnd = startPos + text.length;
        field.focus();
    }

    setSendMode(mode) {
        this.settings.sendMode = mode;
        if (mode === 'batch') {
            this.delaySliderGroup.style.display = 'none';
        } else {
            this.delaySliderGroup.style.display = 'block';
        }
    }

    async startSendingProcess() {
        const cleanedNumbers = ApiService.parseNumbers(this.recipientsInput.value, this.settingCountryCode.value || '91');
        const message = this.messageInput.value.trim();
        const footer = this.footerInput.value.trim();
        const optionsPayload = this.getOptionsPayload();

        if (this.messageType !== 'channel' && cleanedNumbers.length === 0) {
            this.showToast('Please enter at least one valid recipient number!', 'warning');
            return;
        }

        if (this.messageType === 'channel' && !this.channelUrlInput.value.trim()) {
            this.showToast('Please enter a WhatsApp Channel URL!', 'warning');
            return;
        }

        this.isSending = true;
        this.shouldStop = false;

        this.startSendBtn.style.display = 'none';
        this.stopSendBtn.style.display = 'inline-flex';
        this.progressBarFill.style.width = '0%';

        const baseUrl = this.quickBaseUrl.value.trim() || this.settings.baseUrl;
        const apiKey = this.quickApiKey.value.trim() || this.settings.apiKey;
        const sender = this.quickSender.value.trim() || this.settings.sender;

        if (this.messageType === 'channel') {
            // Single channel post dispatch
            this.showToast('Dispatching post to WhatsApp Channel...', 'info');
            this.progressBarFill.style.width = '50%';

            const res = await ApiService.sendMessage(baseUrl, apiKey, sender, '', message, footer, optionsPayload);
            this.progressBarFill.style.width = '100%';

            this.addLogEntry({
                timestamp: new Date().toLocaleTimeString(),
                numbers: this.channelUrlInput.value.trim(),
                count: 1,
                type: this.messageType,
                success: res.success,
                status: res.status,
                details: res.success ? `Channel Post Sent (${res.durationMs}ms)` : res.error
            });

            if (res.success) {
                this.showToast('Post published to Channel successfully!', 'success');
            } else {
                this.showToast(`Channel post failed: ${res.error}`, 'danger');
            }
        } else if (this.settings.sendMode === 'batch') {
            // Batch mode dispatch
            const numberParam = cleanedNumbers.join('|');
            this.showToast(`Dispatching ${this.messageType.toUpperCase()} batch for ${cleanedNumbers.length} recipients...`, 'info');
            this.progressBarFill.style.width = '50%';

            const res = await ApiService.sendMessage(baseUrl, apiKey, sender, numberParam, message, footer, optionsPayload);
            this.progressBarFill.style.width = '100%';

            this.addLogEntry({
                timestamp: new Date().toLocaleTimeString(),
                numbers: numberParam,
                count: cleanedNumbers.length,
                type: this.messageType,
                success: res.success,
                status: res.status,
                details: res.success ? `Batch Sent (${res.durationMs}ms)` : res.error
            });

            if (res.success) {
                this.showToast(`Batch message sent successfully to ${cleanedNumbers.length} recipients!`, 'success');
            } else {
                this.showToast(`Batch dispatch error: ${res.error}`, 'danger');
            }
        } else {
            // Sequential / Paced Mode dispatch
            const delaySec = parseFloat(this.delayRange.value);
            let successCount = 0;
            let failCount = 0;

            for (let i = 0; i < cleanedNumbers.length; i++) {
                if (this.shouldStop) {
                    this.showToast('Sending process stopped.', 'warning');
                    break;
                }

                const num = cleanedNumbers[i];
                const pct = Math.round(((i + 1) / cleanedNumbers.length) * 100);
                this.progressBarFill.style.width = `${pct}%`;

                const res = await ApiService.sendMessage(baseUrl, apiKey, sender, num, message, footer, optionsPayload);

                if (res.success) {
                    successCount++;
                } else {
                    failCount++;
                }

                this.addLogEntry({
                    timestamp: new Date().toLocaleTimeString(),
                    numbers: num,
                    count: 1,
                    type: this.messageType,
                    success: res.success,
                    status: res.status,
                    details: res.success ? `Sent OK (${res.durationMs}ms)` : res.error
                });

                if (i < cleanedNumbers.length - 1 && !this.shouldStop) {
                    await new Promise(r => setTimeout(r, delaySec * 1000));
                }
            }

            this.showToast(`Dispatch finished: ${successCount} Sent, ${failCount} Failed`, 'success');
        }

        this.finishSending();
    }

    stopSendingProcess() {
        this.shouldStop = true;
        this.finishSending();
    }

    finishSending() {
        this.isSending = false;
        this.startSendBtn.style.display = 'inline-flex';
        this.stopSendBtn.style.display = 'none';
    }

    addLogEntry(entry) {
        this.logs.unshift(entry);
        StorageManager.saveLogs(this.logs);
        this.renderLogs();
    }

    renderLogs() {
        if (this.logs.length === 0) {
            this.logTableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">
                        No messages dispatched yet. Enter recipient numbers & click Send.
                    </td>
                </tr>`;
            this.logSuccessBadge.textContent = '0 Success';
            this.logFailedBadge.textContent = '0 Failed';
            return;
        }

        let successTotal = 0;
        let failedTotal = 0;

        let rowsHtml = '';
        this.logs.forEach((log, index) => {
            if (log.success) successTotal += (log.count || 1);
            else failedTotal += (log.count || 1);

            const statusBadge = log.success 
                ? `<span class="status-tag success">✓ Success (${log.status})</span>`
                : `<span class="status-tag failed">✕ Failed (${log.status})</span>`;

            const typeIcons = {
                'text': ' 📝',
                'button': ' 🔘',
                'list': ' 📋',
                'channel': ' 📢',
                'poll': ' 📊'
            };
            const typeTag = typeIcons[log.type] || ' 📝';

            rowsHtml += `
                <tr>
                    <td>${this.logs.length - index}</td>
                    <td>${log.timestamp}${typeTag}</td>
                    <td style="font-family: monospace; max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                        ${log.numbers}
                    </td>
                    <td>${statusBadge}</td>
                    <td style="font-size: 0.725rem; color: var(--text-secondary);">${log.details || ''}</td>
                    <td>
                        <button class="btn btn-secondary btn-sm retry-btn" data-numbers="${log.numbers}">🔄 Retry</button>
                    </td>
                </tr>`;
        });

        this.logTableBody.innerHTML = rowsHtml;
        this.logSuccessBadge.textContent = `${successTotal} Success`;
        this.logFailedBadge.textContent = `${failedTotal} Failed`;

        document.querySelectorAll('.retry-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const nums = e.target.getAttribute('data-numbers');
                if (this.messageType !== 'channel') {
                    this.recipientsInput.value = nums;
                    this.updateNumberStats();
                } else {
                    this.channelUrlInput.value = nums;
                }
                this.updateLivePreview();
                this.showToast(`Loaded target for retry: ${nums}`, 'info');
            });
        });
    }

    clearAllLogs() {
        if (confirm('Clear all dispatch logs?')) {
            this.logs = [];
            StorageManager.clearLogs();
            this.renderLogs();
            this.progressBarFill.style.width = '0%';
            this.showToast('Logs cleared.', 'info');
        }
    }

    exportLogsToCsv() {
        if (this.logs.length === 0) {
            this.showToast('No logs available to export!', 'warning');
            return;
        }

        let csv = 'Timestamp,Type,Recipients/Target,Count,Status,Details\n';
        this.logs.forEach(l => {
            const numbersEsc = `"${l.numbers.replace(/"/g, '""')}"`;
            const detailsEsc = `"${(l.details || '').replace(/"/g, '""')}"`;
            csv += `${l.timestamp},${l.type || 'text'},${numbersEsc},${l.count || 1},${l.success ? 'Success' : 'Failed'},${detailsEsc}\n`;
        });

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `wa_dispatch_logs_${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        this.showToast('Exported CSV file', 'success');
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = 'toast';
        
        let icon = 'ℹ️';
        if (type === 'success') icon = '✅';
        if (type === 'danger') icon = '❌';
        if (type === 'warning') icon = '⚠️';

        toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
        this.toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            toast.style.transition = 'all 0.25s ease';
            setTimeout(() => toast.remove(), 250);
        }, 3000);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.app = new AppController();
});
