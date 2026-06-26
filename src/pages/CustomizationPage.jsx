import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@heroui/react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { IconPalette, IconUserCircle, IconActivity, IconLayoutDashboard } from "@tabler/icons-react";
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/services/api";
import { toast } from "sonner";
import { useUnsavedChanges } from "@/contexts/UnsavedChangesContext";

export default function CustomizationPage() {
    const { botId } = useParams();
    const { setIsDirty, setSaveFunc, setResetFunc } = useUnsavedChanges();

    const [loading, setLoading] = useState(true);
    const [data, setData] = useState({
        profile: {},
        status: {},
        colors: {},
        mode: null
    });
    const [initialData, setInitialData] = useState(null);

    // Fetch initial data
    useEffect(() => {
        fetchData();
    }, [botId]);

    // Check for changes
    useEffect(() => {
        if (!initialData) return;

        const isDifferent = JSON.stringify(data) !== JSON.stringify(initialData);
        setIsDirty(isDifferent);

        if (isDifferent) {
            setSaveFunc(() => handleSave);
            setResetFunc(() => () => {
                setData(JSON.parse(JSON.stringify(initialData)));
                setIsDirty(false);
            });
        }
    }, [data, initialData, setIsDirty, setSaveFunc, setResetFunc]);

    const fetchData = async () => {
        if (!botId) return;
        try {
            setLoading(true);
            const [res] = await Promise.all([
                api.get(`https://syncapplications.com.br/api/apps/${botId}/customization`),
                new Promise(resolve => setTimeout(resolve, 500))
            ]);
            const loadedData = res.data || {};
            const safeData = {
                profile: loadedData.profile || {},
                status: loadedData.status || { type: 'online', names: [''] },
                colors: loadedData.colors || {},
                mode: loadedData.mode || 'components'
            };
            setData(safeData);
            setInitialData(JSON.parse(JSON.stringify(safeData)));
        } catch (err) {
            console.error("Erro ao buscar personalização:", err);
            toast.error("Erro ao carregar dados de personalização");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            const promises = [];

            // Compare and save Status
            if (JSON.stringify(data.status) !== JSON.stringify(initialData.status)) {
                promises.push(api.patch(`/api/apps/${botId}/customization/status`, data.status));
            }

            // Compare and save Profile
            if (JSON.stringify(data.profile) !== JSON.stringify(initialData.profile)) {
                promises.push(api.patch(`/api/apps/${botId}/customization/profile`, data.profile));
            }

            // Compare and save Colors
            if (JSON.stringify(data.colors) !== JSON.stringify(initialData.colors)) {
                promises.push(api.patch(`/api/apps/${botId}/customization/colors`, data.colors));
            }

            // Compare and save Mode
            // Mode is stored separately in data.mode, but structure might need checking. 
            // In loadedData/initialData it's a property. 
            // We'll wrap it in object if API expects it, but previous code sent { mode: selectedMode }.
            if (data.mode !== initialData.mode) {
                promises.push(api.patch(`/api/apps/${botId}/customization/mode`, { mode: data.mode }));
            }

            if (promises.length === 0) return;

            await Promise.all(promises);

            toast.success("Alterações salvas com sucesso!");
            setInitialData(JSON.parse(JSON.stringify(data)));
            setIsDirty(false);
        } catch (err) {
            console.error("Erro ao salvar alterações:", err);
            toast.error(err.response?.data?.error || "Erro ao salvar alterações");
            throw err; // Propagate error
        }
    };

    const updateData = (section, value) => {
        setData(prev => ({ ...prev, [section]: value }));
    };

    if (loading) {
        return (
            <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
                <div>
                    <Skeleton className="h-6 w-40 rounded" />
                    <Skeleton className="h-4 w-72 rounded mt-2" />
                </div>
                <Skeleton className="h-10 w-[600px] rounded" />
                <Card>
                    <CardHeader>
                        <Skeleton className="h-5 w-32 rounded" />
                        <Skeleton className="h-4 w-64 rounded mt-1" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-24 rounded" />
                            <Skeleton className="h-10 w-full rounded" />
                        </div>
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-32 rounded" />
                            <Skeleton className="h-10 w-full rounded" />
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">
                    Personalização
                </h1>
                <p className="text-muted-foreground">
                    Gerencie a aparência e comportamento visual do seu bot.
                </p>
            </div>

            <Tabs defaultValue="status" className="w-full">
                <TabsList className="grid w-full grid-cols-4 lg:w-[600px]">
                    <TabsTrigger value="status" className="gap-2">Status</TabsTrigger>
                    <TabsTrigger value="profile" className="gap-2">Perfil</TabsTrigger>
                    <TabsTrigger value="colors" className="gap-2">Cores</TabsTrigger>
                    <TabsTrigger value="mode" className="gap-2">Modo</TabsTrigger>
                </TabsList>

                {/* Status Tab */}
                <TabsContent value="status" className="space-y-4 mt-4">
                    <StatusConfig
                        data={data.status}
                        onChange={(d) => updateData("status", d)}
                    />
                </TabsContent>

                {/* Profile Tab */}
                <TabsContent value="profile" className="space-y-4 mt-4">
                    <ProfileConfig
                        data={data.profile}
                        onChange={(d) => updateData("profile", d)}
                    />
                </TabsContent>

                {/* Colors Tab */}
                <TabsContent value="colors" className="space-y-4 mt-4">
                    <ColorsConfig
                        data={data.colors}
                        onChange={(d) => updateData("colors", d)}
                    />
                </TabsContent>

                {/* Mode Tab */}
                <TabsContent value="mode" className="space-y-4 mt-4">
                    <ModeConfig
                        mode={data.mode}
                        onChange={(d) => updateData("mode", d)}
                    />
                </TabsContent>
            </Tabs>
        </div>
    );
}

// --- Sub-components (Controlled) ---

function StatusConfig({ data, onChange }) {
    // data structure: { type: string, names: [string] }
    const type = data?.type || "online";
    const names = data?.names || [""];

    const handleTypeChange = (val) => {
        onChange({ ...data, type: val });
    };

    const handleNameChange = (index, val) => {
        const newNames = [...names];
        newNames[index] = val;
        onChange({ ...data, names: newNames });
    };

    const addName = () => {
        if (names.length < 5) {
            onChange({ ...data, names: [...names, ""] });
        }
    };

    const removeName = (index) => {
        if (names.length > 1) {
            const newNames = names.filter((_, i) => i !== index);
            onChange({ ...data, names: newNames });
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Status do Bot</CardTitle>
                <CardDescription>
                    Configure como o bot aparece na lista de membros.
                    Adicione até 5 mensagens que serão alternadas.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label>Tipo de Status</Label>
                    <Select value={type} onValueChange={handleTypeChange}>
                        <SelectTrigger>
                            <SelectValue placeholder="Selecione..." />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="online">Online</SelectItem>
                            <SelectItem value="idle">Ausente (Idle)</SelectItem>
                            <SelectItem value="dnd">Não Perturbe (DND)</SelectItem>
                            <SelectItem value="streaming">Transmitindo</SelectItem>
                            <SelectItem value="offline">Invisível</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <Label>Mensagens de Atividade (Rotativas)</Label>
                        {names.length < 5 && (
                            <Button
                                variant="bordered"
                                size="sm"
                                onPress={addName}
                            >
                                + Adicionar
                            </Button>
                        )}
                    </div>

                    {names.map((name, index) => (
                        <div key={index} className="flex gap-2 items-center">
                            <Input
                                value={name}
                                onChange={e => handleNameChange(index, e.target.value)}
                                placeholder={`Mensagem #${index + 1}`}
                            />
                            {names.length > 1 && (
                                <Button
                                    variant="light"
                                    size="sm"
                                    isIconOnly
                                    className="text-red-500 hover:text-red-600 hover:bg-red-500/10 shrink-0"
                                    onPress={() => removeName(index)}
                                >
                                    ✕
                                </Button>
                            )}
                        </div>
                    ))}

                    <p className="text-xs text-muted-foreground">
                        As mensagens serão alternadas a cada 5 segundos.
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}

function ProfileConfig({ data, onChange }) {
    // data structure: { username: string, avatar: string, banner: string }
    const username = data?.username || "";
    const avatarUrl = data?.avatar || "";
    const bannerUrl = data?.banner || "";

    const handleChange = (field, val) => {
        onChange({ ...data, [field]: val });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Perfil do Bot</CardTitle>
                <CardDescription>Altere o nome, avatar e banner do bot diretamente pelo painel.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center gap-4">
                    <div className="h-20 w-20 rounded-full bg-zinc-800 overflow-hidden border-2 border-zinc-700">
                        <img
                            src={avatarUrl || "https://cdn.discordapp.com/embed/avatars/0.png"}
                            alt="Avatar"
                            className="h-full w-full object-cover"
                            onError={(e) => e.target.src = "https://cdn.discordapp.com/embed/avatars/0.png"}
                        />
                    </div>
                    <div className="flex-1 space-y-2">
                        <Label>URL do Avatar</Label>
                        <Input
                            value={avatarUrl}
                            onChange={e => handleChange("avatar", e.target.value)}
                            placeholder="https://..."
                        />
                        <p className="text-xs text-muted-foreground">Cole um link direto de imagem (PNG/JPG).</p>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label>Nome de Usuário</Label>
                    <Input
                        value={username}
                        onChange={e => handleChange("username", e.target.value)}
                    />
                </div>

                <div className="space-y-2">
                    <Label>URL do Banner</Label>
                    <Input
                        value={bannerUrl}
                        onChange={e => handleChange("banner", e.target.value)}
                        placeholder="https://..."
                    />
                    {bannerUrl && (
                        <div className="h-24 w-full rounded-md bg-zinc-800 mt-2 overflow-hidden bg-cover bg-center" style={{ backgroundImage: `url(${bannerUrl})` }} />
                    )}
                </div>
            </CardContent>
        </Card>
    );
}

function ColorsConfig({ data, onChange }) {
    // data structure: { primary: string, ... }
    const colors = data || {};

    const handleChange = (key, val) => {
        onChange({ ...colors, [key]: val });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Paleta de Cores</CardTitle>
                <CardDescription>Defina as cores usadas nos Embeds e Mensagens do bot.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <ColorInput label="Cor Primária" value={colors.primary} onChange={v => handleChange("primary", v)} />
                    <ColorInput label="Secundária" value={colors.secondary} onChange={v => handleChange("secondary", v)} />
                    <ColorInput label="Sucesso (Verde)" value={colors.success} onChange={v => handleChange("success", v)} />
                    <ColorInput label="Perigo (Vermelho)" value={colors.danger} onChange={v => handleChange("danger", v)} />
                    <ColorInput label="Aviso (Amarelo)" value={colors.warning} onChange={v => handleChange("warning", v)} />
                </div>
            </CardContent>
        </Card>
    );
}

function ColorInput({ label, value, onChange }) {
    return (
        <div className="flex flex-col gap-1.5">
            <Label>{label}</Label>
            <div className="flex gap-2">
                <input
                    type="color"
                    value={value || "#000000"}
                    onChange={e => onChange(e.target.value)}
                    className="w-12 h-10 cursor-pointer rounded-md border border-input bg-transparent appearance-none [&::-webkit-color-swatch]:border-none [&::-webkit-color-swatch]:rounded-md [&::-webkit-color-swatch-wrapper]:p-0 [&::-moz-color-swatch]:border-none [&::-moz-color-swatch]:rounded-md"
                />
                <Input
                    type="text"
                    value={value || ""}
                    onChange={e => onChange(e.target.value)}
                    placeholder="#000000"
                    className="font-mono"
                />
            </div>
        </div>
    )
}

function ModeConfig({ mode, onChange }) {
    // mode: string
    const selectedMode = mode || "components";

    return (
        <Card>
            <CardHeader>
                <CardTitle>Modo de Exibição</CardTitle>
                <CardDescription>Escolha como o bot deve exibir mensagens complexas (Loja, Tickets, etc).</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div
                        className={`p-4 border rounded-lg cursor-pointer transition-all ${selectedMode === 'embed' ? 'border-primary ring-1 ring-primary bg-primary/10' : 'hover:bg-accent'}`}
                        onClick={() => onChange('embed')}
                    >
                        <h3 className="font-semibold mb-2">Modo Embed</h3>
                        <p className="text-sm text-muted-foreground">Usa Embeds tradicionais do Discord. Visual mais clássico e compacto.</p>
                    </div>
                    <div
                        className={`p-4 border rounded-lg cursor-pointer transition-all ${selectedMode === 'components' ? 'border-primary ring-1 ring-primary bg-primary/10' : 'hover:bg-accent'}`}
                        onClick={() => onChange('components')}
                    >
                        <h3 className="font-semibold mb-2">Modo Componentes (Buttons/Menus)</h3>
                        <p className="text-sm text-muted-foreground">Usa Botões e Menus de Seleção para interatividade moderna. Recomendado.</p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
