"use client";

import * as React from "react";

import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem
} from "@/components/ui/sidebar";

import { Skeleton } from "@/components/ui/skeleton";

export function NavSecondary({
    items,
    isLoading = false,
    ...props
}) {
    if (isLoading) {
        return (
            <SidebarGroup {...props}>
                <SidebarGroupContent>
                    <SidebarMenu>
                        {[1, 2].map((i) => (
                            <SidebarMenuItem key={i}>
                                <div className="flex items-center gap-2 px-2 py-1.5">
                                    <Skeleton className="size-4 rounded" />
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
        <SidebarGroup {...props}>
            <SidebarGroupContent>
                <SidebarMenu>
                    {items.map((item) => (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton asChild>
                                <a href={item.url}>
                                    <item.icon />
                                    <span>{item.title}</span>
                                </a>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    );
}
