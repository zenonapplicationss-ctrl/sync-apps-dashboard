import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '@/services/api';
import { SectionCards } from "@/components/admin-panel/section-cards";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle
} from "@/components/ui/card";
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent
} from "@/components/ui/chart";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useIsMobile } from "@/hooks/use-mobile";
import { Skeleton } from "@/components/ui/skeleton";

export default function RendimentosPage() {
    const { botId } = useParams();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [timeRange, setTimeRange] = useState("90d");
    const isMobile = useIsMobile();

    useEffect(() => {
        if (isMobile) {
            setTimeRange("7d");
        }
    }, [isMobile]);

    useEffect(() => {
        if (!botId) return;

        async function fetchStats() {
            setLoading(true);
            try {
                const rangeValue = timeRange.replace('d', '');
                const response = await api.get(`https://syncapplications.com.br/bot/${botId}/rendimentos?range=${rangeValue}`);
                setStats(response.data);
            } catch (error) {
                console.error("Erro ao buscar rendimentos:", error);
            } finally {
                setTimeout(() => setLoading(false), 500);
            }
        }
        fetchStats();
    }, [botId, timeRange]);

    const chartConfig = {
        revenue: {
            label: "Receita",
            color: "hsl(var(--chart-1))",
        },
    }

    const hasRevenue = stats?.totalRevenue > 0;

    const chartData = React.useMemo(() => {
        if (!stats?.dailyRevenue) return [];
        return stats.dailyRevenue;
    }, [stats]);

    if (loading) {
        return (
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {[1, 2, 3, 4].map(i => (
                        <Card key={i}>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <Skeleton className="h-4 w-24 rounded" />
                                <Skeleton className="h-4 w-4 rounded-full" />
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-8 w-20 rounded-lg mb-2" />
                                <Skeleton className="h-3 w-32 rounded" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
                <Card className="flex-1 min-h-[400px]">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div className="space-y-2">
                            <Skeleton className="h-6 w-32 rounded" />
                            <Skeleton className="h-4 w-48 rounded" />
                        </div>
                        <Skeleton className="h-10 w-48 rounded-lg" />
                    </CardHeader>
                    <CardContent className="h-[300px] flex items-end gap-2 pb-6">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(i => (
                            <Skeleton key={i} className="flex-1 rounded-t-lg" style={{ height: `${Math.random() * 60 + 20}%` }} />
                        ))}
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <Skeleton className="h-6 w-40 rounded" />
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {[1, 2, 3, 4, 5].map(i => (
                                <div key={i} className="flex items-center justify-between py-2 border-b border-white/5">
                                    <Skeleton className="h-4 w-1/4 rounded" />
                                    <Skeleton className="h-4 w-1/4 rounded" />
                                    <Skeleton className="h-4 w-1/4 rounded" />
                                    <Skeleton className="h-4 w-20 rounded" />
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Rendimentos</h1>
                    <p className="text-muted-foreground">Acompanhe o desempenho financeiro do seu bot.</p>
                </div>
            </div>

            <SectionCards stats={stats} />

            <div className="grid gap-4 lg:grid-cols-2">
                <Card className="col-span-2 @container/card">
                    <CardHeader>
                        <CardTitle>Receita Total</CardTitle>
                        <CardDescription>
                            <span className="hidden @[540px]/card:block">Faturamento do período selecionado</span>
                            <span className="@[540px]/card:hidden">Faturamento</span>
                        </CardDescription>
                        <CardAction>
                            <ToggleGroup
                                type="single"
                                value={timeRange}
                                onValueChange={(val) => val && setTimeRange(val)}
                                variant="outline"
                                className="hidden *:data-[slot=toggle-group-item]:!px-4 @[767px]/card:flex"
                            >
                                <ToggleGroupItem value="90d">3 Meses</ToggleGroupItem>
                                <ToggleGroupItem value="30d">30 Dias</ToggleGroupItem>
                                <ToggleGroupItem value="7d">7 Dias</ToggleGroupItem>
                            </ToggleGroup>
                            <Select value={timeRange} onValueChange={setTimeRange}>
                                <SelectTrigger
                                    className="flex w-32 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate @[767px]/card:hidden"
                                    size="sm"
                                    aria-label="Select a value"
                                >
                                    <SelectValue placeholder="Período" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl">
                                    <SelectItem value="90d" className="rounded-lg">
                                        3 Meses
                                    </SelectItem>
                                    <SelectItem value="30d" className="rounded-lg">
                                        30 Dias
                                    </SelectItem>
                                    <SelectItem value="7d" className="rounded-lg">
                                        7 Dias
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </CardAction>
                    </CardHeader>
                    <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
                        <ChartContainer config={chartConfig} className="aspect-auto h-[250px] w-full">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="fillRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="var(--color-revenue)" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="var(--color-revenue)" stopOpacity={0.1} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid vertical={false} />
                                <XAxis
                                    dataKey="name"
                                    tickLine={false}
                                    axisLine={false}
                                    tickMargin={8}
                                    minTickGap={32}
                                />
                                <ChartTooltip
                                    content={
                                        hasRevenue ? (
                                            <ChartTooltipContent
                                                indicator="dot"
                                                formatter={(value) => `R$ ${value.toFixed(2)}`}
                                            />
                                        ) : (
                                            <div className="rounded-lg border bg-background p-2 shadow-sm">
                                                <div className="grid grid-cols-2 gap-2">
                                                    <div className="flex flex-col">
                                                        <span className="text-[0.70rem] uppercase text-muted-foreground">
                                                            Receita
                                                        </span>
                                                        <span className="font-bold text-muted-foreground">
                                                            Sem dados
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    }
                                />
                                <Area
                                    dataKey="total"
                                    type="natural"
                                    fill="url(#fillRevenue)"
                                    stroke="var(--color-revenue)"
                                    stackId="a"
                                />
                            </AreaChart>
                        </ChartContainer>
                    </CardContent>
                </Card>
            </div>

            <div>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-medium">Últimas Vendas</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Data</TableHead>
                                    <TableHead>Produto</TableHead>
                                    <TableHead>Cliente</TableHead>
                                    <TableHead className="text-right">Valor</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {stats?.recentPurchases?.map((purchase) => (
                                    <TableRow key={purchase.purchase_id}>
                                        <TableCell>{new Date(purchase.timestamp * 1000).toLocaleString('pt-BR')}</TableCell>
                                        <TableCell>{purchase.productName}</TableCell>
                                        <TableCell>{purchase.usrId}</TableCell>
                                        <TableCell className="text-right">
                                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(purchase.finalPrice)}
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {!stats?.recentPurchases?.length && (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-24 text-center">
                                            Nenhuma venda recente.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

