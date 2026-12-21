import { useEffect, useState } from "react";
import { Download, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}
export function InstallApp() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    setInstalled(window.matchMedia("(display-mode: standalone)").matches);
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPrompt);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);
  if (installed) return null;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Install LocalBiz app">
          <Smartphone />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>LocalBiz on your phone</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Open localbizportal.lovable.app in your phone’s browser, then add it to your home screen.
          An internet connection is required.
        </p>
        {prompt ? (
          <Button
            onClick={async () => {
              await prompt.prompt();
              await prompt.userChoice;
              setPrompt(null);
            }}
          >
            <Download /> Install app
          </Button>
        ) : (
          <div className="space-y-3 text-sm">
            <p>
              <strong>Android / Chrome:</strong> Open the browser menu and choose “Install app” or
              “Add to Home screen”.
            </p>
            <p>
              <strong>iPhone / Safari:</strong> Tap Share, then “Add to Home Screen”.
            </p>
            <p className="text-muted-foreground">
              Installation options vary by browser. This is a home-screen web app, not an App Store
              or Google Play download.
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
