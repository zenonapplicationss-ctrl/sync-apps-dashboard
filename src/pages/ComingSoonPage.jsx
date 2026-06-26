import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { IconClock } from "@tabler/icons-react";

const ComingSoonPage = ({ title, description }) => {
    return (
        <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
                <p className="text-muted-foreground">{description || 'Esta funcionalidade está em desenvolvimento.'}</p>
            </div>

            <Card className="flex flex-col items-center justify-center py-16">
                <CardContent className="flex flex-col items-center gap-4 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                        <IconClock className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold">Em Breve</h2>
                        <p className="text-muted-foreground max-w-md mt-2">
                            Estamos trabalhando para trazer esta funcionalidade para você. Fique atento às atualizações!
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default ComingSoonPage;
