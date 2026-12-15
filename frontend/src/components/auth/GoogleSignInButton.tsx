import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { toast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: 'outline' | 'filled_blue' | 'filled_black';
              size?: 'large' | 'medium' | 'small';
              width?: number;
              text?: 'signin_with' | 'signup_with' | 'continue_with';
            }
          ) => void;
        };
      };
    };
  }
}

interface GoogleSignInButtonProps {
  mode?: 'signin' | 'signup';
}

export const GoogleSignInButton = ({ mode = 'signin' }: GoogleSignInButtonProps) => {
  const buttonRef = useRef<HTMLDivElement>(null);
  const { googleLogin } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId || !buttonRef.current) return;

    const initializeGsi = () => {
      if (!window.google?.accounts?.id || !buttonRef.current) return;

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          if (!response.credential) {
            toast({
              title: 'Google Sign-In Failed',
              description: 'No credential received from Google.',
              variant: 'destructive',
            });
            return;
          }

          setIsLoading(true);
          try {
            await googleLogin(response.credential);
            toast({
              title: 'Welcome!',
              description: 'You have successfully signed in with Google.',
            });
            navigate('/');
          } catch (error) {
            toast({
              title: 'Google Sign-In Failed',
              description: error instanceof Error ? error.message : 'Authentication failed',
              variant: 'destructive',
            });
          } finally {
            setIsLoading(false);
          }
        },
      });

      buttonRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: 'outline',
        size: 'large',
        width: buttonRef.current.offsetWidth || 360,
        text: mode === 'signup' ? 'signup_with' : 'continue_with',
      });
    };

    if (window.google?.accounts?.id) {
      initializeGsi();
      return;
    }

    const existingScript = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existingScript) {
      existingScript.addEventListener('load', initializeGsi);
      return () => existingScript.removeEventListener('load', initializeGsi);
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initializeGsi;
    document.body.appendChild(script);

    return () => {
      script.onload = null;
    };
  }, [clientId, googleLogin, mode, navigate]);

  if (!clientId) {
    return (
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={() =>
          toast({
            title: 'Google Sign-In Not Configured',
            description: 'Set VITE_GOOGLE_CLIENT_ID in frontend/.env to enable Google Sign-In.',
            variant: 'destructive',
          })
        }
      >
        {mode === 'signup' ? 'Sign up with Google' : 'Continue with Google'}
      </Button>
    );
  }

  return (
    <div className="w-full">
      <div
        ref={buttonRef}
        className={`w-full flex justify-center ${isLoading ? 'opacity-50 pointer-events-none' : ''}`}
      />
    </div>
  );
};
