import React, { useState, useEffect } from 'react';
import { useUnsavedChanges } from '../contexts/UnsavedChangesContext';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@heroui/react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
    IconKey,
    IconHash,
    IconEye,
    IconEyeOff,
    IconEdit,
    IconAlertTriangle
} from "@tabler/icons-react";
import { useParams } from 'react-router-dom';
import api from '@/services/api';
import { toast } from 'sonner';

const SettingsPage = () => {
    const { botId } = useParams();
    const { setIsDirty, setSaveFunc, setResetFunc } = useUnsavedChanges();

    // Estado local dos campos
    const [botToken, setBotToken] = useState('');
    const [serverId, setServerId] = useState('');
    const [transferId, setTransferId] = useState('');

    // Estado inicial para comparação (isDirty)
    const [initialBotToken, setInitialBotToken] = useState('');
    const [initialServerId, setInitialServerId] = useState('');

    const [loading, setLoading] = useState(true);
    const [showToken, setShowToken] = useState(false);
    const [editModal, setEditModal] = useState({ show: false, field: null, value: '' });

    // Busca configurações reais do backend
    useEffect(() => {
        if (!botId) return;

        const fetchConfig = async () => {
            try {
                setLoading(true);
                const [res] = await Promise.all([
                    api.get(`https://syncapplications.com.br/bot/${botId}/config`),
                    new Promise(resolve => setTimeout(resolve, 500))
                ]);
                const data = res.data;
                const token = data.bot?.token || '';
                const server = data.bot?.server || '';

                setBotToken(token);
                setServerId(server);
                setInitialBotToken(token);
                setInitialServerId(server);
            } catch (err) {
                console.error("Erro ao carregar configurações:", err);
                toast.error("Erro ao carregar configurações do bot");
            } finally {
                setLoading(false);
            }
        };

        fetchConfig();
    }, [botId]);

    // Monitora mudanças para UnsavedChanges
    useEffect(() => {
        const hasChanges = botToken !== initialBotToken || serverId !== initialServerId;
        setIsDirty(hasChanges);

        if (hasChanges) {
            setSaveFunc(() => handleSave);
            setResetFunc(() => () => {
                setBotToken(initialBotToken);
                setServerId(initialServerId);
                setIsDirty(false);
            });
        }
    }, [botToken, serverId, initialBotToken, initialServerId, setIsDirty, setSaveFunc, setResetFunc]);

    const handleSave = async () => {
        try {
            const payload = {
                bot: {
                    token: botToken,
                    server: serverId
                }
            };

            await api.post(`https://syncapplications.com.br/bot/${botId}/config`, payload);

            setInitialBotToken(botToken);
            setInitialServerId(serverId);
            setIsDirty(false);
            toast.success("Configurações salvas e deploy iniciado!");
        } catch (error) {
            console.error("Erro ao salvar:", error);
            toast.error("Erro ao salvar configurações");
            throw error;
        }
    };

    const openEditModal = (field, currentValue) => {
        setEditModal({ show: true, field, value: currentValue });
    };

    const saveEdit = () => {
        if (editModal.field === 'token') setBotToken(editModal.value);
        if (editModal.field === 'server') setServerId(editModal.value);
        setEditModal({ show: false, field: null, value: '' });
    };

    if (loading) {
        return (
            <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <Skeleton className="h-6 w-32 rounded" />
                        <Skeleton className="h-4 w-64 rounded mt-2" />
                    </div>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {[1, 2].map(i => (
                        <Card key={i}>
                            <CardHeader className="border-b py-5">
                                <Skeleton className="h-5 w-40 rounded" />
                                <Skeleton className="h-4 w-60 rounded mt-1" />
                            </CardHeader>
                            <CardContent className="pt-6 space-y-4">
                                <div className="space-y-2">
                                    <Skeleton className="h-4 w-20 rounded" />
                                    <Skeleton className="h-10 w-full rounded" />
                                </div>
                                <div className="space-y-2">
                                    <Skeleton className="h-4 w-24 rounded" />
                                    <Skeleton className="h-10 w-full rounded" />
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Configurações</h1>
                    <p className="text-muted-foreground">Gerencie as configurações gerais do seu bot.</p>
                </div>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs">
                {/* Bot Configuration Card */}
                <Card className="@container/card flex flex-col">
                    <CardHeader className="flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row">
                        <div className="grid flex-1 gap-1 text-center sm:text-left">
                            <CardTitle className="text-white font-bold">Configuração do Bot</CardTitle>
                            <CardDescription className="text-muted-foreground/70">Token de acesso e configurações do bot</CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6 space-y-4 flex-1">
                        <div className="space-y-2">
                            <Label>Bot Token</Label>
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <IconKey className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        type={showToken ? "text" : "password"}
                                        value={botToken}
                                        readOnly
                                        className="pl-9 pr-10 font-mono text-sm"
                                        placeholder="Token não configurado"
                                    />
                                    <button
                                        className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
                                        onClick={() => setShowToken(!showToken)}
                                    >
                                        {showToken ? <IconEyeOff className="h-4 w-4" /> : <IconEye className="h-4 w-4" />}
                                    </button>
                                </div>
                                <Button size="sm" isIconOnly variant="bordered" onPress={() => openEditModal('token', botToken)}>
                                    <IconEdit className="h-4 w-4" />
                                </Button>
                            </div>
                            <p className="text-xs text-muted-foreground">Cole aqui o token do seu bot obtido no Discord Developer Portal.</p>
                        </div>
                    </CardContent>
                </Card>

                {/* Transfer Ownership Card */}
                <Card className="@container/card flex flex-col">
                    <CardHeader className="flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row">
                        <div className="grid flex-1 gap-1 text-center sm:text-left">
                            <CardTitle className="text-white font-bold">Transferir Posse</CardTitle>
                            <CardDescription className="text-muted-foreground/70">Ações críticas e irreversíveis</CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6 space-y-6 flex-1">
                        {/* <div className="flex gap-3 rounded-lg border border-white bg-white/5 p-4 text-white">
                                    <IconAlertTriangle className="h-5 w-5 shrink-0" />
                                    <p className="text-sm leading-relaxed">
                                        Atenção: Transferir a posse do bot é uma ação irreversível.
                                    </p>
                                </div> */}

                        <div className="space-y-2">
                            <Label>ID do Novo Dono</Label>
                            <Input
                                placeholder="ID do usuário"
                                value={transferId}
                                onChange={(e) => setTransferId(e.target.value)}
                                disabled
                            />
                            <p className="text-xs text-muted-foreground">Cole aqui o ID do usuário que deseja transferir a posse do bot.</p>
                        </div>

                    </CardContent>
                    {/* <CardFooter className="px-4 pb-6 mt-auto">
                        
                        <Button className="w-full bg-white text-black hover:bg-white/90 font-semibold">
                            Confirmar Transferência
                        </Button> 
                </CardFooter> */}
                </Card>
            </div>

            {/* Bottom Row: Server spanning full width */}
            <div className="px-4 sm:px-0 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs">
                <Card className="@container/card flex flex-col">
                    <CardHeader className="flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row">
                        <div className="grid flex-1 gap-1 text-center sm:text-left">
                            <CardTitle className="text-white font-bold">Servidor Principal</CardTitle>
                            <CardDescription className="text-muted-foreground/70">Servidor de integração padrão para o bot</CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6 space-y-4 flex-1">
                        <div className="space-y-2">
                            <Label>ID do Servidor</Label>
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <IconHash className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        type="text"
                                        value={serverId}
                                        readOnly
                                        className="pl-9"
                                        placeholder="ID não configurado"
                                    />
                                </div>
                                <Button size="sm" isIconOnly variant="bordered" onPress={() => openEditModal('server', serverId)}>
                                    <IconEdit className="h-4 w-4" />
                                </Button>
                            </div>
                            <p className="text-xs text-muted-foreground">ID do servidor onde o bot irá operar principalmente.</p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Edit Modal */}
            <Dialog open={editModal.show} onOpenChange={(open) => !open && setEditModal({ show: false, field: null, value: '' })}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Editar {editModal.field === 'token' ? 'Bot Token' : 'Server ID'}</DialogTitle>
                        <DialogDescription>
                            Insira o novo valor abaixo. As alterações só serão aplicadas após salvar a página.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <Input
                            value={editModal.value}
                            onChange={(e) => setEditModal({ ...editModal, value: e.target.value })}
                            placeholder={editModal.field === 'token' ? "Cole o novo token do bot" : "Cole o novo ID do servidor"}
                            autoFocus
                        />
                    </div>
                    <DialogFooter className="flex gap-2 justify-end">
                        <Button variant="light" onPress={() => setEditModal({ show: false, field: null, value: '' })}>
                            Cancelar
                        </Button>
                        <Button onPress={saveEdit} className="bg-white text-black font-semibold">
                            Aplicar
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div >
    );
};

export default SettingsPage;

