"use client";

import { IconCurrencyDollar, IconPackage, IconUsers, IconShoppingCart } from "@tabler/icons-react";

import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardAction,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle
} from "@/components/ui/card";

export function SectionCards({ stats }) {
    // Default values if stats is undefined/loading
    const revenue = stats?.totalRevenue || 0;
    const items = stats?.totalItemsSold || 0;
    const customers = stats?.uniqueCustomers || 0;
    const purchases = stats?.totalPurchases || 0;

    return (
        <div className="grid grid-cols-1 gap-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs md:grid-cols-2 lg:grid-cols-4">
            <Card className="@container/card">
                <CardHeader className="p-4 space-y-0">
                    <div className="flex items-center justify-between">
                        <CardDescription>Receita Total</CardDescription>
                        <CardAction>
                            <IconCurrencyDollar className="h-4 w-4 text-muted-foreground" />
                        </CardAction>
                    </div>
                    <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(revenue)}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">Total de vendas realizado</p>
                </CardHeader>
            </Card>
            <Card className="@container/card">
                <CardHeader className="p-4 space-y-0">
                    <div className="flex items-center justify-between">
                        <CardDescription>Itens Vendidos</CardDescription>
                        <CardAction>
                            <IconPackage className="h-4 w-4 text-muted-foreground" />
                        </CardAction>
                    </div>
                    <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                        {items}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">Quantidade total de produtos</p>
                </CardHeader>
            </Card>
            <Card className="@container/card">
                <CardHeader className="p-4 space-y-0">
                    <div className="flex items-center justify-between">
                        <CardDescription>Clientes Únicos</CardDescription>
                        <CardAction>
                            <IconUsers className="h-4 w-4 text-muted-foreground" />
                        </CardAction>
                    </div>
                    <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                        {customers}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">Usuários que compraram</p>
                </CardHeader>
            </Card>
            <Card className="@container/card">
                <CardHeader className="p-4 space-y-0">
                    <div className="flex items-center justify-between">
                        <CardDescription>Total Vendas</CardDescription>
                        <CardAction>
                            <IconShoppingCart className="h-4 w-4 text-muted-foreground" />
                        </CardAction>
                    </div>
                    <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                        {purchases}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">Número de transações</p>
                </CardHeader>
            </Card>
        </div>
    );
}
