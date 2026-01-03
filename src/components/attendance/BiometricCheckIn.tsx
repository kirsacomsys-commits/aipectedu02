import { useState } from 'react';
import { Fingerprint, Check, Loader2, Scan } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useAttendance } from '@/hooks/useAttendance';

interface BiometricCheckInProps {
  courseId?: string;
  onSuccess?: () => void;
}

export function BiometricCheckIn({ courseId, onSuccess }: BiometricCheckInProps) {
  const { checkIn } = useAttendance();
  const [scanning, setScanning] = useState(false);
  const [success, setSuccess] = useState(false);
  const [progress, setProgress] = useState(0);
  const [scanPhase, setScanPhase] = useState<'idle' | 'scanning' | 'processing' | 'verified'>('idle');

  const handleBiometricScan = async () => {
    setScanning(true);
    setScanPhase('scanning');
    setProgress(0);

    // Simulate fingerprint scanning with progress
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 150));
      setProgress(i);
      
      if (i === 50) {
        setScanPhase('processing');
      }
    }

    setScanPhase('verified');
    
    const result = await checkIn('biometric', courseId);
    
    setScanning(false);
    
    if (!result.error) {
      setSuccess(true);
      onSuccess?.();
      setTimeout(() => {
        setSuccess(false);
        setScanPhase('idle');
        setProgress(0);
      }, 3000);
    } else {
      setScanPhase('idle');
      setProgress(0);
    }
  };

  const getPhaseMessage = () => {
    switch (scanPhase) {
      case 'scanning':
        return 'Place your finger on the scanner...';
      case 'processing':
        return 'Processing biometric data...';
      case 'verified':
        return 'Identity verified!';
      default:
        return 'Touch the button to scan';
    }
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Fingerprint className="w-5 h-5" />
          Biometric Check-In
        </CardTitle>
        <CardDescription>
          Use fingerprint or face recognition (simulated)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Biometric Scanner Visualization */}
        <div className="relative mx-auto w-48 h-48">
          <div
            className={`w-full h-full rounded-full border-4 flex items-center justify-center transition-all duration-300 ${
              success
                ? 'border-success bg-success/10'
                : scanning
                ? 'border-primary bg-primary/5 animate-pulse'
                : 'border-muted bg-muted/30'
            }`}
          >
            {success ? (
              <Check className="w-20 h-20 text-success" />
            ) : scanning ? (
              <div className="relative">
                <Fingerprint className="w-20 h-20 text-primary" />
                <Scan className="w-24 h-24 text-primary/50 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-ping" />
              </div>
            ) : (
              <Fingerprint className="w-20 h-20 text-muted-foreground" />
            )}
          </div>
        </div>

        {/* Progress and Status */}
        {scanning && (
          <div className="space-y-2">
            <Progress value={progress} className="h-2" />
            <p className="text-sm text-center text-muted-foreground">
              {getPhaseMessage()}
            </p>
          </div>
        )}

        {success && (
          <p className="text-sm text-center text-success font-medium">
            ✓ Successfully checked in via biometric
          </p>
        )}

        <Button
          onClick={handleBiometricScan}
          disabled={scanning || success}
          className="w-full"
          variant="gradient"
        >
          {scanning ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Scanning...
            </>
          ) : success ? (
            <>
              <Check className="w-4 h-4 mr-2" />
              Verified
            </>
          ) : (
            <>
              <Fingerprint className="w-4 h-4 mr-2" />
              Start Biometric Scan
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
