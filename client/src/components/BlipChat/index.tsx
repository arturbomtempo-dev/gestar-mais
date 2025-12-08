'use client';

import { useEffect } from 'react';

interface BlipChatInstance {
    withAppKey: (key: string) => BlipChatInstance;
    withButton: (options: { color: string; icon: string }) => BlipChatInstance;
    withCustomCommonUrl: (url: string) => BlipChatInstance;
    build: () => void;
}

interface BlipChatConstructor {
    new (): BlipChatInstance;
}

export default function BlipChat() {
    const APP_KEY = process.env.NEXT_PUBLIC_BLIP_APP_KEY;
    const CUSTOM_URL = process.env.NEXT_PUBLIC_BLIP_CUSTOM_URL;

    useEffect(() => {
        if (!APP_KEY) {
            console.warn(
                '[BlipChat] NEXT_PUBLIC_BLIP_APP_KEY is not set. Skipping chat widget load.'
            );
            return;
        }

        const win = window as Window & {
            __blipChatInitialized?: boolean;
            BlipChat?: BlipChatConstructor;
        };
        if (win.__blipChatInitialized) return;

        const existing = document.getElementById('blip-chat-script');
        function initBlip() {
            try {
                if (!win.BlipChat) {
                    console.warn('[BlipChat] BlipChat constructor not available after script load');
                    return;
                }

                if (win.__blipChatInitialized) return;

                new win.BlipChat()
                    .withAppKey(APP_KEY!)
                    .withButton({ color: '#b26be4', icon: '' })
                    .withCustomCommonUrl(CUSTOM_URL || '')
                    .build();

                win.__blipChatInitialized = true;
            } catch (err) {
                console.error('[BlipChat] failed to initialize', err);
            }
        }

        if (existing) {
            if ((window as Window & { BlipChat?: BlipChatConstructor }).BlipChat) initBlip();
            return;
        }

        const script = document.createElement('script');
        script.id = 'blip-chat-script';
        script.src = 'https://unpkg.com/blip-chat-widget';
        script.type = 'text/javascript';
        script.async = true;
        script.onload = () => initBlip();
        script.onerror = () => {
            console.error('[BlipChat] failed to load script');
        };

        document.body.appendChild(script);
    }, [APP_KEY, CUSTOM_URL]);

    return null;
}
