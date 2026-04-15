export { Select, SelectTrigger, SelectValue } from '@heroui/react';

// SelectContent and SelectItem aren't exported by HeroUI
// Using native select as fallback
export const SelectContent = ({ children }: { children: React.ReactNode }) => <>{children}</>;
export { SelectItem } from '@heroui/react';
