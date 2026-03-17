'use client';

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import { ChevronDown } from 'lucide-react';
import { type ReactNode } from 'react';

interface SidebarCollapsibleProps {
  icon: React.ElementType;
  title: string;
  children: ReactNode;
  handleLinkClick: () => void;
}

export function SidebarCollapsible({
  icon: Icon,
  title,
  children,
}: SidebarCollapsibleProps) {
  return (
    <Collapsible asChild>
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton>
            <Icon />
            {title}
            <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]:rotate-180" />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenu className="py-1 ml-4 border-l border-sidebar-border">
            {children}
          </SidebarMenu>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
}
