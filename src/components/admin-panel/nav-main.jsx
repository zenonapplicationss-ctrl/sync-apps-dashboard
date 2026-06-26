"use client";

import * as React from "react";
import { IconChevronDown } from "@tabler/icons-react";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem
} from "@/components/ui/sidebar";

import { Skeleton } from "@/components/ui/skeleton";

export function NavMain({
    items,
    label = "Menu",
    isLoading = false,
    defaultOpen = true
}) {
    const [isOpen, setIsOpen] = React.useState(defaultOpen);

    if (isLoading) {
        return (
            <SidebarGroup>
                <SidebarGroupContent>
                    <div className="flex items-center justify-between px-3 py-2">
                        <Skeleton className="h-3 w-20" />
                        <Skeleton className="h-4 w-4" />
                    </div>
                    <SidebarMenu>
                        {[1, 2, 3].map((i) => (
                            <SidebarMenuItem key={i}>
                                <div className="flex items-center gap-3 px-3 py-2.5">
                                    <Skeleton className="size-5 rounded" />
                                    <Skeleton className="h-4 flex-1 rounded" />
                                </div>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroupContent>
            </SidebarGroup>
        );
    }

    return (
        <Collapsible open={isOpen} onOpenChange={setIsOpen} className="group/collapsible">
            <SidebarGroup>
                <SidebarGroupContent>
                    <CollapsibleTrigger className="flex w-full items-center justify-between px-3 py-2 hover:bg-sidebar-accent rounded-md transition-colors">
                        <span className="text-xs uppercase tracking-wider font-semibold text-muted-foreground/70">
                            {label}
                        </span>
                        <IconChevronDown
                            className={`h-4 w-4 text-muted-foreground/50 transition-transform duration-200 ${isOpen ? '' : '-rotate-90'}`}
                        />
                    </CollapsibleTrigger>
                    <CollapsibleContent className="transition-all data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
                        <SidebarMenu className="mt-1">
                            {items.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton
                                        tooltip={item.title}
                                        asChild={!item.disabled}
                                        disabled={item.disabled}
                                        className={`py-2.5 px-3 text-[15px] ${item.disabled ? "opacity-50 !cursor-not-allowed hover:bg-transparent" : ""}`}
                                    >
                                        {item.disabled ? (
                                            <>
                                                {item.icon && <item.icon className="h-5 w-5" />}
                                                <span>{item.title} (Em Breve)</span>
                                            </>
                                        ) : (
                                            <a href={item.url}>
                                                {item.icon && <item.icon className="h-5 w-5" />}
                                                <span>{item.title}</span>
                                            </a>
                                        )}
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </CollapsibleContent>
                </SidebarGroupContent>
            </SidebarGroup>
        </Collapsible>
    );
}
