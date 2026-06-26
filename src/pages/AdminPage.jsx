import React, { useState, useEffect } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import { Button } from "@heroui/react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    IconUsers,
    IconCurrencyDollar,
    IconRobot,
    IconRefresh,
    IconTrash,
    IconEdit,
    IconUpload,
    IconCheck,
    IconX,
    IconExclamationCircle,
    IconArrowRight,
    IconDeviceDesktop,
    IconTerminal2
} from "@tabler/icons-react";
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

export default function AdminPage() {
    const { user: currentUser, loading: authLoading } = useAuth();
    const [activeTab, setActiveTab] = useState("overview");
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [systemInfo, setSystemInfo] = useState(null);
    const [updateFile, setUpdateFile] = useState(null);
    const [selectedPlan, setSelectedPlan] = useState("");
    const [isUpdatingSource, setIsUpdatingSource] = useState(false);

    // Modais
    const [editUser, setEditUser] = useState(null);
    const [deleteUser, setDeleteUser] = useState(null);
    const [caughtHacker, setCaughtHacker] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [statsRes, usersRes, systemRes] = await Promise.all([
                api.get(`https://syncapplications.com.br/admin/payments/stats`),
                api.get(`https://syncapplications.com.br/admin/users?search=${search}`),
                api.get(`https://syncapplications.com.br/admin/system/info`)
            ]);
            setStats(statsRes.data.data);
            setUsers(usersRes.data.users);
            setSystemInfo(systemRes.data.data);
        } catch (error) {
            console.error("Erro ao carregar dados admin:", error);
            toast.error("Erro ao carregar dados do painel");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();

        // Security Trap: window.bypassSecurity bait
        window.bypassSecurity = () => {
            console.warn("NICE TRY HACKERMAN!");
            setCaughtHacker(true);
            return "ACCESS DENIED. USER LOGGED.";
        };

        // Bait hidden log
        window._debug_secrets = () => {
            api.get('/admin/trap/secrets');
            setCaughtHacker(true);
        };

        return () => {
            delete window.bypassSecurity;
            delete window._debug_secrets;
        };
    }, [search]);

    const handleToggleAdmin = async (userId, isAdmin) => {
        try {
            await api.put(`/admin/users/${userId}/admin`, { admin: !isAdmin });
            fetchData();
            toast.success("Permissões atualizadas");
        } catch (error) {
            toast.error("Erro ao atualizar permissões");
        }
    };

    const handleDeleteUser = async () => {
        if (!deleteUser) return;
        try {
            await api.delete(`/admin/users/${deleteUser._id}`);
            setDeleteUser(null);
            fetchData();
            toast.success("Usuário removido");
        } catch (error) {
            toast.error("Erro ao remover usuário");
        }
    };

    const handleUpdateUser = async () => {
        if (!editUser) return;
        try {
            await api.put(`/admin/users/${editUser._id}`, {
                username: editUser.username,
                globalName: editUser.globalName,
                email: editUser.email
            });
            setEditUser(null);
            fetchData();
            toast.success("Dados atualizados");
        } catch (error) {
            toast.error("Erro ao atualizar dados");
        }
    };

    const handleMassUpdate = async () => {
        if (!updateFile || !selectedPlan) {
            toast.warning("Selecione um plano e um arquivo ZIP");
            return;
        }

        const formData = new FormData();
        formData.append("file", updateFile);
        formData.append("planId", selectedPlan);

        try {
            await api.post("/admin/updates/start", formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            toast.success("Atualização em massa iniciada!");
            setUpdateFile(null);
        } catch (error) {
            toast.error("Erro ao iniciar atualização");
        }
    };

    const handleUpdateApiSource = async () => {
        setIsUpdatingSource(true);
        try {
            const res = await api.post("/admin/system/update");
            toast.success(res.data.message);
        } catch (error) {
            toast.error("Erro ao atualizar código fonte");
        } finally {
            setIsUpdatingSource(false);
        }
    };

    if (authLoading) {
        return <div className="p-8"><Skeleton className="h-96 w-full" /></div>;
    }

    if (caughtHacker || !currentUser?.admin) {
        return (
            <div className="fixed inset-0 z-[9999] bg-black">
                <img
                    src="https://i.ytimg.com/vi/KEkrWRHCDQU/mqdefault.jpg"
                    alt="UOU HACKERMEN"
                    className="w-full h-full object-cover sm:object-fill"
                />
            </div>
        );
    }

    if (loading && !stats) {
        return <div className="p-8"><Skeleton className="h-96 w-full" /></div>;
    }

    return (
        <div className="flex flex-1 flex-col gap-6 p-4 lg:p-8 relative">
            {/* Honeypot: Botão invisível mas "clicável" por scripts de automação ou curiosos inspectores */}
            <Button
                radius="lg"
                onPress={() => {
                    api.post('/admin/trap/payments/approve-emergency', { transactionId: 'FAKE-123', amount: 9999 });
                    setCaughtHacker(true);
                }}
                className="absolute top-0 right-0 h-10 w-10 opacity-0 pointer-events-auto cursor-default min-w-0 p-0 bg-transparent"
                title="Reset Database Root Access"
                aria-hidden="true"
            />

            <div className="flex flex-col gap-2">
                <h1 className="text-lg font-semibold tracking-tight">Painel Administrativo</h1>
                <p className="text-muted-foreground text-lg">Gerencie usuários, visualize ganhos e automatize atualizações de bots.</p>
            </div>

            <Tabs defaultValue="overview" className="space-y-6" onValueChange={setActiveTab}>
                <TabsList className="bg-zinc-900 border border-zinc-800 p-1">
                    <TabsTrigger value="overview" className="px-6">Resumo</TabsTrigger>
                    <TabsTrigger value="users" className="px-6">Usuários</TabsTrigger>
                    <TabsTrigger value="updates" className="px-6">Atualizações</TabsTrigger>
                    <TabsTrigger value="system" className="px-6">Sistema</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <Card className="bg-zinc-900/40 border-zinc-800">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium">Vendas Totais</CardTitle>
                                <IconCurrencyDollar className="h-4 w-4 text-zinc-400" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-white">R$ {stats?.summary?.totalRevenue || "0,00"}</div>
                                <p className="text-xs text-muted-foreground mt-1">Bruto acumulado</p>
                            </CardContent>
                        </Card>
                        <Card className="bg-zinc-900/40 border-zinc-800">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium">Pagamentos</CardTitle>
                                <IconCheck className="h-4 w-4 text-zinc-400" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-white">{stats?.summary?.totalPayments || 0}</div>
                                <p className="text-xs text-muted-foreground mt-1">Transações aprovadas</p>
                            </CardContent>
                        </Card>
                        <Card className="bg-zinc-900/40 border-zinc-800">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium">Bots Ativos</CardTitle>
                                <IconRobot className="h-4 w-4 text-zinc-400" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-white">{stats?.summary?.totalBots || 0}</div>
                                <p className="text-xs text-muted-foreground mt-1">Aplicações na nuvem</p>
                            </CardContent>
                        </Card>
                        <Card className="bg-zinc-900/40 border-zinc-800">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium">Ticket Médio</CardTitle>
                                <IconArrowRight className="h-4 w-4 text-zinc-400" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-white">R$ {stats?.summary?.averageTicket || "0,00"}</div>
                                <p className="text-xs text-muted-foreground mt-1">Por venda</p>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                        <Card className="bg-zinc-900/50 border-zinc-800">
                            <CardHeader>
                                <CardTitle>Receita por Plano</CardTitle>
                                <CardDescription>Distribuição financeira por tipo de bot.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {Object.entries(stats?.byPlan || {}).map(([plan, data]) => (
                                        <div key={plan} className="flex items-center justify-between">
                                            <span className="text-zinc-400">{plan}</span>
                                            <div className="flex items-center gap-4">
                                                <Badge variant="outline" className="bg-zinc-800/50 text-white border-zinc-700">{data.count} vendas</Badge>
                                                <span className="font-bold text-white">R$ {data.revenue.toFixed(2)}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-zinc-900/50 border-zinc-800">
                            <CardHeader>
                                <CardTitle>Métodos de Pagamento</CardTitle>
                                <CardDescription>Como os clientes estão pagando.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {Object.entries(stats?.byMethod || {}).map(([method, data]) => (
                                        <div key={method} className="flex items-center justify-between">
                                            <span className="text-zinc-400 uppercase">{method}</span>
                                            <div className="flex items-center gap-4">
                                                <Badge variant="outline" className="bg-zinc-800/50 text-white border-zinc-700">{data.count} vezes</Badge>
                                                <span className="font-bold text-white">R$ {data.revenue.toFixed(2)}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="users">
                    <Card className="bg-zinc-900/50 border-zinc-800">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Gerenciamento de Usuários</CardTitle>
                                <CardDescription>Consulte, edite ou remova membros da plataforma.</CardDescription>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="light"
                                    size="sm"
                                    className="text-zinc-600 data-[hover=true]:text-white"
                                    onPress={() => setCaughtHacker(true)}
                                >
                                    Exportar Base (CSV)
                                </Button>
                                <div className="w-72">
                                    <Input
                                        placeholder="Buscar por nome ou ID..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="bg-black/50 border-zinc-800"
                                    />
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow className="border-zinc-800 hover:bg-transparent">
                                        <TableHead>Usuário</TableHead>
                                        <TableHead>Discord ID</TableHead>
                                        <TableHead>Email</TableHead>
                                        <TableHead>Admin</TableHead>
                                        <TableHead className="text-right">Ações</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {users.map((u) => (
                                        <TableRow key={u._id} className="border-zinc-800/50 hover:bg-zinc-800/20 transition-colors">
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <Avatar className="h-8 w-8">
                                                        <AvatarImage src={u.avatar} />
                                                        <AvatarFallback className="bg-zinc-800 text-zinc-400">{u.username?.[0]}</AvatarFallback>
                                                    </Avatar>
                                                    <div className="flex flex-col">
                                                        <span className="font-medium text-white">{u.globalName || u.username}</span>
                                                        <span className="text-xs text-muted-foreground">@{u.username}</span>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-zinc-400 font-mono text-xs">{u.discordId}</TableCell>
                                            <TableCell className="text-zinc-300">{u.email}</TableCell>
                                            <TableCell>
                                                <Button
                                                    radius="lg"
                                                    variant="light"
                                                    size="sm"
                                                    isDisabled={u._id === currentUser?._id}
                                                    onPress={() => handleToggleAdmin(u._id, u.admin)}
                                                    className={u.admin ? "text-white font-bold" : "text-zinc-500"}
                                                >
                                                    {u.admin ? "Sim" : "Não"}
                                                </Button>
                                            </TableCell>
                                            <TableCell className="text-right space-x-2">
                                                <Button radius="lg" isIconOnly size="sm" variant="light" className="data-[hover=true]:bg-zinc-800 text-zinc-400 data-[hover=true]:text-white min-w-8 w-8 h-8" onPress={() => setEditUser(u)}>
                                                    <IconEdit className="h-4 w-4" />
                                                </Button>
                                                <Button radius="lg" isIconOnly size="sm" variant="light" className="text-zinc-500 data-[hover=true]:text-white data-[hover=true]:bg-zinc-800 min-w-8 w-8 h-8" onPress={() => setDeleteUser(u)}>
                                                    <IconTrash className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="updates">
                    <div className="grid gap-6 md:grid-cols-2">
                        <Card className="bg-zinc-900/50 border-zinc-800 h-fit">
                            <CardHeader>
                                <div className="flex items-center gap-2">
                                    <IconRefresh className="h-5 w-5 text-white" />
                                    <CardTitle>Atualização em Massa (Discloud)</CardTitle>
                                </div>
                                <CardDescription>Envia uma nova source para todos os bots de um plano específico.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-400">Plano Alvo:</label>
                                    <select
                                        className="w-full bg-black border border-zinc-800 rounded-lg p-2 text-white outline-none"
                                        value={selectedPlan}
                                        onChange={(e) => setSelectedPlan(e.target.value)}
                                    >
                                        <option value="">Selecione o plano...</option>
                                        <option value="basic">Sync Basic</option>
                                        <option value="pro">Sync Pro</option>
                                        <option value="cloud">Sync Cloud</option>
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-400">Arquivo Source (.zip):</label>
                                    <div className="relative h-32 w-full border-2 border-dashed border-zinc-800 rounded-xl hover:border-zinc-700 transition-colors flex flex-col items-center justify-center gap-2 cursor-pointer bg-black/30 overflow-hidden">
                                        <input
                                            type="file"
                                            accept=".zip"
                                            className="absolute inset-0 opacity-0 cursor-pointer"
                                            onChange={(e) => setUpdateFile(e.target.files[0])}
                                        />
                                        <IconUpload className="h-8 w-8 text-zinc-500" />
                                        <span className="text-xs text-zinc-400">
                                            {updateFile ? updateFile.name : "Clique ou arraste o arquivo ZIP aqui"}
                                        </span>
                                    </div>
                                </div>

                                <div className="bg-white/5 border border-white/10 p-4 rounded-lg flex gap-3">
                                    <IconExclamationCircle className="h-5 w-5 text-white shrink-0" />
                                    <p className="text-xs text-zinc-400 leading-relaxed">
                                        Isso fará o commit do código em todos os usuários do plano selecionado.
                                        A Discloud reiniciará os robôs automaticamente após o processamento.
                                    </p>
                                </div>

                                <Button radius="lg" className="w-full bg-white text-black data-[hover=true]:bg-zinc-200" onPress={handleMassUpdate}>
                                    Iniciar Atualização
                                </Button>
                            </CardContent>
                        </Card>

                        <Card className="bg-zinc-900/40 border-zinc-800 border-dashed">
                            <CardContent className="flex flex-col items-center justify-center py-24 text-center">
                                <IconHistory className="h-12 w-12 text-zinc-800 mb-4" />
                                <h3 className="text-white font-medium">Histórico de Updates</h3>
                                <p className="text-sm text-muted-foreground max-w-[250px] mt-2">
                                    Em breve você poderá visualizar os logs de progresso das atualizações anteriores.
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="system">
                    <div className="grid gap-6 md:grid-cols-2">
                        <Card className="bg-zinc-900/50 border-zinc-800">
                            <CardHeader>
                                <div className="flex items-center gap-2">
                                    <IconDeviceDesktop className="h-5 w-5 text-zinc-400" />
                                    <CardTitle>Status do Sistema</CardTitle>
                                </div>
                                <CardDescription>Monitoramento em tempo real da API.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-black/50 p-4 rounded-lg border border-zinc-800">
                                        <span className="text-[10px] uppercase text-zinc-500 tracking-wider">Node Version</span>
                                        <p className="text-lg font-mono text-white mt-1">{systemInfo?.nodeVersion}</p>
                                    </div>
                                    <div className="bg-black/50 p-4 rounded-lg border border-zinc-800">
                                        <span className="text-[10px] uppercase text-zinc-500 tracking-wider">Plataforma</span>
                                        <p className="text-lg text-white mt-1 capitalize">{systemInfo?.platform}</p>
                                    </div>
                                    <div className="bg-black/50 p-4 rounded-lg border border-zinc-800">
                                        <span className="text-[10px] uppercase text-zinc-500 tracking-wider">Uptime</span>
                                        <p className="text-lg text-white mt-1">{systemInfo?.uptime}s</p>
                                    </div>
                                    <div className="bg-black/50 p-4 rounded-lg border border-zinc-800">
                                        <span className="text-[10px] uppercase text-zinc-500 tracking-wider">RAM RSS</span>
                                        <p className="text-lg text-white mt-1">{systemInfo?.memory?.rss}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-zinc-900/50 border-zinc-800">
                            <CardHeader>
                                <div className="flex items-center gap-2">
                                    <IconTerminal2 className="h-5 w-5 text-white" />
                                    <CardTitle>Sincronização de Código</CardTitle>
                                </div>
                                <CardDescription>Puxa as últimas alterações do repositório Git para a API.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="bg-white/5 border border-white/10 p-4 rounded-lg flex gap-3">
                                    <IconCheck className="h-5 w-5 text-white shrink-0" />
                                    <p className="text-xs text-zinc-400 leading-relaxed">
                                        A API executará um `git pull` silencioso. Certifique-se de que os processos PM2/Docker
                                        estejam configurados para auto-restart caso necessário.
                                    </p>
                                </div>
                                <Button
                                    radius="lg"
                                    className="w-full bg-white text-black data-[hover=true]:bg-zinc-200 h-11"
                                    onPress={handleUpdateApiSource}
                                    isLoading={isUpdatingSource}
                                >
                                    {isUpdatingSource ? "Puxando alterações..." : "Atualizar Source Code (Git Pull)"}
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>

            {/* Modais */}
            <Dialog open={!!editUser} onOpenChange={() => setEditUser(null)}>
                <DialogContent className="bg-zinc-950 border-zinc-800 text-white">
                    <DialogHeader>
                        <DialogTitle>Editar Usuário</DialogTitle>
                        <DialogDescription>Altere as informações básicas do perfil.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Nome Global</label>
                            <Input
                                value={editUser?.globalName || ""}
                                onChange={(e) => setEditUser({ ...editUser, globalName: e.target.value })}
                                className="bg-zinc-900 border-zinc-800"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Username</label>
                            <Input
                                value={editUser?.username || ""}
                                onChange={(e) => setEditUser({ ...editUser, username: e.target.value })}
                                className="bg-zinc-900 border-zinc-800"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">E-mail</label>
                            <Input
                                value={editUser?.email || ""}
                                onChange={(e) => setEditUser({ ...editUser, email: e.target.value })}
                                className="bg-zinc-900 border-zinc-800"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button radius="lg" variant="light" onPress={() => setEditUser(null)}>Cancelar</Button>
                        <Button radius="lg" onPress={handleUpdateUser}>Salvar Alterações</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={!!deleteUser} onOpenChange={() => setDeleteUser(null)}>
                <DialogContent className="bg-zinc-950 border-zinc-800 text-white">
                    <DialogHeader>
                        <DialogTitle className="text-red-500">Excluir Usuário?</DialogTitle>
                        <DialogDescription>
                            Esta ação é irreversível. O usuário <b>@{deleteUser?.username}</b> será removido permanentemente.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button radius="lg" variant="light" onPress={() => setDeleteUser(null)}>Cancelar</Button>
                        <Button radius="lg" color="danger" onPress={handleDeleteUser}>Excluir Agora</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

// IconHistory placeholder if not properly imported
function IconHistory(props) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
            <path d="M12 7v5l4 2" />
        </svg>
    );
}
