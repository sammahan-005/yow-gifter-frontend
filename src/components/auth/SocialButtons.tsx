"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth.service";
import { useUiPreferences } from "@/providers";

type GoogleCredentialResponse = {
  credential?: string;
};

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: GoogleCredentialResponse) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              type?: "standard" | "icon";
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              width?: number;
            }
          ) => void;
          prompt: () => void;
        };
      };
    };
  }
}

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() || "";

export default function SocialButtons() {
  const router = useRouter();
  const { lang } = useUiPreferences();
  const googleContainerRef = useRef<HTMLDivElement | null>(null);
  const renderedWidthRef = useRef<number>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [gsiReady, setGsiReady] = useState(false);
  const [gsiError, setGsiError] = useState(false);

  const handleGoogleCredential = useCallback(
    async (response: GoogleCredentialResponse) => {
      if (!response.credential) {
        setError(
          lang === "fr"
            ? "Aucun jeton Google reçu."
            : "No Google credential received."
        );
        return;
      }

      setLoading(true);
      setError(null);
      try {
        await authService.loginWithGoogle(response.credential);
        router.push("/explorer");
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : lang === "fr"
              ? "Échec de la connexion Google."
              : "Google sign-in failed.";
        setError(msg);
      } finally {
        setLoading(false);
      }
    },
    [lang, router]
  );

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;

    let initialized = false;

    const renderGoogleButton = () => {
      const idApi = window.google?.accounts?.id;
      const container = googleContainerRef.current;
      if (!idApi || !container) return;

      if (!initialized) {
        idApi.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleCredential,
        });
        initialized = true;
      }

      const targetWidth = Math.min(
        400,
        Math.max(200, Math.round(container.clientWidth || 360))
      );
      if (
        Math.abs(targetWidth - renderedWidthRef.current) < 4 &&
        container.childElementCount > 0
      ) {
        return;
      }

      renderedWidthRef.current = targetWidth;
      container.innerHTML = "";
      idApi.renderButton(container, {
        type: "standard",
        theme: "outline",
        size: "large",
        width: targetWidth,
      });
      setGsiError(false);
      setGsiReady(true);
    };

    const handleScriptError = () => {
      setGsiError(true);
      setGsiReady(false);
    };

    const container = googleContainerRef.current;
    const resizeObserver =
      typeof ResizeObserver !== "undefined" && container
        ? new ResizeObserver(() => {
            if (window.google?.accounts?.id) {
              renderGoogleButton();
            }
          })
        : null;

    if (resizeObserver && container) {
      resizeObserver.observe(container);
    }

    if (window.google?.accounts?.id) {
      renderGoogleButton();
      return () => {
        resizeObserver?.disconnect();
      };
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existingScript) {
      existingScript.addEventListener("load", renderGoogleButton);
      existingScript.addEventListener("error", handleScriptError);
      return () => {
        existingScript.removeEventListener("load", renderGoogleButton);
        existingScript.removeEventListener("error", handleScriptError);
        resizeObserver?.disconnect();
      };
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = renderGoogleButton;
    script.onerror = handleScriptError;
    document.head.appendChild(script);

    return () => {
      script.onload = null;
      script.onerror = null;
      resizeObserver?.disconnect();
    };
  }, [handleGoogleCredential]);

  const handleFallbackClick = () => {
    if (!GOOGLE_CLIENT_ID) {
      setError(
        lang === "fr"
          ? "Connexion Google non configurée : ajoutez NEXT_PUBLIC_GOOGLE_CLIENT_ID dans .env.local."
          : "Google sign-in not configured: set NEXT_PUBLIC_GOOGLE_CLIENT_ID in .env.local."
      );
      return;
    }

    if (gsiError || !window.google?.accounts?.id) {
      setError(
        lang === "fr"
          ? "Impossible de charger la connexion Google (vérifiez votre connexion ou désactivez votre bloqueur de publicités)."
          : "Unable to load Google sign-in (check your connection or disable any ad blocker)."
      );
      return;
    }

    window.google.accounts.id.prompt();
  };

  return (
    <div className="mb-5">
      {error && (
        <div
          role="alert"
          className="mb-3 p-3 rounded-[12px] bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-medium"
        >
          {error}
        </div>
      )}

      <div className="relative">
        <button
          type="button"
          disabled={loading}
          onClick={handleFallbackClick}
          className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 bg-[#FFFFFF] dark:bg-[#141917] hover:bg-[#F2F3F2] dark:hover:bg-[#1B221F] rounded-[12px] transition-colors border border-[#E5E7E6] dark:border-[#262F2B] cursor-pointer disabled:opacity-70"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              fill="#EA4335"
            />
          </svg>
          <span className="text-sm font-medium text-[#111312] dark:text-[#F1F4F2]">
            {loading
              ? lang === "fr"
                ? "Connexion..."
                : "Signing in..."
              : lang === "fr"
                ? "Continuer avec Google"
                : "Continue with Google"}
          </span>
        </button>

        {GOOGLE_CLIENT_ID && (
          <div
            ref={googleContainerRef}
            aria-hidden={!gsiReady}
            className={`absolute inset-0 flex items-center justify-center overflow-hidden rounded-[12px] opacity-0 ${
              !gsiReady || loading ? "pointer-events-none" : ""
            }`}
          />
        )}
      </div>
    </div>
  );
}
