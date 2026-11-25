import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToken } from '../context/TokenContext';
import { Html5Qrcode } from 'html5-qrcode';
import { QRCodeSVG } from 'qrcode.react';
import { parseQrPayload } from '../services/tokenService';
import {
  Camera,
  QrCode,
  Keyboard,
  CheckCircle2,
  AlertCircle,
  XCircle,
  RefreshCw,
  ShieldCheck,
  MapPin,
  Ticket,
  Plus,
  ArrowRight,
  Sparkles
} from 'lucide-react';

export default function QrCheckInPage() {
  const { activeToken, checkInToken } = useToken();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('SCANNER'); // 'SCANNER' | 'MY_PASS' | 'MANUAL'
  
  // Camera Scanner States
  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [scanResult, setScanResult] = useState(null); // { success: boolean, message: string, token?: object }
  const [isProcessing, setIsProcessing] = useState(false);

  // Manual Input State
  const [manualTokenInput, setManualTokenInput] = useState('');
  const [manualError, setManualError] = useState('');

  const html5QrCodeRef = useRef(null);
  const scannerContainerId = 'smartq-qr-reader';

  // Cleanup scanner on unmount or tab change
  useEffect(() => {
    return () => {
      stopCameraScanner();
    };
  }, [activeTab]);

  const startCameraScanner = async () => {
    setCameraError(null);
    setScanResult(null);
    setIsScanning(true);

    // Give DOM time to render reader div
    setTimeout(async () => {
      try {
        if (!html5QrCodeRef.current) {
          html5QrCodeRef.current = new Html5Qrcode(scannerContainerId);
        }

        const config = {
          fps: 10,
          qrbox: { width: 220, height: 220 },
          aspectRatio: 1.0
        };

        await html5QrCodeRef.current.start(
          { facingMode: 'environment' },
          config,
          onQrScanSuccess,
          (errorMessage) => {
            // Ignore frame scan failures
          }
        );
      } catch (err) {
        console.warn('Camera Scanner error:', err);
        setIsScanning(false);
        if (err?.name === 'NotAllowedError' || String(err).includes('Permission')) {
          setCameraError('Camera access is required to scan the SmartQ QR code. Please grant camera permissions and try again.');
        } else if (err?.name === 'NotFoundError' || String(err).includes('DevicesNotFoundError')) {
          setCameraError('No camera device detected on this system. Please use Manual Check-In fallback.');
        } else {
          setCameraError(err.message || 'Unable to access camera. Please check camera permissions or use Manual Entry.');
        }
      }
    }, 200);
  };

  const stopCameraScanner = async () => {
    if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
      try {
        await html5QrCodeRef.current.stop();
        html5QrCodeRef.current.clear();
      } catch (e) {
        console.warn('Error stopping scanner:', e);
      }
    }
    setIsScanning(false);
  };

  const onQrScanSuccess = async (decodedText) => {
    // Stop camera immediately upon detection
    await stopCameraScanner();
    setIsProcessing(true);

    try {
      const payload = parseQrPayload(decodedText);
      if (!payload || !payload.tokenId) {
        setScanResult({
          success: false,
          message: 'QR code is invalid. Please scan a valid SmartQ Check-In QR pass.'
        });
        setIsProcessing(false);
        return;
      }

      const res = await checkInToken(payload.tokenId);
      setScanResult({
        success: res.success,
        message: res.message || (res.success ? 'Check-in successful' : 'Failed to check in token'),
        token: res.token || (activeToken?._id === payload.tokenId ? activeToken : null)
      });
    } catch (err) {
      setScanResult({
        success: false,
        message: err.message || 'An error occurred during check-in verification.'
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle Manual Check-In
  const handleManualCheckIn = async (e) => {
    e.preventDefault();
    if (!manualTokenInput.trim()) return;

    setManualError('');
    setIsProcessing(true);

    const cleanInput = manualTokenInput.trim().toUpperCase();
    const res = await checkInToken(cleanInput);

    setIsProcessing(false);

    if (res.success) {
      setScanResult({
        success: true,
        message: res.message || `Token ${cleanInput} checked in successfully.`,
        token: res.token
      });
    } else {
      setManualError(res.message || 'Invalid token number or check-in prohibited.');
    }
  };

  const isTokenActive = activeToken && ['BOOKED', 'CHECKED_IN', 'WAITING', 'CALLED', 'IN_SERVICE'].includes(activeToken.status);
  const activeQrPayload = activeToken ? (activeToken.qrCode || JSON.stringify({ type: 'SMARTQ_CHECKIN', tokenId: activeToken._id, tokenNumber: activeToken.tokenNumber })) : '';

  return (
    <div className="max-w-md mx-auto px-4 py-8 pb-20 text-center">
      <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-1">QR Station Check-In</h1>
      <p className="text-xs text-slate-500 mb-6">Scan QR pass or verify arrival at service counter station</p>

      {/* Mode Switcher Tabs */}
      <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl mb-6 text-xs font-semibold">
        <button
          onClick={() => {
            stopCameraScanner();
            setActiveTab('SCANNER');
          }}
          className={`py-2 px-1 rounded-lg transition flex items-center justify-center gap-1.5 ${
            activeTab === 'SCANNER' ? 'bg-white text-blue-600 shadow-sm font-bold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Camera className="w-3.5 h-3.5" />
          <span>Scan QR</span>
        </button>

        <button
          onClick={() => {
            stopCameraScanner();
            setActiveTab('MY_PASS');
          }}
          className={`py-2 px-1 rounded-lg transition flex items-center justify-center gap-1.5 ${
            activeTab === 'MY_PASS' ? 'bg-white text-blue-600 shadow-sm font-bold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>My QR Pass</span>
        </button>

        <button
          onClick={() => {
            stopCameraScanner();
            setActiveTab('MANUAL');
          }}
          className={`py-2 px-1 rounded-lg transition flex items-center justify-center gap-1.5 ${
            activeTab === 'MANUAL' ? 'bg-white text-blue-600 shadow-sm font-bold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Keyboard className="w-3.5 h-3.5" />
          <span>Manual Entry</span>
        </button>
      </div>

      {/* TAB 1: REAL CAMERA SCANNER */}
      {activeTab === 'SCANNER' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-card mb-6 animate-fade-in">
          {/* Result Card Overlay */}
          {scanResult ? (
            <div className="text-center py-2 animate-fade-in">
              {scanResult.success ? (
                <>
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3 shadow-sm">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900">Check-in Successful</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{scanResult.message}</p>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 my-5 text-left text-xs space-y-2.5">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Token Number:</span>
                      <span className="font-extrabold text-blue-600 text-sm">{scanResult.token?.tokenNumber || 'A-018'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Service:</span>
                      <span className="font-bold text-slate-900">{scanResult.token?.serviceName || activeToken?.serviceName || 'Bonafide Certificate'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Status:</span>
                      <span className="font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {scanResult.token?.status || 'CHECKED_IN'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Assigned Counter:</span>
                      <span className="font-bold text-slate-900">{scanResult.token?.counterNumber || 'Counter 2'}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setScanResult(null);
                        startCameraScanner();
                      }}
                      className="saas-button-secondary w-full py-2.5 text-xs font-bold"
                    >
                      Scan Another QR
                    </button>
                    <button
                      onClick={() => navigate('/queue')}
                      className="saas-button-primary w-full py-2.5 text-xs font-bold"
                    >
                      Track Live Queue
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-14 h-14 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
                    <XCircle className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Check-in Prohibited</h3>
                  <p className="text-xs text-rose-600 font-semibold mt-1 bg-rose-50 p-3 rounded-lg border border-rose-200">
                    {scanResult.message}
                  </p>

                  <div className="mt-5 flex gap-2">
                    <button
                      onClick={() => {
                        setScanResult(null);
                        startCameraScanner();
                      }}
                      className="saas-button-primary w-full py-2.5 text-xs font-bold"
                    >
                      Try Again
                    </button>
                    <button
                      onClick={() => setActiveTab('MANUAL')}
                      className="saas-button-secondary w-full py-2.5 text-xs font-bold"
                    >
                      Manual Entry
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : cameraError ? (
            /* Camera Permission Error State */
            <div className="text-center py-4">
              <AlertCircle className="w-10 h-10 text-amber-500 mx-auto mb-2" />
              <h3 className="text-sm font-bold text-slate-900">Camera Access Notice</h3>
              <p className="text-xs text-slate-600 mt-1 max-w-xs mx-auto leading-relaxed">{cameraError}</p>

              <div className="mt-5 flex flex-col gap-2">
                <button
                  onClick={startCameraScanner}
                  className="saas-button-primary w-full py-2.5 text-xs font-bold"
                >
                  Try Camera Again
                </button>
                <button
                  onClick={() => setActiveTab('MANUAL')}
                  className="saas-button-secondary w-full py-2.5 text-xs font-bold"
                >
                  Use Manual Check-In
                </button>
              </div>
            </div>
          ) : !isScanning ? (
            /* Idle Scanner State */
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4 border border-blue-100">
                <Camera className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Scan QR Code</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                Point your device camera at the SmartQ QR code to scan and verify arrival.
              </p>

              <div className="mt-6">
                <button
                  onClick={startCameraScanner}
                  className="saas-button-primary px-8 py-3 text-xs font-bold shadow-md inline-flex items-center gap-2"
                >
                  <Camera className="w-4 h-4" />
                  <span>Start Camera Scanner</span>
                </button>
              </div>
            </div>
          ) : (
            /* Live Camera Viewfinder */
            <div>
              <p className="text-xs font-semibold text-slate-600 mb-3">Position the QR code inside the frame</p>
              
              <div className="relative overflow-hidden rounded-xl border-2 border-blue-600 bg-slate-950 p-2 shadow-inner">
                <div id={scannerContainerId} className="w-full overflow-hidden rounded-lg"></div>
                {isProcessing && (
                  <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center text-white text-xs font-bold gap-2">
                    <RefreshCw className="w-5 h-5 animate-spin text-blue-400" />
                    <span>Verifying Token Check-In...</span>
                  </div>
                )}
              </div>

              <button
                onClick={stopCameraScanner}
                className="mt-4 saas-button-secondary w-full py-2 text-xs font-bold"
              >
                Stop Scanner
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MY QR PASS */}
      {activeTab === 'MY_PASS' && (
        <div className="animate-fade-in">
          {isTokenActive ? (
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-card mb-6">
              <div className="border-b border-slate-100 pb-4 mb-4">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Active Token Pass</span>
                <h2 className="text-4xl font-black text-blue-600 tracking-tight mt-0.5">{activeToken.tokenNumber}</h2>
                <p className="text-sm font-bold text-slate-900 mt-1">{activeToken.serviceName}</p>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  {activeToken.branchName} • Assigned: {activeToken.counterNumber || 'Counter 2'}
                </p>
              </div>

              {/* Scannable QR Container with Quiet Zone */}
              <div className="bg-white p-5 rounded-2xl border-4 border-blue-500/20 inline-block my-2 shadow-sm">
                <QRCodeSVG
                  value={activeQrPayload}
                  size={190}
                  includeMargin={true}
                  level="H"
                />
              </div>

              <p className="text-xs text-slate-500 mt-3 font-medium">
                Present this high-contrast QR code at the service counter scanner station.
              </p>

              {/* Instant Self Check In Test Action */}
              <div className="mt-6 pt-4 border-t border-slate-100">
                {activeToken.status === 'BOOKED' || activeToken.status === 'WAITING' ? (
                  <button
                    onClick={async () => {
                      setIsProcessing(true);
                      const res = await checkInToken(activeToken._id);
                      setIsProcessing(false);
                      setScanResult({
                        success: res.success,
                        message: res.message || 'Check-in successful',
                        token: res.token || activeToken
                      });
                      setActiveTab('SCANNER');
                    }}
                    className="saas-button-primary w-full py-3 text-xs font-bold shadow-md flex items-center justify-center gap-2"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>Instant Self Check-In</span>
                  </button>
                ) : (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Current Status: {activeToken.status}</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-card text-center">
              <Ticket className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <h3 className="text-base font-bold text-slate-900">No Active Token Pass</h3>
              <p className="text-xs text-slate-500 mt-1">Book a digital token first to generate your QR pass.</p>
              <div className="mt-5">
                <button
                  onClick={() => navigate('/book')}
                  className="saas-button-primary px-6 py-2.5 text-xs font-bold shadow-md inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Book Token Now</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MANUAL ENTRY FALLBACK */}
      {activeTab === 'MANUAL' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-card mb-6 text-left animate-fade-in">
          <h3 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-blue-600" /> Manual Token Check-In
          </h3>
          <p className="text-xs text-slate-500 mb-5">Enter your token number or reference ID if camera scanning is unavailable.</p>

          <form onSubmit={handleManualCheckIn} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Token Number or ID</label>
              <input
                type="text"
                value={manualTokenInput}
                onChange={(e) => setManualTokenInput(e.target.value)}
                placeholder="e.g. A-018 or token-1234"
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 outline-none uppercase font-extrabold text-slate-900 placeholder:normal-case placeholder:font-normal"
              />
            </div>

            {manualError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{manualError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isProcessing || !manualTokenInput.trim()}
              className="saas-button-primary w-full py-3 text-xs font-bold shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Verifying Token...</span>
                </>
              ) : (
                <>
                  <span>Verify & Check In Token</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
