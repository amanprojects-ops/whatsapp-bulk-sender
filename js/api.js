/**
 * API Service for WhatsApp Message Sender
 * Supports 5 Endpoints:
 * - /send-message (Standard Text)
 * - /send-button (Interactive Buttons)
 * - /send-list (Interactive Menu List)
 * - /send-text-channel (WhatsApp Channel Post)
 * - /send-poll (Interactive Poll Vote)
 */

export const ApiService = {
    /**
     * Sanitizes input string into clean array of phone numbers.
     */
    parseNumbers(rawInput, defaultCountryCode = '91') {
        if (!rawInput || typeof rawInput !== 'string') return [];
        
        const tokens = rawInput
            .replace(/[\r\n,|\s]+/g, '|')
            .split('|')
            .map(s => s.trim())
            .filter(Boolean);

        const cleanedNumbers = [];
        const seen = new Set();

        for (let token of tokens) {
            let digitsOnly = token.replace(/\D/g, '');
            if (!digitsOnly) continue;

            if (digitsOnly.length === 10 && defaultCountryCode) {
                digitsOnly = defaultCountryCode + digitsOnly;
            }

            if (!seen.has(digitsOnly)) {
                seen.add(digitsOnly);
                cleanedNumbers.push(digitsOnly);
            }
        }

        return cleanedNumbers;
    },

    /**
     * Constructs the full request URL according to API specs.
     * Supports messageType: 'text' | 'button' | 'list' | 'channel' | 'poll'
     */
    buildUrl(baseUrl, apiKey, sender, numberParam, message, footer, options = {}) {
        let cleanBase = (baseUrl || '').trim();
        if (!cleanBase) cleanBase = 'http://127.0.0.1:8000/send-message';

        const messageType = options.messageType || 'text';

        // Endpoint mapping dictionary
        const endpointMap = {
            'text': '/send-message',
            'button': '/send-button',
            'list': '/send-list',
            'channel': '/send-text-channel',
            'poll': '/send-poll'
        };

        const targetEndpoint = endpointMap[messageType] || '/send-message';

        // Replace endpoint dynamically
        const knownEndpoints = ['/send-message', '/send-button', '/send-list', '/send-text-channel', '/send-poll'];
        let endpointReplaced = false;

        for (let ep of knownEndpoints) {
            if (cleanBase.includes(ep)) {
                cleanBase = cleanBase.replace(ep, targetEndpoint);
                endpointReplaced = true;
                break;
            }
        }

        if (!endpointReplaced) {
            cleanBase = cleanBase.replace(/\/$/, '') + targetEndpoint;
        }

        const url = new URL(cleanBase);
        url.searchParams.set('sender', sender || '');
        url.searchParams.set('api_key', apiKey || '');

        // Recipient number for non-channel endpoints
        if (messageType !== 'channel') {
            url.searchParams.set('number', numberParam || '');
        }

        // Endpoint Specific Parameter Serialization
        if (messageType === 'channel') {
            // Channel post: url, message, footer
            if (options.channelUrl) {
                url.searchParams.set('url', options.channelUrl.trim());
            }
            url.searchParams.set('message', message || '');
            if (footer && footer.trim()) url.searchParams.set('footer', footer.trim());

        } else if (messageType === 'poll') {
            // Poll post: sender, api_key, number, name (question), option, countable
            url.searchParams.set('name', options.pollName || message || 'Poll Question');
            
            const optionString = Array.isArray(options.pollOptions) 
                ? options.pollOptions.filter(Boolean).join(',') 
                : (options.pollOptions || 'Option 1,Option 2');
            
            url.searchParams.set('option', optionString);
            url.searchParams.set('countable', options.countable !== undefined ? String(options.countable) : '1');

        } else if (messageType === 'list') {
            // List post: name, title, buttontext, message, footer, image, sections
            url.searchParams.set('name', options.listName || 'Message list');
            url.searchParams.set('title', options.listTitle || 'Title list');
            url.searchParams.set('buttontext', options.buttonText || 'Menu');
            url.searchParams.set('message', message || '');

            if (footer && footer.trim()) url.searchParams.set('footer', footer.trim());
            if (options.imageUrl && options.imageUrl.trim()) url.searchParams.set('image', options.imageUrl.trim());

            if (options.sections) {
                const sectionsJson = typeof options.sections === 'string' 
                    ? options.sections 
                    : JSON.stringify(options.sections);
                url.searchParams.set('sections', sectionsJson);
            }

        } else if (messageType === 'button') {
            // Button post: image, footer, message, button[i]
            if (options.imageUrl && options.imageUrl.trim()) url.searchParams.set('image', options.imageUrl.trim());
            if (footer && footer.trim()) url.searchParams.set('footer', footer.trim());
            url.searchParams.set('message', message || '');

            if (Array.isArray(options.buttons)) {
                options.buttons.forEach((btn, index) => {
                    if (!btn.displayText) return;
                    const prefix = `button[${index}]`;
                    url.searchParams.set(`${prefix}[type]`, btn.type || 'reply');
                    url.searchParams.set(`${prefix}[displayText]`, btn.displayText || '');

                    if (btn.type === 'call' && btn.phoneNumber) {
                        url.searchParams.set(`${prefix}[phoneNumber]`, btn.phoneNumber);
                    } else if (btn.type === 'url' && btn.url) {
                        url.searchParams.set(`${prefix}[url]`, btn.url);
                    } else if (btn.type === 'copy' && btn.copyText) {
                        url.searchParams.set(`${prefix}[copyText]`, btn.copyText);
                    }
                });
            }

        } else {
            // Standard Text post
            if (footer && footer.trim()) url.searchParams.set('footer', footer.trim());
            url.searchParams.set('message', message || '');
        }

        return url.toString();
    },

    /**
     * Sends HTTP GET request to the selected API server endpoint.
     */
    async sendMessage(baseUrl, apiKey, sender, numberParam, message, footer, options = {}) {
        const fullUrl = this.buildUrl(baseUrl, apiKey, sender, numberParam, message, footer, options);
        const startTime = Date.now();

        try {
            const response = await fetch(fullUrl, {
                method: 'GET',
                mode: 'cors',
                headers: {
                    'Accept': 'application/json, text/plain, */*'
                }
            });

            const durationMs = Date.now() - startTime;
            let responseData = null;
            const contentType = response.headers.get('content-type') || '';

            if (contentType.includes('application/json')) {
                responseData = await response.json();
            } else {
                responseData = await response.text();
            }

            if (response.ok) {
                return {
                    success: true,
                    status: response.status,
                    data: responseData,
                    url: fullUrl,
                    durationMs
                };
            } else {
                return {
                    success: false,
                    status: response.status,
                    error: typeof responseData === 'object' ? JSON.stringify(responseData) : responseData || `HTTP ${response.status}`,
                    url: fullUrl,
                    durationMs
                };
            }
        } catch (fetchError) {
            console.warn('CORS or Direct Fetch error, trying no-cors fallback:', fetchError);
            
            try {
                const noCorsResponse = await fetch(fullUrl, { method: 'GET', mode: 'no-cors' });
                const durationMs = Date.now() - startTime;
                return {
                    success: true,
                    status: 200,
                    data: 'Request sent successfully (Opaque No-CORS Response)',
                    url: fullUrl,
                    durationMs,
                    note: 'No-CORS Mode'
                };
            } catch (noCorsError) {
                const durationMs = Date.now() - startTime;
                return {
                    success: false,
                    status: 0,
                    error: fetchError.message || 'Network error or server unreachable at ' + baseUrl,
                    url: fullUrl,
                    durationMs
                };
            }
        }
    }
};
