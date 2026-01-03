import { useState, useEffect } from 'react';
import { QrCode, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAttendance } from '@/hooks/useAttendance';

interface QRCodeCheckInProps {
  courseId?: string;
  onSuccess?: () => void;
}

export function QRCodeCheckIn({ courseId, onSuccess }: QRCodeCheckInProps) {
  const { checkIn } = useAttendance();
  const [scanning, setScanning] = useState(false);
  const [success, setSuccess] = useState(false);
  const [qrValue, setQrValue] = useState('');

  // Generate a simple QR code value (in real app, this would be scanned)
  const generateQRCode = () => {
    const timestamp = Date.now();
    const code = `ATT-${timestamp}-${Math.random().toString(36).substring(7)}`;
    setQrValue(code);
  };

  useEffect(() => {
    generateQRCode();
    const interval = setInterval(generateQRCode, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const handleScan = async () => {
    setScanning(true);
    
    // Simulate QR scanning delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const result = await checkIn('qr_code', courseId);
    
    setScanning(false);
    
    if (!result.error) {
      setSuccess(true);
      onSuccess?.();
      setTimeout(() => setSuccess(false), 3000);
    }
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <QrCode className="w-5 h-5" />
          QR Code Check-In
        </CardTitle>
        <CardDescription>
          Scan the QR code or click to check in
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* QR Code Display */}
        <div className="relative mx-auto w-48 h-48 bg-white rounded-lg p-4 border-2 border-dashed border-muted flex items-center justify-center">
          {success ? (
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-2">
                <Check className="w-8 h-8 text-success" />
              </div>
              <p className="text-sm font-medium text-success">Checked In!</p>
            </div>
          ) : (
            <div className="text-center">
              {/* Simple QR representation */}
              <div className="grid grid-cols-5 gap-1 mb-2">
                {Array.from({ length: 25 }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-6 h-6 ${
                      Math.random() > 0.5 ? 'bg-foreground' : 'bg-background border border-muted'
                    }`}
                  />
                ))}
              </div>
              <p className="text-xs text-muted-foreground truncate max-w-[150px]">
                {qrValue}
              </p>
            </div>
          )}
        </div>

        <Button
          onClick={handleScan}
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
              Checked In
            </>
          ) : (
            <>
              <QrCode className="w-4 h-4 mr-2" />
              Scan to Check In
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
