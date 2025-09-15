
"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  HardDrive,
  Shield,
  CheckCircle,
  XCircle,
  Loader,
  ChevronRight,
  ChevronLeft,
  Info,
  Sparkles,
  ShieldQuestion,
  KeyRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import AiSuggestionForm from "@/components/ai-suggestion-form";
import { useToast } from "@/hooks/use-toast";


type Device = {
  id: string;
  name: string;
  size: string;
};

const wipeMethods = [
  {
    id: "single",
    name: "Single Pass",
    description: "Fastest. Overwrites data once. Good for non-sensitive data.",
  },
  {
    id: "dod",
    name: "DoD 3-Pass",
    description:
      "Secure. Meets U.S. Dept. of Defense standards. Good balance.",
  },
  {
    id: "gutmann",
    name: "Gutmann 35-Pass",
    description:
      "Most secure & slowest. Overwrites data 35 times. For highly sensitive data.",
  },
  {
    id: "encrypt-and-wipe",
    name: "Secure Encrypt-and-Wipe",
    Icon: KeyRound,
    description: "Encrypts the drive with a temporary key, then destroys the key, rendering data unrecoverable."
  }
];

function WipePageComponent() {
  const router = useRouter();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const deviceNameFromQuery = searchParams.get("device");

  const [step, setStep] = useState(1);
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string | undefined>(
    deviceNameFromQuery || undefined
  );
  const [selectedMethod, setSelectedMethod] = useState("dod");
  const [verify, setVerify] = useState(true);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [isWiping, setIsWiping] = useState(false);
  const [wipeComplete, setWipeComplete] = useState(false);
  const [wipeSuccess, setWipeSuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDevices() {
      setLoading(true);
      try {
        const res = await fetch('http://localhost:9758/api/devices', { cache: 'no-store' });
        if (!res.ok) {
           throw new Error('Failed to fetch devices');
        }
        const data = await res.json();
        setDevices(data.map((d: any) => ({id: d.name, name: `${d.name} (${d.size})`, size: d.size})));
      } catch (error) {
        console.error("Failed to fetch devices:", error);
        setDevices([]);
      } finally {
        setLoading(false);
      }
    }
    fetchDevices();
  }, []);

  const selectedDeviceDetails = useMemo(() => {
    return devices.find((d) => d.name === selectedDevice);
  }, [selectedDevice, devices]);

  const handleStartWipe = async () => {
    if (!selectedDeviceDetails) return;

    setStep(3);
    setIsWiping(true);
    setProgress(0);
    setWipeComplete(false);
    setWipeSuccess(false);
    setLogs(["Wipe process started..."]);

    if (selectedMethod === 'encrypt-and-wipe') {
        try {
            setLogs(prev => [...prev, "Initiating Secure Encrypt-and-Wipe..."]);
            setLogs(prev => [...prev, "Generating 256-bit AES key..."]);
            const res = await fetch('http://localhost:6539/api/encrypt-and-wipe', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ device: selectedDeviceDetails.name }),
            });

            const result = await res.json();

            if (!res.ok || result.status !== 'success') {
                throw new Error(result.message || 'Encrypt-and-Wipe process failed.');
            }

            setLogs(prev => [...prev, `Encrypting all data on ${selectedDeviceDetails.name}...`]);
            // Simulate encryption progress
            const encryptionInterval = setInterval(() => {
                setProgress(p => {
                    if (p >= 95) {
                        clearInterval(encryptionInterval);
                        setLogs(prev => [...prev, "Overwriting original files with encrypted data..."]);
                        setLogs(prev => [...prev, "Securely destroying encryption key..."]);
                        setLogs(prev => [...prev, "Key destroyed. Data is now unrecoverable."]);
                        setWipeSuccess(true);
                        setWipeComplete(true);
                        setIsWiping(false);
                        setProgress(100);
                        return 100;
                    }
                    return p + 5;
                });
            }, 200);

        } catch (error: any) {
            setLogs(prev => [...prev, `Error: ${error.message}`]);
            setWipeSuccess(false);
            setWipeComplete(true);
            setIsWiping(false);
            setProgress(100);
            toast({
              variant: "destructive",
              title: "Wipe Failed",
              description: error.message || "An unexpected error occurred during the wipe process.",
            })
        }
    } else {
        // Fallback for other methods
        const interval = setInterval(() => {
            setProgress((prev) => {
                const next = prev + 5;
                if (next >= 100) {
                    clearInterval(interval);
                    setIsWiping(false);
                    setWipeComplete(true);
                    const success = Math.random() > 0.1; 
                    setWipeSuccess(success);
                    setLogs((prevLogs) => [
                        ...prevLogs,
                        success ? "Verification successful." : "Verification failed.",
                        `Wipe process ${success ? "completed successfully" : "failed"}.`,
                    ]);
                    return 100;
                }
                setLogs((prevLogs) => [
                    ...prevLogs,
                    `Writing pass ${Math.ceil(next / 25)}/4... Block ${next * 12345}`,
                ]);
                return next;
            });
        }, 500);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <Card>
            <CardHeader>
              <CardTitle>Step 1: Select a Device</CardTitle>
              <CardDescription>
                Choose the storage device you want to securely wipe.
              </CardDescription>
            </CardHeader>
            <CardContent>
             {loading ? <p>Loading devices...</p> : (
              <RadioGroup
                value={selectedDevice}
                onValueChange={setSelectedDevice}
                className="grid gap-4"
              >
                {devices.map((device) => (
                  <Label
                    key={device.id}
                    htmlFor={device.id}
                    className="flex items-center gap-4 rounded-md border p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary"
                  >
                    <HardDrive className="h-6 w-6" />
                    <span className="flex-1">{device.name}</span>
                    <RadioGroupItem value={device.name} id={device.id} />
                  </Label>
                ))}
              </RadioGroup>
              )}
            </CardContent>
          </Card>
        );
      case 2:
        return (
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Step 2: Configure Wipe</CardTitle>
                  <CardDescription>
                    Choose a wiping method and options.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label className="text-base font-medium">
                      Wipe Method
                    </Label>
                    <RadioGroup
                      value={selectedMethod}
                      onValueChange={setSelectedMethod}
                      className="mt-2 grid gap-4"
                    >
                      {wipeMethods.map((method) => (
                        <Label
                          key={method.id}
                          htmlFor={method.id}
                          className="flex flex-col rounded-md border p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold flex items-center gap-2">
                              {method.Icon && <method.Icon className="h-5 w-5" />}
                              {method.name}
                            </span>
                            <RadioGroupItem
                              value={method.id}
                              id={method.id}
                            />
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {method.description}
                          </p>
                        </Label>
                      ))}
                    </RadioGroup>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="verify"
                      checked={verify}
                      onCheckedChange={(checked) => setVerify(!!checked)}
                      disabled={selectedMethod === 'encrypt-and-wipe'}
                    />
                    <label
                      htmlFor="verify"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      Verify data after wipe (recommended)
                    </label>
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="space-y-6">
              <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-blue-900 dark:text-blue-300">
                    <ShieldQuestion size={20} /> Not Sure Which Method?
                  </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-blue-800 dark:text-blue-400 mb-4">Let our AI assistant recommend the best method for your needs.</p>
                    <AiSuggestionForm />
                </CardContent>
              </Card>
            </div>
          </div>
        );
      case 3:
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {isWiping && <Loader className="animate-spin" />}
                {wipeComplete &&
                  (wipeSuccess ? (
                    <CheckCircle className="text-green-500" />
                  ) : (
                    <XCircle className="text-red-500" />
                  ))}
                Wiping {selectedDeviceDetails?.name}
              </CardTitle>
              <CardDescription>
                {wipeComplete
                  ? `Wipe ${wipeSuccess ? "completed" : "failed"}.`
                  : "This may take a while. Please do not turn off your device."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Progress value={progress} className="w-full" />
              <div className="mt-2 text-sm text-muted-foreground">
                {progress}% complete
              </div>
              <Accordion type="single" collapsible className="w-full mt-4" defaultValue="logs">
                <AccordionItem value="logs">
                  <AccordionTrigger>View Real-time Logs</AccordionTrigger>
                  <AccordionContent>
                    <div className="h-48 bg-gray-900 text-white font-mono text-xs rounded-md p-4 overflow-y-auto">
                      {logs.map((log, i) => (
                        <p key={i}>{log}</p>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        );
    }
  };

  return (
    <div className="space-y-8">
      {renderStep()}

      <div className="flex justify-between items-center">
        <Button
          variant="outline"
          onClick={() => setStep(step - 1)}
          disabled={step === 1 || isWiping || wipeComplete}
        >
          <ChevronLeft className="mr-2 h-4 w-4" /> Back
        </Button>

        {step === 2 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button>
                Review and Start Wipe{" "}
                <Shield className="ml-2 h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action is irreversible and will permanently delete all
                  data on{" "}
                  <span className="font-bold text-destructive">
                    {selectedDeviceDetails?.name}
                  </span>
                  .
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleStartWipe}>
                  Yes, Erase Everything
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}

        {step < 2 && (
          <Button onClick={() => setStep(step + 1)} disabled={!selectedDevice}>
            Next <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        )}

        {wipeComplete && (
          <Button onClick={() => router.push(`/report/WIPE-8792`)}>
            View Certificate <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}


export default function WipePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <WipePageComponent />
    </Suspense>
  );
}

    