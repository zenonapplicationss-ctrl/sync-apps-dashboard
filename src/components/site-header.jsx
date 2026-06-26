import { IconCirclePlusFilled } from "@tabler/icons-react";

import { Button } from "@heroui/react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

export function SiteHeader() {
    return (
        <header className="bg-background/90 sticky top-0 z-10 flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
            <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
                <SidebarTrigger className="-ml-1 md:hidden" />
                <Separator orientation="vertical" className="mr-2 h-4 md:hidden" />
                <h1 className="text-base font-medium">Documentos</h1>
                <div className="ml-auto flex items-center gap-2">
                    <Button 
                        size="sm" 
                        variant="solid"
                        className="hidden h-7 sm:flex font-medium rounded-lg data-[hover=true]:-translate-y-0.5 data-[hover=true]:scale-[1.02] transition-all"
                    >
                        <IconCirclePlusFilled />
                        <span>Criação Rápida</span>
                    </Button>
                </div>
            </div>
        </header>
    );
}
