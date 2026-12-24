'use client';

import React, { Component, useEffect, useState } from 'react';

interface GuardProps {
  children: React.ReactNode;
  fallbackTitle?: string;
  className?: string;
}

interface GuardState {
  hasError: boolean;
}

class ThreeErrorBoundary extends Component<GuardProps, GuardState> {
  constructor(props: GuardProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): GuardState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.warn('STHAVYA 3D fallback activated:', error.message);
  }

  render() {
    if (this.state.hasError) {
      return (
        <BlueprintFallback
          title={this.props.fallbackTitle || 'Interactive 2D Bay Blueprint'}
          className={this.props.className}
        />
      );
    }
    return this.props.children;
  }
}

export function BlueprintFallback({
  title = '2D Driveway Blueprint',
  className = '',
}: {
  title?: string;
  className?: string;
}) {
  return (
    <div
      className={`relative flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden p-4 ${className}`}
    >
      <svg
        viewBox="0 0 360 200"
        className="w-full max-w-sm h-auto"
        role="img"
        aria-label={title}
      >
        <rect x="8" y="8" width="344" height="184" rx="14" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="6 4" />
        <rect x="28" y="28" width="90" height="120" rx="8" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.5" />
        <text x="73" y="92" fontSize="14" fontWeight="800" fill="#059669" textAnchor="middle">C1 • OPEN</text>
        <rect x="132" y="28" width="90" height="120" rx="8" fill="#EEF2FF" stroke="#1E32B8" strokeWidth="2" />
        <text x="177" y="92" fontSize="14" fontWeight="800" fill="#1E32B8" textAnchor="middle">C2 • BAY</text>
        <rect x="236" y="28" width="44" height="90" rx="6" fill="#ECFDF5" stroke="#10B981" strokeWidth="2" />
        <text x="258" y="77" fontSize="11" fontWeight="800" fill="#059669" textAnchor="middle">B1</text>
        <rect x="288" y="28" width="44" height="90" rx="6" fill="#ECFDF5" stroke="#10B981" strokeWidth="2" />
        <text x="310" y="77" fontSize="11" fontWeight="800" fill="#059669" textAnchor="middle">B2</text>
        <line x1="20" y1="168" x2="340" y2="168" stroke="#0B0F19" strokeWidth="3" />
        <rect x="115" y="160" width="130" height="16" rx="4" fill="#FFFFFF" stroke="#1E32B8" strokeWidth="2" />
        <text x="180" y="172" fontSize="9" fontWeight="800" fill="#1E32B8" textAnchor="middle">GATE ENTRANCE</text>
      </svg>
      <p className="mt-2 text-xs font-semibold text-slate-500">{title}</p>
    </div>
  );
}

export function ThreeSkeleton({ className = 'h-72' }: { className?: string }) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-indigo-50/40 animate-pulse ${className}`}
    >
      <div className="h-9 w-9 rounded-full border-2 border-slate-200 border-t-sthavya-blue animate-spin" />
      <p className="mt-2.5 text-xs font-semibold text-slate-500">
        Loading 3D scene…
      </p>
    </div>
  );
}

export function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function ThreeCanvasGuard({
  children,
  fallbackTitle,
  className = 'h-72',
}: GuardProps) {
  const [supported, setSupported] = useState<boolean | null>(null);

  useEffect(() => {
    setSupported(isWebGLAvailable());
  }, []);

  if (supported === null) {
    return <ThreeSkeleton className={className} />;
  }

  if (!supported) {
    return <BlueprintFallback title={fallbackTitle} className={className} />;
  }

  return (
    <ThreeErrorBoundary fallbackTitle={fallbackTitle} className={className}>
      {children}
    </ThreeErrorBoundary>
  );
}
