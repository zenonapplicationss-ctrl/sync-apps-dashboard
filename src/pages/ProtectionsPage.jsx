import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import api from '@/services/api';
import {
    Shield,
    AlertTriangle,
} from 'lucide-react';
import { toast } from 'sonner';

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useUnsavedChanges } from '../contexts/UnsavedChangesContext';

export function ProtectionsPage() {
    const { botId: id } = useParams();
    const { setIsDirty, setSaveFunc, setResetFunc } = useUnsavedChanges();

    const [loading, setLoading] = useState(true);
    // protections: current state
    const [protections, setProtections] = useState({
        banimentos: {},
        expulsoes: {},
        webhooks: {},
        cargos: {},
        comandosext: {},
        canais: {},
        priv_apps: {},
        priv_cargos: {},
        priv_mencoes: {},
        priv_perms: {},
        priv_urls: {},
    });
    const [botInfo, setBotInfo] = useState(null);

    // initialProtections: for deep comparison
    const [initialProtections, setInitialProtections] = useState(null);

    useEffect(() => {
        loadProtections();
    }, [id]);

    // Deep compare to check for changes
    useEffect(() => {
        if (!initialProtections) return;

        const isDifferent = JSON.stringify(protections) !== JSON.stringify(initialProtections);
        setIsDirty(isDifferent);

        if (isDifferent) {
            setSaveFunc(() => handleSave);
            setResetFunc(() => () => {
                setProtections(JSON.parse(JSON.stringify(initialProtections)));
                setIsDirty(false);
            });
        }
    }, [protections, initialProtections, setIsDirty, setSaveFunc, setResetFunc]);


    const loadProtections = async () => {
        if (!id) return;
        try {
            setLoading(true);
            const [{ data }] = await Promise.all([
                api.get(`https://syncapplications.com.br/bot/${id}/protections`),
                new Promise(resolve => setTimeout(resolve, 500))
            ]);
            const loaded = data.protections || {};
            setProtections(loaded);
            setInitialProtections(JSON.parse(JSON.stringify(loaded)));

            // Load bot info to check plan
            const botResponse = await api.get(`https://syncapplications.com.br/apps/${id}/info`);
            if (botResponse.data?.application) {
                setBotInfo(botResponse.data.application);
            }
        } catch (error) {
            console.error('Erro ao carregar proteções:', error);
            toast.error('Falha ao carregar configurações de proteção.');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            await api.post(`https://syncapplications.com.br/bot/${id}/protections`, { protections });
            setInitialProtections(JSON.parse(JSON.stringify(protections))); // Update baseline
            setIsDirty(false);
            toast.success('Configurações de proteção salvas com sucesso!');
        } catch (error) {
            console.error('Erro ao salvar:', error);
            toast.error('Erro ao salvar as configurações.');
            throw error; // Re-throw for context to catch if needed
        }
    };

    const updateProtection = (type, key, value, subKey = null, isPrivacy = false) => {
        setProtections(prev => {
            const typeConfig = prev[type] || {};
            const newConfig = JSON.parse(JSON.stringify(typeConfig));

            if (isPrivacy) {
                let mainKey = '';
                if (type === 'priv_apps') mainKey = 'privatizacao_apps';
                if (type === 'priv_cargos') mainKey = 'privatizacao_cargos';
                if (type === 'priv_mencoes') mainKey = 'privatizacao_mencoes';
                if (type === 'priv_perms') mainKey = 'privatizacao_perms';
                if (type === 'priv_urls') mainKey = 'privatizacao_urls';

                if (subKey === 'avancado') {
                    const advKey = `${mainKey}_avancado`;
                    if (!newConfig[advKey]) newConfig[advKey] = {};
                    newConfig[advKey][key] = value;
                } else {
                    if (!newConfig[mainKey]) newConfig[mainKey] = {};
                    newConfig[mainKey][key] = value;
                }
            } else {
                let k = type;
                if (type === 'banimentos') k = 'banimento';
                if (type === 'expulsoes') k = 'expulsoes';

                if (subKey === 'avancado') {
                    let advKey = `${type}_avancado`;
                    if (type === 'banimentos') advKey = 'banimentos_avancado';
                    if (!newConfig[advKey]) newConfig[advKey] = {};
                    newConfig[advKey][key] = value;
                } else if (subKey) {
                    if (!newConfig[subKey]) newConfig[subKey] = {};
                    newConfig[subKey][key] = value;
                } else {
                    if (['webhooks', 'comandosext'].includes(type) && !newConfig[type]) newConfig[type] = {};
                    if (!newConfig[k]) newConfig[k] = {};
                    newConfig[k][key] = value;
                }
            }

            return { ...prev, [type]: newConfig };
        });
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
                <div className="grid gap-4 md:grid-cols-3">
                    <Skeleton className="h-40 rounded-xl" />
                    <Skeleton className="h-40 rounded-xl" />
                    <Skeleton className="h-40 rounded-xl" />
                </div>
            </div>
        );
    }

    const renderGenericConfig = (type, label, configKey, advancedKey) => {
        const config = protections[type] || {};
        const base = config[configKey] || {};
        const advanced = config[advancedKey] || {};

        return (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 items-start">
                <Card className="col-span-4">
                    <CardContent className="space-y-4 pt-6">
                        <div className="flex items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                                <Label className="text-base">Ativar Proteção</Label>
                                <p className="text-sm text-muted-foreground">Habilita o monitoramento para {label}</p>
                            </div>
                            <Switch
                                checked={base.ativado || false}
                                onCheckedChange={(c) => updateProtection(type, 'ativado', c)}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Limite de Ações</Label>
                                <Input
                                    type="number"
                                    value={base.limite || 0}
                                    onChange={(e) => updateProtection(type, 'limite', parseInt(e.target.value))}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Intervalo (s)</Label>
                                <Input
                                    type="number"
                                    value={base.intervalo || 0}
                                    onChange={(e) => updateProtection(type, 'intervalo', parseInt(e.target.value))}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>Avançado</CardTitle>
                        <CardDescription>Configure punições e logs.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>Punição</Label>
                            <Select
                                value={advanced.punicao || 'none'}
                                onValueChange={(v) => updateProtection(type, 'punicao', v, 'avancado')}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">Nenhuma</SelectItem>
                                    <SelectItem value="ban">Banir</SelectItem>
                                    <SelectItem value="kick">Expulsar</SelectItem>
                                    <SelectItem value="remover_cargos">Remover Cargos</SelectItem>
                                    <SelectItem value="timeout_30d">Castigo 30 dias</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Canal de Logs (ID)</Label>
                            <Input
                                placeholder="123456789012345678"
                                value={advanced.canal_logs || ''}
                                onChange={(e) => updateProtection(type, 'canal_logs', e.target.value, 'avancado')}
                            />
                        </div>
                    </CardContent>
                </Card>
            </div>
        )
    };

    const renderMultiTypeConfig = (type, titleMap, advancedKey) => {
        const config = protections[type] || {};
        const advanced = config[advancedKey] || {};

        return (
            <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3 items-start">
                    {Object.entries(titleMap).map(([key, label]) => {
                        const subConfig = config[key] || {};
                        return (
                            <Card key={key}>
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-base flex items-center justify-between">
                                        {label}
                                        <Switch
                                            checked={subConfig.ativado || false}
                                            onCheckedChange={(c) => updateProtection(type, 'ativado', c, key)}
                                        />
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4 pt-2">
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-1">
                                            <Label className="text-xs text-muted-foreground">Limite</Label>
                                            <Input
                                                className="h-8 text-sm"
                                                type="number"
                                                value={subConfig.limite || 0}
                                                onChange={(e) => updateProtection(type, 'limite', parseInt(e.target.value), key)}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs text-muted-foreground">Intervalo (s)</Label>
                                            <Input
                                                className="h-8 text-sm"
                                                type="number"
                                                value={subConfig.intervalo || 0}
                                                onChange={(e) => updateProtection(type, 'intervalo', parseInt(e.target.value), key)}
                                            />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
                <Card>
                    <CardHeader>
                        <CardTitle>Configurações Globais ({type === 'cargos' ? 'Cargos' : 'Canais'})</CardTitle>
                        <CardDescription>Punições e logs aplicados a todos os tipos acima.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label>Punição ao Exceder</Label>
                            <Select
                                value={advanced.punicao || 'none'}
                                onValueChange={(v) => updateProtection(type, 'punicao', v, 'avancado')}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">Nenhuma</SelectItem>
                                    <SelectItem value="ban">Banir</SelectItem>
                                    <SelectItem value="kick">Expulsar</SelectItem>
                                    <SelectItem value="remover_cargos">Remover Cargos</SelectItem>
                                    <SelectItem value="timeout_30d">Castigo 30 dias</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Canal de Logs (ID)</Label>
                            <Input
                                placeholder="123456789012345678"
                                value={advanced.canal_logs || ''}
                                onChange={(e) => updateProtection(type, 'canal_logs', e.target.value, 'avancado')}
                            />
                        </div>
                    </CardContent>
                </Card>
            </div>
        )
    };

    const renderPrivacyConfig = (type) => {
        let mainKey = '';
        if (type === 'priv_apps') mainKey = 'privatizacao_apps';
        if (type === 'priv_cargos') mainKey = 'privatizacao_cargos';
        if (type === 'priv_mencoes') mainKey = 'privatizacao_mencoes';
        if (type === 'priv_perms') mainKey = 'privatizacao_perms';
        if (type === 'priv_urls') mainKey = 'privatizacao_urls';

        const config = protections[type] || {};
        const base = config[mainKey] || {};
        const advanced = config[`${mainKey}_avancado`] || {};

        return (
            <div className="grid gap-4 md:grid-cols-2 items-start">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            Status da Proteção
                            <Switch
                                checked={base.ativado || false}
                                onCheckedChange={(c) => updateProtection(type, 'ativado', c, null, true)}
                            />
                        </CardTitle>
                        <CardDescription>Habilite ou desabilite esta verificação de privacidade.</CardDescription>
                    </CardHeader>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Configurações de Punição</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>Ação ao Violar</Label>
                            <Select
                                value={advanced.punicao || 'none'}
                                onValueChange={(v) => updateProtection(type, 'punicao', v, 'avancado', true)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">Nenhuma</SelectItem>
                                    <SelectItem value="ban">Banir</SelectItem>
                                    <SelectItem value="kick">Expulsar</SelectItem>
                                    <SelectItem value="remove_roles">Remover Cargos</SelectItem>
                                    <SelectItem value="timeout_30d">Castigo 30 dias</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Canal de Logs (ID)</Label>
                            <Input
                                placeholder="ID do canal"
                                value={advanced.canal_logs || ''}
                                onChange={(e) => updateProtection(type, 'canal_logs', e.target.value, 'avancado', true)}
                            />
                        </div>
                    </CardContent>
                </Card>
            </div>
        )
    };

    return (
        <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Proteções</h1>
                    <p className="text-muted-foreground">Gerencie as configurações de segurança e proteção do seu servidor.</p>
                </div>
            </div>
            <Tabs defaultValue="geral" className="space-y-4">
                <div className="flex items-center justify-between">
                    <TabsList>
                        <TabsTrigger value="geral">Geral</TabsTrigger>
                        {botInfo?.plan?.id !== 'cloud' && (
                            <TabsTrigger value="privacidade">Privacidade</TabsTrigger>
                        )}
                    </TabsList>
                </div>

                <TabsContent value="geral" className="space-y-4">
                    <Tabs defaultValue="banimentos" className="w-full">
                        <div className="flex overflow-auto pb-2">
                            <TabsList className="inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground w-auto">
                                {botInfo?.plan?.id !== 'cloud' ? (
                                    <>
                                        <TabsTrigger value="banimentos">Anti-Ban</TabsTrigger>
                                        <TabsTrigger value="expulsoes">Anti-Kick</TabsTrigger>
                                        <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
                                        <TabsTrigger value="cargos">Cargos</TabsTrigger>
                                        <TabsTrigger value="canais">Canais</TabsTrigger>
                                        <TabsTrigger value="comandosext">Bots Externos</TabsTrigger>
                                    </>
                                ) : (
                                    <>
                                        <TabsTrigger value="cargos">Cargos</TabsTrigger>
                                        <TabsTrigger value="canais">Canais</TabsTrigger>
                                    </>
                                )}
                            </TabsList>
                        </div>

                        <div className="mt-4">
                            <TabsContent value="banimentos">
                                {renderGenericConfig('banimentos', 'Anti-Ban', 'banimento', 'banimentos_avancado')}
                            </TabsContent>
                            <TabsContent value="expulsoes">
                                {renderGenericConfig('expulsoes', 'Anti-Kick', 'expulsoes', 'expulsoes_avancado')}
                            </TabsContent>
                            <TabsContent value="webhooks">
                                {renderGenericConfig('webhooks', 'Webhooks', 'webhooks', 'webhooks_avancado')}
                            </TabsContent>
                            <TabsContent value="comandosext">
                                {renderGenericConfig('comandosext', 'Bots Externos', 'comandosext', 'comandosext_avancado')}
                            </TabsContent>
                            <TabsContent value="cargos">
                                {renderMultiTypeConfig('cargos', {
                                    criacao: 'Criação', edicao: 'Edição', exclusao: 'Exclusão'
                                }, 'cargos_avancado')}
                            </TabsContent>
                            <TabsContent value="canais">
                                {renderMultiTypeConfig('canais', {
                                    criacao: 'Criação', edicao: 'Edição', exclusao: 'Exclusão'
                                }, 'canais_avancado')}
                            </TabsContent>
                        </div>
                    </Tabs>
                </TabsContent>

                <TabsContent value="privacidade" className="space-y-4">
                    <Tabs defaultValue="priv_apps" className="w-full">
                        <div className="flex overflow-auto pb-2">
                            <TabsList className="inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground w-auto">
                                <TabsTrigger value="priv_apps">Apps</TabsTrigger>
                                <TabsTrigger value="priv_cargos">Cargos Priv.</TabsTrigger>
                                <TabsTrigger value="priv_mencoes">Menções</TabsTrigger>
                                <TabsTrigger value="priv_perms">Permissões</TabsTrigger>
                                <TabsTrigger value="priv_urls">URLs</TabsTrigger>
                            </TabsList>
                        </div>

                        <div className="mt-4">
                            <TabsContent value="priv_apps">{renderPrivacyConfig('priv_apps')}</TabsContent>
                            <TabsContent value="priv_cargos">{renderPrivacyConfig('priv_cargos')}</TabsContent>
                            <TabsContent value="priv_mencoes">{renderPrivacyConfig('priv_mencoes')}</TabsContent>
                            <TabsContent value="priv_perms">{renderPrivacyConfig('priv_perms')}</TabsContent>
                            <TabsContent value="priv_urls">{renderPrivacyConfig('priv_urls')}</TabsContent>
                        </div>
                    </Tabs>
                </TabsContent>
            </Tabs>
        </div>
    );
}
