import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToken } from '../context/TokenContext';
import { useAuth } from '../context/AuthContext';
import { Building2, Layers, Clock, Users, CheckCircle2, QrCode, ArrowRight, ArrowLeft, AlertCircle, ShieldAlert, Loader2, User, Phone } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function BookToken() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { activeToken, branches, services, bookToken, isLoading, cancelToken } = useToken();

  const [currentStep, setCurrentStep] = useState(1); // 1: Branch, 2: Service, 3: Review, 4: Confirmation
  const [selectedBranchId, setSelectedBranchId] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [priority, setPriority] = useState('NORMAL');
  const [userName, setUserName] = useState(user?.name || 'Ankita Gupta');
  const [userPhone, setUserPhone] = useState(user?.phone || '+91 98765 43210');
  const [confirmedToken, setConfirmedToken] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Default branch selection
  useEffect(() => {
    if (branches.length > 0 && !selectedBranchId) {
      setSelectedBranchId(branches[0]._id);
    }
  }, [branches, selectedBranchId]);

  // Filter services by selected branch
  const availableServices = services.filter(s => s.branchId === selectedBranchId || !selectedBranchId);

  // Handle branch select
  const handleBranchSelect = (branchId) => {
    setSelectedBranchId(branchId);
    setSelectedServiceId('');
  };

  // Selected object getters
  const selectedBranchObj = branches.find(b => b._id === selectedBranchId) || branches[0];
  const selectedServiceObj = availableServices.find(s => s._id === selectedServiceId);

  // Submit Booking
  const handleConfirmBooking = async () => {
    if (!selectedBranchId || !selectedServiceId) return;
    setIsSubmitting(true);

    const result = await bookToken({
      branchId: selectedBranchId,
      serviceId: selectedServiceId,
      priority,
      userName,
      userPhone
    });

    setIsSubmitting(false);

    if (result.success && result.token) {
      setConfirmedToken(result.token);
      setCurrentStep(4);
    }
  };

  // If user already has an active token, show warning state with actions
  const hasActiveToken = activeToken && ['BOOKED', 'CHECKED_IN', 'WAITING', 'CALLED', 'IN_SERVICE'].includes(activeToken.status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20">
      {/* Heading */}
      <div className="mb-8 text-center sm:text-left">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Book a Digital Token</h1>
        <p className="text-sm text-slate-500 mt-1">Select your service location, required counter service, and review token details.</p>
      </div>

      {/* Duplicate Active Token Warning */}
      {hasActiveToken && currentStep !== 4 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 shadow-card mb-8">
          <div className="flex items-start gap-3.5">
            <ShieldAlert className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-bold text-amber-900 text-sm">Active Token Exists</h3>
              <p className="text-xs text-amber-800 mt-1 font-medium">
                You already have an active token <span className="font-extrabold text-amber-950">{activeToken.tokenNumber}</span> for <span className="font-bold">{activeToken.serviceName}</span>. Please track your current token before booking another one.
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-4">
                <button
                  onClick={() => navigate('/customer')}
                  className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm transition"
                >
                  View Active Token
                </button>
                <button
                  onClick={() => navigate('/queue')}
                  className="px-4 py-2 rounded-lg bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 text-xs font-bold transition"
                >
                  Track Live Queue
                </button>
                <button
                  onClick={() => {
                    if (window.confirm(`Are you sure you want to cancel active token ${activeToken.tokenNumber}?`)) {
                      cancelToken(activeToken._id);
                    }
                  }}
                  className="px-3 py-2 text-xs font-semibold text-rose-600 hover:text-rose-800 transition"
                >
                  Cancel Active Token
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step Indicator */}
      <div className="grid grid-cols-4 gap-2 mb-8 bg-white p-3 rounded-xl border border-slate-200 shadow-card text-center text-xs font-semibold">
        <div
          onClick={() => currentStep > 1 && setCurrentStep(1)}
          className={`py-2 rounded-lg cursor-pointer transition ${
            currentStep === 1 ? 'bg-blue-600 text-white shadow-sm' : currentStep > 1 ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-400'
          }`}
        >
          01 Branch
        </div>
        <div
          onClick={() => currentStep > 2 && setCurrentStep(2)}
          className={`py-2 rounded-lg cursor-pointer transition ${
            currentStep === 2 ? 'bg-blue-600 text-white shadow-sm' : currentStep > 2 ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-400'
          }`}
        >
          02 Service
        </div>
        <div
          onClick={() => currentStep > 3 && setCurrentStep(3)}
          className={`py-2 rounded-lg cursor-pointer transition ${
            currentStep === 3 ? 'bg-blue-600 text-white shadow-sm' : currentStep > 3 ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-400'
          }`}
        >
          03 Review
        </div>
        <div
          className={`py-2 rounded-lg transition ${
            currentStep === 4 ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400'
          }`}
        >
          04 Confirmation
        </div>
      </div>

      {/* STEP 1: BRANCH SELECTION */}
      {currentStep === 1 && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-card">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-600" /> Select Branch Location
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {branches.map((branch) => {
                const isSelected = selectedBranchId === branch._id;
                return (
                  <div
                    key={branch._id}
                    onClick={() => handleBranchSelect(branch._id)}
                    className={`p-5 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/20 shadow-sm'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <h4 className="font-bold text-slate-900 text-base">{branch.name}</h4>
                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0">✓</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1 font-medium">{branch.address}</p>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-medium">Hours: {branch.workingHours}</span>
                      <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-800">
                        {branch.status || 'Open'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              disabled={!selectedBranchId || hasActiveToken}
              onClick={() => setCurrentStep(2)}
              className="saas-button-primary px-8 py-3 text-sm shadow-md flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Continue to Services</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: SERVICE SELECTION */}
      {currentStep === 2 && (
        <div className="space-y-6">
          {/* Branch Header Box */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-card flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Selected Branch</span>
              <h3 className="font-bold text-slate-900 text-base mt-0.5">{selectedBranchObj?.name}</h3>
              <p className="text-xs text-slate-500">{selectedBranchObj?.address}</p>
            </div>
            <button
              onClick={() => setCurrentStep(1)}
              className="text-xs text-blue-600 hover:text-blue-800 font-semibold underline"
            >
              Change Branch
            </button>
          </div>

          {/* Services Cards Grid */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-card">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-600" /> Select Counter Service
            </h3>

            {availableServices.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {availableServices.map((service) => {
                  const isSelected = selectedServiceId === service._id;
                  return (
                    <div
                      key={service._id}
                      onClick={() => setSelectedServiceId(service._id)}
                      className={`p-5 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/20 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <h4 className="font-bold text-slate-900 text-sm">{service.name}</h4>
                        {isSelected && (
                          <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0">✓</span>
                        )}
                      </div>

                      <p className="text-xs text-slate-500 mt-1">{service.description}</p>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                        <span className="flex items-center gap-1 font-medium text-slate-700">
                          <Clock className="w-3.5 h-3.5 text-blue-600" /> Avg time: {service.averageServiceTime || service.avgTime || 5} min
                        </span>
                        <span className="flex items-center gap-1 font-medium text-slate-700">
                          <Users className="w-3.5 h-3.5 text-blue-600" /> Waiting: {service.waiting ?? 12} people
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-500 text-center py-8">No services available for this branch.</p>
            )}
          </div>

          <div className="flex justify-between items-center">
            <button
              onClick={() => setCurrentStep(1)}
              className="saas-button-secondary px-6 py-2.5 text-sm flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              disabled={!selectedServiceId || hasActiveToken}
              onClick={() => setCurrentStep(3)}
              className="saas-button-primary px-8 py-3 text-sm shadow-md flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Review Booking</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: REVIEW & CONFIRM BOOKING */}
      {currentStep === 3 && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-card">
            <h3 className="text-base font-bold text-slate-900 mb-6 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-blue-600" /> Review Token Booking Details
            </h3>

            {/* User Info Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 pb-6 border-b border-slate-100">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-slate-400" /> Customer Name
                </label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400" /> Phone Number (For Call Notifications)
                </label>
                <input
                  type="text"
                  value={userPhone}
                  onChange={(e) => setUserPhone(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 outline-none"
                />
              </div>
            </div>

            {/* Summary Breakdown Grid */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex justify-between items-center text-xs pb-3 border-b border-slate-200">
                <span className="text-slate-500 font-medium">Branch Location:</span>
                <span className="font-bold text-slate-900 text-sm">{selectedBranchObj?.name}</span>
              </div>

              <div className="flex justify-between items-center text-xs pb-3 border-b border-slate-200">
                <span className="text-slate-500 font-medium">Requested Service:</span>
                <span className="font-bold text-blue-600 text-sm">{selectedServiceObj?.name}</span>
              </div>

              <div className="flex justify-between items-center text-xs pb-3 border-b border-slate-200">
                <span className="text-slate-500 font-medium">People Currently Waiting:</span>
                <span className="font-bold text-slate-900">{selectedServiceObj?.waiting ?? 12} people</span>
              </div>

              <div className="flex justify-between items-center text-xs pb-3 border-b border-slate-200">
                <span className="text-slate-500 font-medium">Average Service Time:</span>
                <span className="font-bold text-slate-900">{selectedServiceObj?.averageServiceTime || 5} minutes</span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 font-medium">Estimated Initial Wait Time:</span>
                <span className="font-extrabold text-blue-600 text-base">
                  {((selectedServiceObj?.waiting ?? 12) * (selectedServiceObj?.averageServiceTime || 5))} minutes
                </span>
              </div>
            </div>

            {/* Priority Selection Optional */}
            <div className="mt-6 pt-4 border-t border-slate-100">
              <label className="block text-xs font-semibold text-slate-600 mb-2">Priority Queue Category</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="priority"
                    value="NORMAL"
                    checked={priority === 'NORMAL'}
                    onChange={() => setPriority('NORMAL')}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span>Normal Queue</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="priority"
                    value="PRIORITY"
                    checked={priority === 'PRIORITY'}
                    onChange={() => setPriority('PRIORITY')}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span>Senior Citizen / Accessibility Priority</span>
                </label>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <button
              onClick={() => setCurrentStep(2)}
              className="saas-button-secondary px-6 py-2.5 text-sm flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              disabled={isSubmitting || hasActiveToken}
              onClick={handleConfirmBooking}
              className="saas-button-primary px-8 py-3 text-sm shadow-md flex items-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating Token...</span>
                </>
              ) : (
                <>
                  <span>Confirm & Issue Token</span>
                  <CheckCircle2 className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: TOKEN CONFIRMATION */}
      {currentStep === 4 && confirmedToken && (
        <div className="max-w-md mx-auto text-center py-6 animate-fade-in">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3 shadow-sm">
            <CheckCircle2 className="w-7 h-7" />
          </div>

          <h2 className="text-xl font-bold text-slate-900">Your token is confirmed</h2>
          <p className="text-xs text-slate-500 mt-0.5">Keep your token pass ready for counter call</p>

          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-card my-6 text-left">
            <div className="text-center pb-4 border-b border-slate-100">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Dynamic Token Number</span>
              <h1 className="text-5xl font-black text-blue-600 tracking-tight mt-1">{confirmedToken.tokenNumber}</h1>
            </div>

            <div className="space-y-3 py-4 text-xs border-b border-slate-100 font-medium">
              <div className="flex justify-between">
                <span className="text-slate-500">Service:</span>
                <span className="font-bold text-slate-900">{confirmedToken.serviceName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Branch:</span>
                <span className="font-bold text-slate-900">{confirmedToken.branchName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">People before you:</span>
                <span className="font-bold text-slate-900">{confirmedToken.peopleAhead ?? 12}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Estimated waiting time:</span>
                <span className="font-bold text-blue-600">{confirmedToken.estimatedWaitTime ?? 36} minutes</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Counter:</span>
                <span className="font-bold text-slate-900">{confirmedToken.counterNumber || 'Counter 2'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Booking Time:</span>
                <span className="text-slate-700">
                  {new Date(confirmedToken.bookingTime || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>

            {/* QR Code Pass Card */}
            <div className="pt-4 text-center">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">QR Check-In Pass</span>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 inline-block">
                <QRCodeSVG value={confirmedToken.qrCode || `SMARTQ-${confirmedToken.tokenNumber}`} size={140} />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2.5">
            <button
              onClick={() => navigate('/queue')}
              className="saas-button-primary py-3 w-full text-sm shadow-md"
            >
              Track Live Queue
            </button>
            <button
              onClick={() => navigate('/checkin')}
              className="saas-button-secondary py-3 w-full text-sm"
            >
              View QR
            </button>
            <button
              onClick={() => navigate('/customer')}
              className="text-xs text-slate-500 hover:text-slate-900 py-2 font-medium"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
