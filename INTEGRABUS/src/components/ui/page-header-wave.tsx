'use client';

import { cn } from '@/lib/utils';

export function PageHeaderWave() {
  return (
    <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
      <div
        className={cn(
          'absolute top-0 left-0 w-[200%] h-full bg-repeat-x transform -scale-y-100',
          'animate-wave'
        )}
        style={{
          backgroundImage: "url('data:image/svg+xml;utf8,<svg width=\"800\" height=\"96\" viewBox=\"0 0 800 96\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M0,55 C250,96 350,25 500,55 C650,85 800,55 800,55 V96 H0 Z\" fill=\"%231A4A8D\" opacity=\"0.5\"></path></svg>')",
          animationDuration: '10s',
        }}
      />
      <div
        className={cn(
          'absolute top-0 left-0 w-[200%] h-full bg-repeat-x transform -scale-y-100',
          'animate-wave-delay'
        )}
        style={{
          backgroundImage: "url('data:image/svg+xml;utf8,<svg width=\"800\" height=\"96\" viewBox=\"0 0 800 96\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M0,60 C200,100 400,20 550,60 C700,100 800,60 800,60 V96 H0 Z\" fill=\"%2336a9e1\" opacity=\"0.6\"></path></svg>')",
          animationDuration: '12s',
          animationDelay: '-2s',
        }}
      />
       <div
        className={cn(
          'absolute top-0 left-0 w-[200%] h-full bg-repeat-x transform -scale-y-100',
          'animate-wave-fast'
        )}
        style={{
          backgroundImage: "url('data:image/svg+xml;utf8,<svg width=\"800\" height=\"96\" viewBox=\"0 0 800 96\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M0,65 C150,95 450,35 600,65 C750,95 800,65 800,65 V96 H0 Z\" fill=\"%23808285\" opacity=\"0.4\"></path></svg>')",
          animationDuration: '8s',
          animationDelay: '-4s',
        }}
      />
      <div
        className={cn(
          'absolute top-0 left-0 w-[200%] h-full bg-repeat-x transform -scale-y-100',
          'animate-wave'
        )}
        style={{
          animationDuration: '14s',
          animationDelay: '-1s',
          backgroundImage: "url('data:image/svg+xml;utf8,<svg width=\"800\" height=\"96\" viewBox=\"0 0 800 96\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M0,70 C300,110 400,30 650,70 C800,110 800,70 800,70 V96 H0 Z\" fill=\"%23F0F4F8\" opacity=\"0.3\"></path></svg>')",
        }}
      />
    </div>
  );
}
