// ScrollArea not available in HeroUI - using div with overflow
export const ScrollArea = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={`overflow-auto ${className || ''}`}>{children}</div>
);
