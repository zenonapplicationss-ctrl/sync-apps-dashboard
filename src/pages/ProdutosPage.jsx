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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { IconPlus, IconTrash, IconEdit, IconArrowLeft, IconUpload, IconPackage, IconInfinity, IconList, IconFile } from "@tabler/icons-react";

import { useParams } from 'react-router-dom';
import api from '@/services/api';

const ProdutosPage = () => {
    const { botId } = useParams();
    const { setIsDirty, setSaveFunc, setResetFunc } = useUnsavedChanges();
    const [view, setView] = useState('list');
    const [loading, setLoading] = useState(true);
    const [produtos, setProdutos] = useState([]);

    useEffect(() => {
        if (!botId) return;

        const fetchProdutos = async () => {
            try {
                setLoading(true);
                const [res] = await Promise.all([
                    api.get(`https://syncapplications.com.br/bot/${botId}/produtos`),
                    new Promise(resolve => setTimeout(resolve, 500))
                ]);
                const mapped = res.data.products.map(p => ({
                    id: p.id,
                    nome: p.name,
                    descricao: p.info?.description || '',
                    banner: p.info?.banner || '',
                    thumbnail: '',
                    ativo: true,
                    campos: p.campos ? Object.values(p.campos).map(c => ({
                        id: c.id,
                        titulo: c.name,
                        tipo: 'produto',
                        preco: c.price,
                        inventoryType: 'lines',
                        inventoryContent: ''
                    })) : []
                }));
                setProdutos(mapped);
            } catch (err) {
                console.error("Erro ao buscar produtos:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchProdutos();
    }, [botId]);

    const [editingId, setEditingId] = useState(null);
    const [activeTab, setActiveTab] = useState('geral');
    const [editingFieldId, setEditingFieldId] = useState(null);

    const [formData, setFormData] = useState({
        nome: '',
        descricao: '',
        banner: '',
        thumbnail: '',
        ativo: true,
        campos: []
    });

    const handleCreateNew = () => {
        setEditingId(null);
        setFormData({ nome: '', descricao: '', banner: '', thumbnail: '', ativo: true, campos: [] });
        setActiveTab('geral');
        setIsDirty(false);
        setView('editor');
    };

    const handleEdit = (item) => {
        setEditingId(item.id);
        setFormData({
            nome: item.nome,
            descricao: item.descricao || '',
            banner: item.banner || '',
            thumbnail: item.thumbnail || '',
            ativo: item.ativo,
            campos: item.campos ? JSON.parse(JSON.stringify(item.campos)) : []
        });
        setActiveTab('geral');
        setIsDirty(false);
        setView('editor');
    };

    const handleDelete = async (id) => {
        if (confirm('Tem certeza que deseja excluir este produto?')) {
            const newList = produtos.filter(p => p.id !== id);
            try {
                await api.post(`https://syncapplications.com.br/bot/${botId}/produtos`, { products: newList });
                setProdutos(newList);
            } catch (err) {
                console.error("Erro ao excluir:", err);
                alert("Falha ao excluir produto.");
            }
        }
    };

    const handleSave = async () => {
        const newProduct = {
            id: editingId || Date.now(),
            nome: formData.nome,
            descricao: formData.descricao,
            banner: formData.banner,
            thumbnail: formData.thumbnail,
            ativo: formData.ativo,
            campos: formData.campos
        };

        const updatedList = editingId
            ? produtos.map(p => p.id === editingId ? newProduct : p)
            : [...produtos, newProduct];

        try {
            // Salva no backend
            await api.post(`https://syncapplications.com.br/bot/${botId}/produtos`, { products: updatedList });

            setProdutos(updatedList);
            setIsDirty(false);
            setView('list');
        } catch (err) {
            console.error("Erro ao salvar:", err);
            alert("Falha ao salvar produtos. Verifique o console.");
        }
    };

    useEffect(() => {
        if (view !== 'editor' && view !== 'field_editor') return;
        const original = produtos.find(p => p.id === editingId);

        // Deep compare formData with original
        let hasChanges = false;
        if (!original) {
            // New product - dirty if any field has content
            hasChanges = formData.nome !== '' || formData.descricao !== '' || formData.campos.length > 0;
        } else {
            // Existing product - compare all fields
            hasChanges = formData.nome !== original.nome ||
                formData.descricao !== (original.descricao || '') ||
                formData.banner !== (original.banner || '') ||
                formData.thumbnail !== (original.thumbnail || '') ||
                JSON.stringify(formData.campos) !== JSON.stringify(original.campos || []);
        }

        setIsDirty(hasChanges);
        if (hasChanges) {
            setSaveFunc(() => handleSave);
            setResetFunc(() => () => {
                if (original) handleEdit(original);
                else handleCreateNew();
            });
        }
    }, [formData, editingId, view]);

    const addField = () => {
        const newField = {
            id: `f${Date.now()}`,
            titulo: 'Novo Campo',
            tipo: 'produto',
            preco: 0,
            inventoryType: 'infinite',
            inventoryContent: ''
        };
        setFormData({ ...formData, campos: [...formData.campos, newField] });
    };

    const removeField = (id) => {
        setFormData({ ...formData, campos: formData.campos.filter(f => f.id !== id) });
    };

    const updateField = (id, updates) => {
        setFormData({
            ...formData,
            campos: formData.campos.map(f => f.id === id ? { ...f, ...updates } : f)
        });
    };

    const handleEditField = (id) => {
        setEditingFieldId(id);
        setView('field_editor');
    };

    if (loading) {
        return (
            <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <Skeleton className="h-6 w-32 rounded" />
                        <Skeleton className="h-4 w-64 rounded mt-2" />
                    </div>
                    <Skeleton className="h-10 w-36 rounded" />
                </div>
                <Card>
                    <CardContent className="p-0">
                        <div className="p-4 space-y-3">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="flex items-center gap-4">
                                    <Skeleton className="h-10 w-10 rounded-lg" />
                                    <Skeleton className="h-5 w-40 rounded" />
                                    <Skeleton className="h-5 flex-1 rounded" />
                                    <Skeleton className="h-8 w-20 rounded" />
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const renderList = () => (
        <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Produtos</h1>
                    <p className="text-muted-foreground">Gerencie produtos e assinaturas da sua loja.</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="bordered" onPress={handleCreateNew}>
                        <IconPlus className="mr-2 h-4 w-4" />
                        Novo Produto
                    </Button>
                </div>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[250px]">Nome</TableHead>
                                <TableHead>Campos / Variações</TableHead>
                                <TableHead className="w-[100px]">Ações</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {produtos.map(p => (
                                <TableRow key={p.id}>
                                    <TableCell className="font-semibold">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                                                <IconPackage className="h-5 w-5 text-muted-foreground" />
                                            </div>
                                            {p.nome}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {p.campos && p.campos.length > 0 ? (
                                            <div className="flex flex-wrap gap-1">
                                                {p.campos.map(c => (
                                                    <Badge key={c.id} variant="outline">{c.titulo}</Badge>
                                                ))}
                                            </div>
                                        ) : (
                                            <span className="text-muted-foreground">Nenhum campo</span>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="light" size="sm" isIconOnly onPress={() => handleEdit(p)}>
                                                <IconEdit className="h-4 w-4" />
                                            </Button>
                                            <Button variant="light" size="sm" isIconOnly className="text-destructive hover:text-destructive" onPress={() => handleDelete(p.id)}>
                                                <IconTrash className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {produtos.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                                        Nenhum produto criado.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );

    const renderEditor = () => (
        <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
            <div className="flex items-center gap-4">
                <Button variant="light" size="sm" isIconOnly onPress={() => setView('list')}>
                    <IconArrowLeft className="h-5 w-5" />
                </Button>
                <h1 className="text-3xl font-bold tracking-tight">
                    {editingId ? 'Editar Produto' : 'Novo Produto'}
                </h1>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList>
                    <TabsTrigger value="geral">Informa��es Gerais</TabsTrigger>
                    <TabsTrigger value="campos">Campos ({formData.campos.length})</TabsTrigger>
                </TabsList>

                <TabsContent value="geral" className="space-y-6 mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Informa��es do Produto</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Nome do Produto</Label>
                                <Input
                                    value={formData.nome}
                                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                                    placeholder="Ex: Minecraft Premium"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Descri��o</Label>
                                <Textarea
                                    rows={4}
                                    value={formData.descricao}
                                    onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Imagens</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Thumbnail URL</Label>
                                <Input
                                    value={formData.thumbnail}
                                    onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Banner URL</Label>
                                <Input
                                    value={formData.banner}
                                    onChange={(e) => setFormData({ ...formData, banner: e.target.value })}
                                />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="campos" className="space-y-6 mt-6">
                    <Card>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Nome do Campo</TableHead>
                                        <TableHead>Tipo</TableHead>
                                        <TableHead>Pre�o</TableHead>
                                        <TableHead className="text-right">A��es</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {formData.campos.map(field => (
                                        <TableRow key={field.id}>
                                            <TableCell className="font-semibold">{field.titulo}</TableCell>
                                            <TableCell className="capitalize text-muted-foreground">{field.tipo}</TableCell>
                                            <TableCell className="text-green-500">R$ {parseFloat(field.preco).toFixed(2)}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button variant="light" size="sm" isIconOnly onPress={() => handleEditField(field.id)}>
                                                        <IconEdit className="h-4 w-4" />
                                                    </Button>
                                                    <Button variant="light" size="sm" isIconOnly className="text-destructive hover:text-destructive" onPress={() => removeField(field.id)}>
                                                        <IconTrash className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {formData.campos.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                                                Nenhum campo adicionado.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>

                    <Button variant="bordered" className="w-full" onPress={addField}>
                        <IconPlus className="mr-2 h-4 w-4" />
                        Adicionar Novo Campo
                    </Button>
                </TabsContent>
            </Tabs>
        </div>
    );

    const renderFieldEditor = () => {
        const field = formData.campos.find(f => f.id === editingFieldId);
        if (!field) return <div>Erro: Campo n�o encontrado.</div>;

        return (
            <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
                <div className="flex items-center gap-4">
                    <Button variant="light" size="sm" isIconOnly onPress={() => setView('editor')}>
                        <IconArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Editando Campo</h1>
                        <p className="text-muted-foreground">Editando: {field.titulo}</p>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Configura��es do Campo</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label>Nome do Campo</Label>
                            <Input
                                value={field.titulo}
                                onChange={(e) => updateField(field.id, { titulo: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Pre�o (R$)</Label>
                                <Input
                                    type="number"
                                    value={field.preco}
                                    onChange={(e) => updateField(field.id, { preco: e.target.value })}
                                    step="0.01"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Tipo</Label>
                                <Select value={field.tipo} onValueChange={(v) => updateField(field.id, { tipo: v })}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="produto">Produto</SelectItem>
                                        <SelectItem value="assinatura">Assinatura</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {field.tipo === 'produto' && (
                            <div className="space-y-4 border-t pt-6">
                                <Label>Configura��o de Entrega</Label>
                                <div className="flex gap-2">
                                    {[
                                        { id: 'infinite', label: 'Infinito', icon: IconInfinity },
                                        { id: 'lines', label: 'Linhas', icon: IconList },
                                        { id: 'txt', label: 'Arquivo', icon: IconFile }
                                    ].map(t => (
                                        <Button
                                            key={t.id}
                                            variant={field.inventoryType === t.id ? "solid" : "bordered"}
                                            onPress={() => updateField(field.id, { inventoryType: t.id })}
                                        >
                                            <t.icon className="mr-2 h-4 w-4" />
                                            {t.label}
                                        </Button>
                                    ))}
                                </div>

                                {['infinite', 'lines'].includes(field.inventoryType) && (
                                    <div className="space-y-2">
                                        <Label>
                                            {field.inventoryType === 'lines' ? 'Conte�do (Linha por linha)' : 'Conte�do para Entrega (�nico)'}
                                        </Label>
                                        <Textarea
                                            rows={8}
                                            value={field.inventoryContent}
                                            onChange={(e) => updateField(field.id, { inventoryContent: e.target.value })}
                                            placeholder={field.inventoryType === 'lines' ? "Itens do estoque..." : "Conte�do..."}
                                        />
                                        {field.inventoryType === 'lines' && (
                                            <p className="text-sm text-muted-foreground">
                                                {field.inventoryContent ? field.inventoryContent.split('\n').filter(l => l.trim()).length : 0} itens detectados.
                                            </p>
                                        )}
                                    </div>
                                )}

                                {field.inventoryType === 'txt' && (
                                    <div className="space-y-4">
                                        <div
                                            className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted p-8 transition-colors hover:border-muted-foreground"
                                            onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                                            onDrop={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                const file = e.dataTransfer.files[0];
                                                if (file && file.name.endsWith('.txt')) {
                                                    const reader = new FileReader();
                                                    reader.onload = (event) => updateField(field.id, { inventoryContent: event.target.result });
                                                    reader.readAsText(file);
                                                }
                                            }}
                                            onClick={() => document.getElementById(`file-upload-${field.id}`).click()}
                                        >
                                            <input
                                                id={`file-upload-${field.id}`}
                                                type="file"
                                                accept=".txt"
                                                className="hidden"
                                                onChange={(e) => {
                                                    const file = e.target.files[0];
                                                    if (file) {
                                                        const reader = new FileReader();
                                                        reader.onload = (event) => updateField(field.id, { inventoryContent: event.target.result });
                                                        reader.readAsText(file);
                                                    }
                                                }}
                                            />
                                            <IconUpload className="mb-2 h-8 w-8 text-muted-foreground" />
                                            <p className="text-sm text-muted-foreground">Clique ou arraste um arquivo .txt</p>
                                        </div>
                                        <Textarea
                                            rows={6}
                                            value={field.inventoryContent}
                                            onChange={(e) => updateField(field.id, { inventoryContent: e.target.value })}
                                            placeholder="O conte�do do arquivo aparecer� aqui."
                                            className="font-mono text-sm"
                                        />
                                    </div>
                                )}
                            </div>
                        )}

                        {field.tipo === 'assinatura' && (
                            <div className="grid grid-cols-2 gap-4 border-t pt-6">
                                <div className="space-y-2">
                                    <Label>Ciclo</Label>
                                    <Select value={field.ciclo} onValueChange={(v) => updateField(field.id, { ciclo: v })}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Mensal">Mensal</SelectItem>
                                            <SelectItem value="Anual">Anual</SelectItem>
                                            <SelectItem value="Lifetime">Vital�cio</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Cargo (Nome)</Label>
                                    <Input
                                        value={field.roleName}
                                        onChange={(e) => updateField(field.id, { roleName: e.target.value })}
                                    />
                                </div>
                                <div className="col-span-2 space-y-2">
                                    <Label>Categoria Discord (ID/Nome)</Label>
                                    <Input
                                        value={field.discordCategory}
                                        onChange={(e) => updateField(field.id, { discordCategory: e.target.value })}
                                    />
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        );
    };

    return (
        <>
            {view === 'list' && renderList()}
            {view === 'editor' && renderEditor()}
            {view === 'field_editor' && renderFieldEditor()}
        </>
    );
};

export default ProdutosPage;
