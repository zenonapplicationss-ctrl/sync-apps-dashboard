import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import api from "@/services/api";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    CardAction
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    IconUsers,
    IconRobot,
    IconShieldLock,
    IconHistory
} from "@tabler/icons-react";
import { Skeleton } from "@/components/ui/skeleton";


export default function DashboardHome() {
    const { botId } = useParams();
    const [loading, setLoading] = useState(true);
    const [serverInfo, setServerInfo] = useState(null);
    const [auditLogs, setAuditLogs] = useState([]);

    const isFakeBot = botId?.startsWith('fake-');

    useEffect(() => {
        const fetchDashboardData = async () => {
            if (isFakeBot) {
                setServerInfo({
                    name: "Servidor de Teste",
                    id: "123456789012345678",
                    icon: null,
                    member_count: 1234,
                    bot_count: 5,
                    roles_count: 15,
                    admin_roles_count: 3
                });
                setAuditLogs([
                    {
                        _id: "1",
                        username: "Admin",
                        userAvatar: null,
                        action: "Configurou proteções",
                        details: "Anti-raid ativado",
                        timestamp: new Date().toISOString()
                    },
                    {
                        _id: "2",
                        username: "Moderador",
                        userAvatar: null,
                        action: "Atualizou permissões",
                        details: "Cargo VIP",
                        timestamp: new Date(Date.now() - 3600000).toISOString()
                    }
                ]);
                setTimeout(() => setLoading(false), 500);
                return;
            }

            try {
                console.log("Fetching bot info for:", botId);
                const { data: appData } = await api.get(`https://syncapplications.com.br/api/apps/${botId}/info`);
                console.log("App Data Received:", appData);

                const serverId = appData.application?.bot?.server;
                console.log("Server ID found:", serverId);

                if (serverId) {
                    try {
                        console.log("Fetching guild info for:", serverId);
                        const { data: guildData } = await api.get(`https://syncapplications.com.br/api/apps/${botId}/discord/guild/${serverId}`);
                        console.log("Guild Data Received:", guildData);
                        setServerInfo(guildData);
                    } catch (err) {
                        console.error("Erro ao buscar info do servidor:", err);
                    }
                } else {
                    console.warn("Nenhum Server ID configurado para este bot.");
                }

                try {
                    const { data: logsData } = await api.get(`https://syncapplications.com.br/api/apps/${botId}/logs?limit=5`);
                    setAuditLogs(logsData);
                } catch (err) {
                    console.error("Erro ao buscar logs:", err);
                }

            } catch (error) {
                console.error("Erro ao carregar dashboard:", error);
            } finally {
                setTimeout(() => setLoading(false), 500);
            }
        };

        fetchDashboardData();
    }, [botId, isFakeBot]);

    if (loading) {
        return (
            <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
                <div className="flex items-center gap-4">
                    <Skeleton className="h-16 w-16 rounded-xl" />
                    <div className="space-y-2">
                        <Skeleton className="h-8 w-48 rounded" />
                        <Skeleton className="h-4 w-64 rounded" />
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    {[1, 2, 3].map(i => (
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

                <Card>
                    <CardHeader>
                        <Skeleton className="h-6 w-40 rounded" />
                        <Skeleton className="h-4 w-64 rounded mt-2" />
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {[1, 2, 3, 4, 5].map(i => (
                                <div key={i} className="flex items-center gap-4 py-3 border-b border-white/5">
                                    <Skeleton className="h-8 w-8 rounded-full" />
                                    <Skeleton className="h-4 flex-1 rounded" />
                                    <Skeleton className="h-4 w-20 rounded" />
                                    <Skeleton className="h-4 w-24 rounded" />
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
            {/* Page Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Servidor de Operações</h1>
                <p className="text-muted-foreground">
                    Servidor onde <span className="font-semibold text-white">{serverInfo?.name || "seu bot"}</span> está operando.
                </p>
            </div>

            {/* Server Info Card */}
            <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-primary/10 overflow-hidden">
                    {serverInfo?.icon ? (
                        <img src={serverInfo.icon} alt={serverInfo.name} className="h-full w-full object-cover" />
                    ) : (
                        <img src="https://cdn.discordapp.com/embed/avatars/0.png" alt="Discord ID" className="h-full w-full object-cover" />
                    )}
                </div>
                <div>
                    <h2 className="text-lg font-semibold tracking-tight">
                        {serverInfo?.name || "Servidor Principal"}
                    </h2>
                    <p className="text-muted-foreground text-sm">
                        {serverInfo?.id ? `ID: ${serverInfo.id}` : "Não Configurado"}
                    </p>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Membros Totais</CardTitle>
                        <IconUsers className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{serverInfo?.member_count?.toLocaleString() || "-"}</div>
                        <p className="text-xs text-muted-foreground">Membros no servidor</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Bots Ativos</CardTitle>
                        <IconRobot className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{serverInfo?.bot_count?.toLocaleString() || "-"}</div>
                        <p className="text-xs text-muted-foreground">Bots identificados</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Cargos</CardTitle>
                        <IconShieldLock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{serverInfo?.roles_count?.toLocaleString() || "-"}</div>
                        <p className="text-xs text-muted-foreground">{serverInfo?.admin_roles_count || 0} com permissão admin</p>
                    </CardContent>
                </Card>
            </div>

            <Card className="col-span-1 md:col-span-2 lg:col-span-3">
                <CardHeader>
                    <div className="flex items-center gap-2">
                        {/* <IconHistory className="h-5 w-5 text-muted-foreground" /> */}
                        <CardTitle>Registro de Auditoria</CardTitle>
                    </div>
                    <CardDescription>
                        Atividades recentes no servidor e no sistema.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Usuário</TableHead>
                                <TableHead>Ação</TableHead>
                                <TableHead>Alvo</TableHead>
                                <TableHead className="text-right">Tempo</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {auditLogs.length > 0 ? (
                                auditLogs.map((log, index) => (
                                    <TableRow key={log._id || index}>
                                        <TableCell className="font-medium">
                                            <div className="flex items-center gap-2">
                                                <Avatar className="h-6 w-6">
                                                    <AvatarImage src={log.userAvatar} alt={log.username} />
                                                    <AvatarFallback>{log.username ? log.username[0].toUpperCase() : "?"}</AvatarFallback>
                                                </Avatar>
                                                {log.username}
                                            </div>
                                        </TableCell>
                                        <TableCell>{log.action}</TableCell>
                                        <TableCell>
                                            {log.details || log.target ? (
                                                <Badge variant="outline" className="max-w-[200px] truncate">
                                                    {log.details || log.target}
                                                </Badge>
                                            ) : "-"}
                                        </TableCell>
                                        <TableCell className="text-right text-muted-foreground whitespace-nowrap">
                                            {new Date(log.timestamp).toLocaleString("pt-BR", {
                                                day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit"
                                            })}
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center text-muted-foreground h-24">
                                        Nenhuma atividade recente.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div >
    );
}
