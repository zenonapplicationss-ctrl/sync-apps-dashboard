import React, { useState, useEffect } from 'react';
import { useUnsavedChanges } from '../contexts/UnsavedChangesContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@heroui/react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { IconPlus, IconTrash, IconEdit, IconSend, IconArrowLeft, IconAlignLeft, IconCode, IconBox } from "@tabler/icons-react";
import api from '../services/api';
import { useParams } from 'react-router-dom';
import { toast } from 'sonner';

// Simple Markdown Parser for Discord-like formatting
const parseMarkdown = (text) => {
    if (!text) return text;
    const lines = text.split('\n');
    return lines.map((line, i) => {
        if (line.startsWith('### ')) return <h3 key={i} className="text-lg font-semibold">{line.substring(4)}</h3>;
        if (line.startsWith('## ')) return <h2 key={i} className="text-xl font-semibold">{line.substring(3)}</h2>;
        if (line.startsWith('# ')) return <h1 key={i} className="text-2xl font-bold">{line.substring(2)}</h1>;
        if (line.startsWith('-# ')) return <div key={i} className="text-sm text-muted-foreground">{line.substring(3)}</div>;
        if (line.startsWith('> ')) return <div key={i} className="border-l-4 border-muted pl-3 text-muted-foreground">{line.substring(2)}</div>;
        return <div key={i}>{line}</div>;
    });
};

const TicketsPage = () => {
    const { botId } = useParams();
    const { setIsDirty, setSaveFunc, setResetFunc } = useUnsavedChanges();
    const [view, setView] = useState('list');
    const [panels, setPanels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openTickets, setOpenTickets] = useState([]); // Mock for now or fetch from API if exists
    const [editingPanel, setEditingPanel] = useState(null);
    const [isCompact, setIsCompact] = useState(window.innerWidth < 1200);
    const [deleteModal, setDeleteModal] = useState({ show: false, panelId: null, panelName: '' });

    useEffect(() => {
        const handleResize = () => setIsCompact(window.innerWidth < 1200);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        if (!botId) return;

        const fetchTickets = async () => {
            try {
                setLoading(true);
                const [response] = await Promise.all([
                    api.get(`https://syncapplications.com.br/bot/${botId}/tickets`),
                    new Promise(resolve => setTimeout(resolve, 500))
                ]);
                setPanels(response.data.panels || []);
            } catch (error) {
                console.error("Erro ao carregar tickets:", error);
                toast.error("Erro ao carregar configurações de tickets");
            } finally {
                setLoading(false);
            }
        };

        fetchTickets();
    }, [botId]);

    const [panelName, setPanelName] = useState('');
    const [panelType, setPanelType] = useState('text');
    const [panelData, setPanelData] = useState({});

    const handleCreateNew = () => {
        setEditingPanel(null);
        setPanelName('');
        setPanelType('text');
        setPanelData({ content: '', title: '', description: '', footer: '' });
        setView('editor');
    };

    const handleEdit = (panel) => {
        setEditingPanel(panel);
        setPanelName(panel.name);
        setPanelType(panel.type);
        setPanelData(panel.data || {});
        setView('editor');
    };

    const handleDelete = (id) => {
        const panel = panels.find(p => p.id === id);
        setDeleteModal({ show: true, panelId: id, panelName: panel.name });
    };

    const confirmDelete = () => {
        const newPanels = panels.filter(p => p.id !== deleteModal.panelId);
        setPanels(newPanels);
        setDeleteModal({ show: false, panelId: null, panelName: '' });
        saveTickets(newPanels); // Auto save on delete
    };

    const saveTickets = async (newPanelsList) => {
        try {
            await api.post(`https://syncapplications.com.br/bot/${botId}/tickets`, { panels: newPanelsList });
            toast.success("Configurações salvas!");
            setIsDirty(false);
        } catch (error) {
            console.error("Erro ao salvar tickets:", error);
            toast.error("Erro ao salvar tickets");
        }
    }

    const handleSave = async () => {
        const newPanel = {
            id: editingPanel ? editingPanel.id : String(Date.now()), // Ensure ID is string
            name: panelName,
            type: panelType,
            data: panelData,
            enabled: true // Default enabled
        };

        // Validação básica
        if (!panelName.trim()) return toast.error("Nome do painel é obrigatório");
        if (panelType === 'text' && !panelData.content?.trim()) return toast.error("Conteúdo da mensagem é obrigatório");
        if (panelType === 'embed' && !panelData.description?.trim() && !panelData.title?.trim()) return toast.error("Embed precisa de título ou descrição");

        let newPanelsList = [];
        if (editingPanel) {
            newPanelsList = panels.map(p => p.id === editingPanel.id ? newPanel : p);
        } else {
            newPanelsList = [...panels, newPanel];
        }

        setPanels(newPanelsList); // Otimistic update
        await saveTickets(newPanelsList);
        setView('list');
    };

    useEffect(() => {
        if (view !== 'editor') return;
        const initialName = editingPanel ? editingPanel.name : '';
        const initialType = editingPanel ? editingPanel.type : 'text';
        const initialData = editingPanel?.data || { content: '', title: '', description: '', footer: '' };
        const normalize = (val) => val ?? '';
        const fields = ['content', 'title', 'description', 'footer', 'thumbnail', 'image', 'color', 'bannerPosition', 'innerContent'];
        let isDataChanged = false;
        for (const key of fields) {
            if (normalize(panelData[key]) !== normalize(initialData[key])) {
                isDataChanged = true;
                break;
            }
        }
        const hasChanges = panelName !== initialName || panelType !== initialType || isDataChanged;
        setIsDirty(hasChanges);
        if (hasChanges) {
            setSaveFunc(() => handleSave);
            setResetFunc(() => () => {
                if (editingPanel) {
                    setPanelName(editingPanel.name);
                    setPanelType(editingPanel.type);
                    setPanelData(editingPanel.data);
                } else {
                    setPanelName('');
                    setPanelType('text');
                    setPanelData({ content: '', title: '', description: '', footer: '' });
                }
                setIsDirty(false);
            });
        }
    }, [panelName, panelType, panelData, editingPanel, view, setIsDirty, setSaveFunc, setResetFunc]);

    const handleSend = (panel) => {
        alert(`Painel "${panel.name}" enviado com sucesso! (Simulação)`);
    };

    if (loading) {
        return (
            <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <Skeleton className="h-6 w-48 rounded" />
                        <Skeleton className="h-4 w-72 rounded mt-2" />
                    </div>
                    <Skeleton className="h-10 w-32 rounded" />
                </div>
                <Card>
                    <CardContent className="p-0">
                        <div className="p-4 space-y-3">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="flex items-center gap-4">
                                    <Skeleton className="h-5 w-32 rounded" />
                                    <Skeleton className="h-5 w-16 rounded" />
                                    <Skeleton className="h-5 flex-1 rounded" />
                                    <Skeleton className="h-8 w-24 rounded" />
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Skeleton para Tickets Abertos */}
                <div className="mt-4">
                    <div className="mb-4">
                        <Skeleton className="h-6 w-40 rounded" />
                        <Skeleton className="h-4 w-64 rounded mt-2" />
                    </div>
                    <Card>
                        <CardContent className="p-0">
                            <div className="p-4 space-y-3">
                                {[1, 2].map(i => (
                                    <div key={i} className="flex items-center gap-4">
                                        <Skeleton className="h-10 w-24 rounded" />
                                        <Skeleton className="h-6 w-20 rounded-full" />
                                        <Skeleton className="h-8 w-24 rounded ml-auto" />
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    const renderList = () => (
        <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-lg font-semibold tracking-tight">Painéis de Tickets</h1>
                    <p className="text-muted-foreground">Gerencie e configure seus painéis de atendimento.</p>
                </div>
                <Button variant="bordered" onPress={handleCreateNew} startContent={<IconPlus className="mr-2 h-4 w-4" />}>
                    Novo Painel
                </Button>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[200px]">Nome</TableHead>
                                <TableHead className="w-[100px]">Tipo</TableHead>
                                <TableHead>Prévia</TableHead>
                                <TableHead className="w-[120px]">Ações</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {panels.map(panel => (
                                <TableRow key={panel.id}>
                                    <TableCell className="font-semibold">{panel.name}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className="uppercase">{panel.type}</Badge>
                                    </TableCell>
                                    <TableCell className="max-w-[300px] truncate text-muted-foreground">
                                        {panel.type === 'embed' ? panel.data.description || panel.data.title : panel.data.content}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="light" isIconOnly size="sm" onPress={() => handleEdit(panel)}>
                                                <IconEdit className="h-4 w-4" />
                                            </Button>
                                            <Button variant="light" isIconOnly size="sm" className="text-green-500 data-[hover=true]:text-green-500" onPress={() => handleSend(panel)}>
                                                <IconSend className="h-4 w-4" />
                                            </Button>
                                            <Button variant="light" isIconOnly size="sm" color="danger" onPress={() => handleDelete(panel.id)}>
                                                <IconTrash className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {panels.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                                        Nenhum painel criado.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <div className="mt-4">
                <div className="mb-4">
                    <h2 className="text-lg font-semibold tracking-tight">Tickets Abertos</h2>
                    <p className="text-muted-foreground">Visualize e gerencie os atendimentos em andamento.</p>
                </div>
                <Card>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Usuário</TableHead>
                                    <TableHead>Tipo / Painel</TableHead>
                                    <TableHead className="w-[120px]">Ações</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {openTickets.map(ticket => (
                                    <TableRow key={ticket.id}>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span className="font-semibold">{ticket.user.name}</span>
                                                <span className="text-xs text-muted-foreground">ID: {ticket.user.id}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex gap-2 items-center">
                                                <Badge variant="secondary">{ticket.type}</Badge>
                                                <span className="text-xs text-muted-foreground">{ticket.panel}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Button variant="bordered" size="sm" className="w-full">
                                                Ver Ticket
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {openTickets.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                                            Nenhum ticket aberto no momento.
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

    const renderEditor = () => (
        <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
            <div className="flex items-center gap-4">
                <Button variant="light" isIconOnly onPress={() => setView('list')}>
                    <IconArrowLeft className="h-5 w-5" />
                </Button>
                <h1 className="text-lg font-semibold tracking-tight">
                    {editingPanel ? 'Editar Painel' : 'Novo Painel'}
                </h1>
            </div>

            <div className={`grid gap-6 ${isCompact ? 'grid-cols-1' : 'grid-cols-[1fr_350px]'}`}>
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base font-semibold">Configurações Gerais</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Nome do Painel (Interno)</Label>
                                <Input
                                    value={panelName}
                                    onChange={(e) => setPanelName(e.target.value)}
                                    placeholder="Ex: Painel de Suporte Geral"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Tipo de Mensagem</Label>
                                <div className="grid grid-cols-3 gap-2">
                                    {[
                                        { id: 'text', label: 'Texto', icon: IconAlignLeft },
                                        { id: 'embed', label: 'Embed', icon: IconCode },
                                        { id: 'container', label: 'Container', icon: IconBox }
                                    ].map(type => (
                                        <Button
                                            key={type.id}
                                            variant={panelType === type.id ? "solid" : "bordered"}
                                            className={`flex-col h-20 gap-2 ${panelType === type.id ? "bg-white text-black" : ""}`}
                                            onPress={() => setPanelType(type.id)}
                                        >
                                            <type.icon className="h-5 w-5" />
                                            {type.label}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base font-semibold">Conteúdo da Mensagem</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {panelType === 'text' && (
                                <div className="space-y-2">
                                    <Label>Conteúdo da Mensagem</Label>
                                    <Textarea
                                        rows={5}
                                        value={panelData.content || ''}
                                        onChange={(e) => setPanelData({ ...panelData, content: e.target.value })}
                                        placeholder="Digite a mensagem aqui..."
                                    />
                                </div>
                            )}

                            {panelType === 'container' && (
                                <>
                                    <div className="space-y-2">
                                        <Label>Mensagem do Bot (Fora do Container)</Label>
                                        <Textarea
                                            rows={3}
                                            value={panelData.content || ''}
                                            onChange={(e) => setPanelData({ ...panelData, content: e.target.value })}
                                            placeholder="Mensagem opcional acima do container..."
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Conteúdo do Container</Label>
                                        <Textarea
                                            rows={5}
                                            value={panelData.innerContent || ''}
                                            onChange={(e) => setPanelData({ ...panelData, innerContent: e.target.value })}
                                            placeholder="Conteúdo dentro do container..."
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>Cor da Borda</Label>
                                            <div className="flex gap-2">
                                                <input
                                                    type="color"
                                                    value={panelData.color || '#FFFFFF'}
                                                    onChange={(e) => setPanelData({ ...panelData, color: e.target.value })}
                                                    className="h-10 w-10 cursor-pointer rounded border-0 bg-transparent"
                                                />
                                                <Input
                                                    value={panelData.color || '#FFFFFF'}
                                                    onChange={(e) => setPanelData({ ...panelData, color: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Posição do Banner</Label>
                                            <Select value={panelData.bannerPosition || 'bottom'} onValueChange={(v) => setPanelData({ ...panelData, bannerPosition: v })}>
                                                <SelectTrigger><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="top">Topo (Cima)</SelectItem>
                                                    <SelectItem value="bottom">Rodapé (Baixo)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Banner URL (Opcional)</Label>
                                        <Input
                                            value={panelData.image || ''}
                                            onChange={(e) => setPanelData({ ...panelData, image: e.target.value })}
                                            placeholder="URL da imagem..."
                                        />
                                    </div>
                                </>
                            )}

                            {panelType === 'embed' && (
                                <>
                                    <div className="space-y-2">
                                        <Label>Cor da Borda</Label>
                                        <div className="flex gap-2">
                                            <input
                                                type="color"
                                                value={panelData.color || '#FFFFFF'}
                                                onChange={(e) => setPanelData({ ...panelData, color: e.target.value })}
                                                className="h-10 w-10 cursor-pointer rounded border-0 bg-transparent"
                                            />
                                            <Input
                                                value={panelData.color || '#FFFFFF'}
                                                onChange={(e) => setPanelData({ ...panelData, color: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Título (Opcional)</Label>
                                        <Input
                                            value={panelData.title || ''}
                                            onChange={(e) => setPanelData({ ...panelData, title: e.target.value })}
                                            placeholder="Título do Embed"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Descrição (Opcional)</Label>
                                        <Textarea
                                            rows={4}
                                            value={panelData.description || ''}
                                            onChange={(e) => setPanelData({ ...panelData, description: e.target.value })}
                                            placeholder="Descrição do Embed"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Thumbnail (URL)</Label>
                                        <Input
                                            value={panelData.thumbnail || ''}
                                            onChange={(e) => setPanelData({ ...panelData, thumbnail: e.target.value })}
                                            placeholder="URL da miniatura"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Banner / Imagem (URL)</Label>
                                        <Input
                                            value={panelData.image || ''}
                                            onChange={(e) => setPanelData({ ...panelData, image: e.target.value })}
                                            placeholder="URL da imagem grande"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Rodapé (Opcional)</Label>
                                        <Input
                                            value={panelData.footer || ''}
                                            onChange={(e) => setPanelData({ ...panelData, footer: e.target.value })}
                                            placeholder="Texto do Rodapé"
                                        />
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Preview */}
                <div className="sticky top-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm uppercase tracking-wide text-muted-foreground">Preview</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex gap-3 rounded-lg p-4">
                                <div className="h-10 w-10 shrink-0 rounded-full bg-[#5865F2]" />
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-baseline gap-2">
                                        <span className="font-semibold text-white">SyncApps Bot</span>
                                        <span className="text-xs text-[#a1a1aa]">Hoje às 15:30</span>
                                    </div>

                                    {panelType === 'text' && (
                                        <div className="mt-1 whitespace-pre-wrap break-words text-[#dcddde]">
                                            {panelData.content ? parseMarkdown(panelData.content) : 'Sua mensagem aparecerá aqui...'}
                                        </div>
                                    )}

                                    {panelType === 'embed' && (
                                        <div className="mt-2 rounded bg-[#2b2d31] p-3" style={{ borderLeft: `4px solid ${panelData.color || '#FFFFFF'}` }}>
                                            <div className="flex gap-4">
                                                <div className="flex-1">
                                                    {panelData.title && <div className="font-semibold text-white">{panelData.title}</div>}
                                                    {panelData.description && <div className="mt-1 whitespace-pre-wrap text-sm text-[#dcddde]">{parseMarkdown(panelData.description)}</div>}
                                                </div>
                                                {panelData.thumbnail && <img src={panelData.thumbnail} alt="" className="h-20 w-20 rounded object-cover" />}
                                            </div>
                                            {panelData.image && <img src={panelData.image} alt="" className="mt-3 w-full rounded" />}
                                            {panelData.footer && <div className="mt-2 text-xs text-[#a1a1aa]">{panelData.footer}</div>}
                                            {!panelData.title && !panelData.description && !panelData.footer && !panelData.thumbnail && !panelData.image && (
                                                <span className="italic text-[#71717a]">O embed aparecerá aqui...</span>
                                            )}
                                        </div>
                                    )}

                                    {panelType === 'container' && (
                                        <>
                                            {panelData.content && <div className="mb-2 whitespace-pre-wrap break-words text-[#dcddde]">{parseMarkdown(panelData.content)}</div>}
                                            <div className="rounded-xl border border-white/5 bg-[#2b2d31] p-4" style={{ borderLeft: `4px solid ${panelData.color || '#FFFFFF'}` }}>
                                                {panelData.image && panelData.bannerPosition === 'top' && <img src={panelData.image} alt="" className="mb-3 w-full rounded" />}
                                                <div className="whitespace-pre-wrap break-words text-[#dcddde]">
                                                    {panelData.innerContent ? parseMarkdown(panelData.innerContent) : 'Conteúdo do container...'}
                                                </div>
                                                {panelData.image && (panelData.bannerPosition === 'bottom' || !panelData.bannerPosition) && <img src={panelData.image} alt="" className="mt-3 w-full rounded" />}
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );

    return (
        <>
            {view === 'list' ? renderList() : renderEditor()}

            <Dialog open={deleteModal.show} onOpenChange={(open) => !open && setDeleteModal({ show: false, panelId: null, panelName: '' })}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Excluir Painel</DialogTitle>
                        <DialogDescription>
                            Tem certeza que deseja excluir o painel <strong>"{deleteModal.panelName}"</strong>? Esta ação não pode ser desfeita.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="light" onPress={() => setDeleteModal({ show: false, panelId: null, panelName: '' })}>
                            Cancelar
                        </Button>
                        <Button color="danger" onPress={confirmDelete}>
                            Excluir
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default TicketsPage;
