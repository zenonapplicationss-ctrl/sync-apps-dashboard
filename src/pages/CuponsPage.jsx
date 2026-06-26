import React, { useState, useEffect } from 'react';
import { useUnsavedChanges } from '../contexts/UnsavedChangesContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@heroui/react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { IconPlus, IconTrash, IconEdit, IconTag, IconCopy, IconArrowLeft } from "@tabler/icons-react";
import { useParams } from 'react-router-dom';
import api from '@/services/api';


const CuponsPage = () => {
    const { botId } = useParams();
    const { setIsDirty, setSaveFunc, setResetFunc } = useUnsavedChanges();
    const [view, setView] = useState('list');
    const [loading, setLoading] = useState(true);
    const [cupons, setCupons] = useState([]);

    useEffect(() => {
        if (!botId) return;

        const fetchCupons = async () => {
            try {
                setLoading(true);
                const [res] = await Promise.all([
                    api.get(`https://syncapplications.com.br/bot/${botId}/cupons`),
                    new Promise(resolve => setTimeout(resolve, 500))
                ]);
                const mapped = res.data.coupons.map((c, index) => ({
                    id: c.created_at || index,
                    codigo: c.code,
                    desconto: c.discount_value,
                    tipo: c.discount_type,
                    usos: c.uses,
                    limite: c.max_uses,
                    ativo: !c.expiration || c.expiration > Date.now() / 1000
                }));
                setCupons(mapped);
            } catch (err) {
                console.error("Erro ao buscar cupons:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchCupons();
    }, [botId]);
    const [editingCupom, setEditingCupom] = useState(null);
    const [deleteModal, setDeleteModal] = useState({ show: false, cupomId: null, cupomCodigo: '' });

    const [formData, setFormData] = useState({
        codigo: '',
        desconto: '',
        tipo: 'percentual',
        limite: '',
        ativo: true
    });

    const handleCreateNew = () => {
        setEditingCupom(null);
        setFormData({ codigo: '', desconto: '', tipo: 'percentual', limite: '', ativo: true });
        setView('editor');
    };

    const handleEdit = (cupom) => {
        setEditingCupom(cupom);
        setFormData({
            codigo: cupom.codigo,
            desconto: cupom.desconto.toString(),
            tipo: cupom.tipo,
            limite: cupom.limite ? cupom.limite.toString() : '',
            ativo: cupom.ativo
        });
        setView('editor');
    };

    const handleSave = async () => {
        const newCupom = {
            id: editingCupom ? editingCupom.id : Date.now(),
            codigo: formData.codigo,
            desconto: parseFloat(formData.desconto),
            tipo: formData.tipo,
            usos: editingCupom ? editingCupom.usos : 0,
            limite: formData.limite ? parseInt(formData.limite) : null,
            ativo: formData.ativo
        };

        let updatedList;
        if (editingCupom) {
            updatedList = cupons.map(c => c.id === editingCupom.id ? newCupom : c);
        } else {
            updatedList = [...cupons, newCupom];
        }

        try {
            await api.post(`https://syncapplications.com.br/bot/${botId}/cupons`, { coupons: updatedList });
            setCupons(updatedList);
            setIsDirty(false);
            setView('list');
        } catch (err) {
            console.error("Erro ao salvar cupom:", err);
            // Poderia mostrar um toast aqui
        }
    };

    useEffect(() => {
        if (view !== 'editor') return;

        const initialCodigo = editingCupom ? editingCupom.codigo : '';
        const initialDesconto = editingCupom ? editingCupom.desconto.toString() : '';
        const initialTipo = editingCupom ? editingCupom.tipo : 'percentual';
        const initialLimite = editingCupom && editingCupom.limite ? editingCupom.limite.toString() : '';
        const initialAtivo = editingCupom ? editingCupom.ativo : true;

        const hasChanges = formData.codigo !== initialCodigo ||
            formData.desconto !== initialDesconto ||
            formData.tipo !== initialTipo ||
            formData.limite !== initialLimite ||
            formData.ativo !== initialAtivo;

        setIsDirty(hasChanges);

        if (hasChanges) {
            setSaveFunc(() => handleSave);
            setResetFunc(() => () => {
                if (editingCupom) {
                    setFormData({
                        codigo: editingCupom.codigo,
                        desconto: editingCupom.desconto.toString(),
                        tipo: editingCupom.tipo,
                        limite: editingCupom.limite ? editingCupom.limite.toString() : '',
                        ativo: editingCupom.ativo
                    });
                } else {
                    setFormData({ codigo: '', desconto: '', tipo: 'percentual', limite: '', ativo: true });
                }
                setIsDirty(false);
            });
        }
    }, [formData, editingCupom, view, setIsDirty, setSaveFunc, setResetFunc]);

    const handleDelete = (id) => {
        const cupom = cupons.find(c => c.id === id);
        setDeleteModal({ show: true, cupomId: id, cupomCodigo: cupom.codigo });
    };

    const confirmDelete = async () => {
        const updatedList = cupons.filter(c => c.id !== deleteModal.cupomId);
        try {
            await api.post(`https://syncapplications.com.br/bot/${botId}/cupons`, { coupons: updatedList });
            setCupons(updatedList);
            setDeleteModal({ show: false, cupomId: null, cupomCodigo: '' });
        } catch (err) {
            console.error("Erro ao excluir cupom:", err);
        }
    };

    const toggleAtivo = async (id) => {
        const updatedList = cupons.map(c => c.id === id ? { ...c, ativo: !c.ativo } : c);
        try {
            await api.post(`https://syncapplications.com.br/bot/${botId}/cupons`, { coupons: updatedList });
            setCupons(updatedList);
        } catch (err) {
            console.error("Erro ao alterar status do cupom:", err);
        }
    };

    const copiarCodigo = (codigo) => {
        navigator.clipboard.writeText(codigo);
    };

    if (loading) {
        return (
            <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <Skeleton className="h-6 w-24 rounded" />
                        <Skeleton className="h-4 w-56 rounded mt-2" />
                    </div>
                    <Skeleton className="h-10 w-32 rounded" />
                </div>
                <Card>
                    <CardContent className="p-0">
                        <div className="p-4 space-y-3">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="flex items-center gap-4">
                                    <Skeleton className="h-10 w-10 rounded-lg" />
                                    <Skeleton className="h-5 w-28 rounded" />
                                    <Skeleton className="h-5 w-20 rounded" />
                                    <Skeleton className="h-5 w-16 rounded" />
                                    <Skeleton className="h-6 w-16 rounded-full" />
                                    <Skeleton className="h-8 w-20 rounded ml-auto" />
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
                    <h1 className="text-lg font-semibold tracking-tight">Cupons</h1>
                    <p className="text-muted-foreground">Gerencie cupons de desconto da sua loja.</p>
                </div>
                <Button variant="bordered" onPress={handleCreateNew}>
                    <IconPlus className="mr-2 h-4 w-4" />
                    Novo Cupom
                </Button>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[200px]">Código</TableHead>
                                <TableHead>Desconto</TableHead>
                                <TableHead>Uso</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="w-[100px]">Ações</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {cupons.map(cupom => (
                                <TableRow key={cupom.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                                                <IconTag className="h-5 w-5 text-muted-foreground" />
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold">{cupom.codigo}</span>
                                                <Button
                                                    variant="light"
                                                    size="sm"
                                                    isIconOnly
                                                    className="h-6 w-6"
                                                    onPress={() => copiarCodigo(cupom.codigo)}
                                                >
                                                    <IconCopy className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span className="font-semibold text-green-500">
                                            {cupom.tipo === 'percentual' ? `${cupom.desconto}%` : `R$ ${cupom.desconto.toFixed(2)}`}
                                        </span>
                                        <span className="ml-2 text-xs text-muted-foreground">
                                            ({cupom.tipo})
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">
                                        {cupom.usos}/{cupom.limite || '∞'}
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={cupom.ativo ? "default" : "secondary"}
                                            className={cupom.ativo ? "bg-green-500/10 text-green-500 hover:bg-green-500/20" : "bg-red-500/10 text-red-500 hover:bg-red-500/20"}
                                            onClick={() => toggleAtivo(cupom.id)}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            {cupom.ativo ? 'Ativo' : 'Inativo'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="light" size="sm" isIconOnly onPress={() => handleEdit(cupom)}>
                                                <IconEdit className="h-4 w-4" />
                                            </Button>
                                            <Button variant="light" size="sm" isIconOnly className="text-destructive hover:text-destructive" onPress={() => handleDelete(cupom.id)}>
                                                <IconTrash className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {cupons.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                        Nenhum cupom criado.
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
                <h1 className="text-2xl font-bold tracking-tight">
                    {editingCupom ? 'Editar Cupom' : 'Novo Cupom'}
                </h1>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Informações do Cupom</CardTitle>
                    <CardDescription>Configure os detalhes do cupom de desconto.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="codigo">Código do Cupom</Label>
                        <Input
                            id="codigo"
                            value={formData.codigo}
                            onChange={(e) => setFormData({ ...formData, codigo: e.target.value.toUpperCase() })}
                            placeholder="Ex: PROMO50"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Tipo de Desconto</Label>
                            <Select value={formData.tipo} onValueChange={(value) => setFormData({ ...formData, tipo: value })}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="percentual">Percentual (%)</SelectItem>
                                    <SelectItem value="fixo">Valor Fixo (R$)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="desconto">
                                Valor do Desconto {formData.tipo === 'percentual' ? '(%)' : '(R$)'}
                            </Label>
                            <Input
                                id="desconto"
                                type="number"
                                value={formData.desconto}
                                onChange={(e) => setFormData({ ...formData, desconto: e.target.value })}
                                placeholder={formData.tipo === 'percentual' ? '50' : '10.00'}
                                step={formData.tipo === 'percentual' ? '1' : '0.01'}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="limite">Limite de Usos (Opcional)</Label>
                        <Input
                            id="limite"
                            type="number"
                            value={formData.limite}
                            onChange={(e) => setFormData({ ...formData, limite: e.target.value })}
                            placeholder="Deixe vazio para ilimitado"
                        />
                    </div>

                    <div className="flex items-center space-x-2">
                        <Switch
                            id="ativo"
                            checked={formData.ativo}
                            onCheckedChange={(checked) => setFormData({ ...formData, ativo: checked })}
                        />
                        <Label htmlFor="ativo">Cupom ativo</Label>
                    </div>
                </CardContent>
            </Card>
        </div>
    );

    return (
        <>
            {view === 'list' ? renderList() : renderEditor()}

            <Dialog open={deleteModal.show} onOpenChange={(open) => !open && setDeleteModal({ show: false, cupomId: null, cupomCodigo: '' })}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Excluir Cupom</DialogTitle>
                        <DialogDescription>
                            Tem certeza que deseja excluir o cupom <strong>"{deleteModal.cupomCodigo}"</strong>? Esta ação não pode ser desfeita.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="bordered" onPress={() => setDeleteModal({ show: false, cupomId: null, cupomCodigo: '' })}>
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

export default CuponsPage;
