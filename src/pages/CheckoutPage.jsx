import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import { Button } from "@heroui/react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, Copy, AlertCircle, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';

export default function CheckoutPage() {
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const planId = searchParams.get('planId');
    const monthId = searchParams.get('monthId');

    const [plan, setPlan] = useState(null);
    const [loading, setLoading] = useState(true);
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [paymentData, setPaymentData] = useState(null);
    const [error, setError] = useState(null);
    const [showDiscordModal, setShowDiscordModal] = useState(false);
    const [configuring, setConfiguring] = useState(false);

    // Fetch Plan Details
    useEffect(() => {
        if (!authLoading && !user) {
            navigate('/login');
            return;
        }

        if (!planId || !monthId) {
            navigate('/plans');
            return;
        }

        const fetchPlanDetails = async () => {
            try {
                const { data } = await api.get('https://syncapplications.com.br/info/plans');
                if (data.plans) {
                    const selectedPlan = data.plans.find(p => p.id === planId);
                    if (selectedPlan) {
                        const selectedOption = selectedPlan.plans.find(o => o.id === monthId);
                        if (selectedOption) {
                            setPlan({
                                ...selectedPlan,
                                option: selectedOption
                            });
                        }
                    }
                }
            } catch (err) {
                console.error("Erro ao buscar detalhes do plano:", err);
                setError("Não foi possível carregar os detalhes do plano.");
            } finally {
                setTimeout(() => setLoading(false), 500);
            }
        };

        if (user) {
            fetchPlanDetails();
        }
    }, [user, authLoading, navigate, planId, monthId]);

    // Polling de pagamento
    useEffect(() => {
        if (paymentData && paymentData.id) {
            const interval = setInterval(async () => {
                try {
                    const { data } = await api.get(`https://syncapplications.com.br/payment/${paymentData.id}/status`);
                    if (data.status === 'approved') {
                        clearInterval(interval);
                        // Show configuring modal
                        setConfiguring(true);
                        // Wait a few seconds to let the backend deploy complete, then redirect
                        setTimeout(() => {
                            navigate('/my-bots');
                        }, 5000);
                    }
                } catch (error) {
                    console.error("Erro ao verificar status:", error);
                }
            }, 3000);
            return () => clearInterval(interval);
        }
    }, [paymentData, navigate]);

    const [fullName, setFullName] = useState(user?.name || '');
    const [cpf, setCpf] = useState(user?.cpf || '');
    const [email, setEmail] = useState(user?.email || '');
    const [phone, setPhone] = useState('');
    const [coupon, setCoupon] = useState('');

    // Mask CPF
    const handleCpfChange = (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 11) value = value.slice(0, 11);
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
        setCpf(value);
    };

    
    // Update plan selection if user clicks a different duration card
    const handleSelectOption = (optionId) => {
        // Update URL params without reloading
        const newParams = new URLSearchParams(searchParams);
        newParams.set('monthId', optionId);
        navigate(`/checkout?${newParams.toString()}`, { replace: true });
    };

    const handleCheckout = async () => {
        // Check if Discord is linked
        if (!user?.discordId) {
            setShowDiscordModal(true);
            return;
        }

        if (!acceptedTerms) {
            setError("Você precisa aceitar os termos de serviço para continuar.");
            return;
        }

        if (!fullName.trim() || cpf.length < 14 || !email.trim() || !phone.trim()) {
            setError("Por favor, preencha todos os dados pessoais corretamente.");
            return;
        }

        setError(null);
        setProcessing(true);

        try {
            const { data } = await api.post('https://syncapplications.com.br/payment/create', {
                planId,
                monthId,
                fullName,
                cpf,
                email,
                phone
            });
            setPaymentData(data);
        } catch (err) {
            console.error("Erro ao criar pagamento:", err);
            setError(err.response?.data?.error || "Erro ao processar pagamento. Tente novamente.");
        } finally {
            setProcessing(false);
        }
    };

    if (loading || authLoading) {
        return (
            <div className="min-h-screen bg-black text-white selection:bg-indigo-500/30">
                <Navbar />
                <div className="container mx-auto px-4 pt-32 pb-12">
                    <div className="mb-10">
                        <Skeleton className="h-10 w-64 mb-3 rounded" />
                        <Skeleton className="h-6 w-96 rounded" />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-12 items-start">
                        {/* Left Column Skeleton */}
                        <div className="space-y-10">
                            {/* Info Plano */}
                            <section>
                                <Skeleton className="h-8 w-48 mb-2 rounded" />
                                <Skeleton className="h-20 w-full rounded" />
                            </section>

                            {/* Duracao */}
                            <section>
                                <Skeleton className="h-4 w-32 mb-4 rounded" />
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <Skeleton className="h-24 rounded-lg" />
                                    <Skeleton className="h-24 rounded-lg" />
                                    <Skeleton className="h-24 rounded-lg" />
                                </div>
                            </section>

                            {/* Dados */}
                            <section>
                                <Skeleton className="h-4 w-32 mb-4 rounded" />
                                <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        {[1, 2, 3, 4].map(i => (
                                            <div key={i} className="space-y-1.5">
                                                <Skeleton className="h-3 w-24 rounded" />
                                                <Skeleton className="h-10 w-full rounded" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* Right Column Skeleton */}
                        <div className="sticky top-32">
                            <Card className="bg-zinc-900/50 border-zinc-800 p-6 shadow-xl">
                                <Skeleton className="h-7 w-40 mb-2 rounded" />
                                <Skeleton className="h-4 w-64 mb-6 rounded" />

                                <div className="mb-6">
                                    <Skeleton className="h-4 w-20 mb-1 rounded" />
                                    <Skeleton className="h-10 w-32 rounded" />
                                </div>

                                <div className="mb-8">
                                    <Skeleton className="h-4 w-24 mb-2 rounded" />
                                    <Skeleton className="h-6 w-16 rounded" />
                                </div>

                                <Skeleton className="h-10 w-full rounded mb-6" />
                                <Skeleton className="h-12 w-full rounded-xl" />
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!plan) {
        return (
            <div className="min-h-screen bg-black text-white flex flex-col justify-center items-center gap-4">
                <h1 className="text-2xl font-bold">Plano não encontrado</h1>
                <Button onPress={() => navigate('/plans')}>Voltar para Planos</Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black text-white selection:bg-indigo-500/30">
            <Navbar />
            <div className="container mx-auto px-4 pt-32 pb-12">
                <div className="mb-10">
                    <h1 className="text-4xl font-bold mb-3">Finalizar compra</h1>
                    <p className="text-gray-400 text-lg">Antes de finalizar a compra, confira as informações do plano.</p>
                </div>

                <div className="relative overflow-hidden min-h-[600px]">
                    <div
                        className={`transition-transform duration-700 ease-in-out flex w-[200%] ${paymentData ? '-translate-x-1/2' : 'translate-x-0'}`}
                    >
                        {/* View 1: Checkout Form (Width 50% of the 200% container) */}
                        <div className={`w-1/2 px-1 transition-opacity duration-500 ${paymentData ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
                            <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-12 items-start">
                                {/* Left Column */}
                                <div className="space-y-10">
                                    
                                    {/* DURAÇÃO DO PLANO */}
                                    <section>
                                        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Duração do Plano</h2>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            {plan.plans?.map((option) => {
                                                const isSelected = option.id === monthId;
                                                return (
                                                    <div
                                                        key={option.id}
                                                        onClick={() => handleSelectOption(option.id)}
                                                        className={`cursor-pointer relative p-4 rounded-lg border transition-all duration-200 bg-zinc-900/50 flex flex-col justify-between h-24 ${isSelected
                                                            ? 'border-indigo-500 bg-zinc-900 shadow-[0_0_15px_rgba(99,102,241,0.1)]'
                                                            : 'border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900'
                                                            }`}
                                                    >
                                                        <div className="flex justify-between items-start">
                                                            <span className="font-semibold text-sm">{option.name}</span>
                                                            {/* {option.discount && (
                                                                <span className="text-[10px] font-bold bg-green-500/10 text-green-400 px-1.5 py-0.5 rounded">-{option.discount}%</span>
                                                            )} */}
                                                        </div>
                                                        <div>
                                                            <span className="text-lg font-bold text-white">R$ {option.value?.toFixed(2)}</span>
                                                            <span className="text-xs text-gray-500 ml-1">/{option.months === 1 ? 'mês' : `meses`}</span>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </section>

                                    {/* SEUS DADOS */}
                                    <section>
                                        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Seus Dados</h2>
                                        <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                                <div className="space-y-1.5">
                                                    <Label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Nome Completo</Label>
                                                    <Input
                                                        placeholder="Seu nome"
                                                        value={fullName}
                                                        onChange={(e) => setFullName(e.target.value)}
                                                        className="bg-black/40 border-zinc-800 h-10 text-sm focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all placeholder:text-zinc-700"
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Email</Label>
                                                    <Input
                                                        type="email"
                                                        placeholder="seu@email.com"
                                                        value={email}
                                                        onChange={(e) => setEmail(e.target.value)}
                                                        className="bg-black/40 border-zinc-800 h-10 text-sm focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all placeholder:text-zinc-700"
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">CPF</Label>
                                                    <Input
                                                        placeholder="000.000.000-00"
                                                        value={cpf}
                                                        onChange={handleCpfChange}
                                                        maxLength={14}
                                                        className="bg-black/40 border-zinc-800 h-10 text-sm focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all placeholder:text-zinc-700"
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Telefone</Label>
                                                    <Input
                                                        placeholder="(00) 00000-0000"
                                                        value={phone}
                                                        onChange={(e) => setPhone(e.target.value)}
                                                        className="bg-black/40 border-zinc-800 h-10 text-sm focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all placeholder:text-zinc-700"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </section>
                                </div>

                                {/* Right Column: Order Summary */}
                                <div className="sticky top-32">
                                    <Card className="bg-zinc-900/50 border-zinc-800 p-6 shadow-xl backdrop-blur-sm">
                                        <h3 className="text-xl font-bold mb-2">Resumo do pedido</h3>
                                        <p className="text-sm text-gray-400 mb-6 pb-6 border-b border-zinc-800">
                                            Verifique as informações do plano e o método de pagamento escolhido para finalizar a compra.
                                        </p>

                                        <div className="mb-6">
                                            <p className="text-sm text-gray-400 mb-1">Valor final</p>
                                            <div className="flex items-baseline gap-1">
                                                <span className="text-4xl font-bold text-white">R$ {plan.option.value?.toFixed(2)}</span>
                                                <span className="text-gray-500">/{plan.option.months === 1 ? 'mês' : 'período'}</span>
                                            </div>
                                        </div>

                                        {/* <div className="mb-8">
                                            <p className="text-sm text-gray-400 mb-2">Método de pagamento</p>
                                            <p className="font-bold text-lg">PIX</p>
                                        </div> */}

                                        <div className="mb-6">
                                            <Label className="text-xs text-gray-500 uppercase mb-2 block">Cupom de desconto</Label>
                                            <div className="flex gap-2">
                                                <Input
                                                    placeholder="Digite seu cupom"
                                                    value={coupon}
                                                    onChange={(e) => setCoupon(e.target.value)}
                                                    className="bg-zinc-950 border-zinc-800 focus:border-indigo-500"
                                                />
                                                <Button size="sm" variant="ghost" className="bg-indigo-500/10 text-indigo-400 data-[hover=true]:bg-indigo-500/20 border border-indigo-500/20 rounded-lg">
                                                    Aplicar
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="flex items-start space-x-3 mb-6">
                                            <Checkbox
                                                id="terms"
                                                checked={acceptedTerms}
                                                onCheckedChange={setAcceptedTerms}
                                                className="mt-1 border-gray-600 data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600"
                                            />
                                            <label
                                                htmlFor="terms"
                                                className="text-xs text-gray-400 leading-normal cursor-pointer"
                                            >
                                                Ao finalizar a compra, eu concordo com os <Link to="/terms" className="text-indigo-400 hover:underline">termos de serviço</Link> e a <Link to="/privacy" className="text-indigo-400 hover:underline">política de privacidade</Link>.
                                            </label>
                                        </div>

                                        {error && (
                                            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-lg flex items-start gap-3 mb-6 text-sm">
                                                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                                                <span>{error}</span>
                                            </div>
                                        )}

                                        <Button
                                            className="w-full h-11 text-lg font-bold bg-gradient-to-b from-[#5865F2] to-[#4752C4] data-[hover=true]:from-[#4752C4] data-[hover=true]:to-[#3C45A5] data-[disabled=true]:from-gray-600 data-[disabled=true]:to-gray-700 text-white rounded-xl transition-all shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
                                            onPress={handleCheckout}
                                            disabled={!plan?.option || !acceptedTerms || processing}
                                        >
                                            {processing ? (
                                                <div className="flex items-center justify-center gap-2">
                                                    <Loader2 className="h-5 w-5 animate-spin" />
                                                    <span>Processando...</span>
                                                </div>
                                            ) : (
                                                'Finalizar compra'
                                            )}
                                        </Button>
                                    </Card>
                                </div>
                            </div>
                        </div>

                        {/* View 2: Payment Success Custom View (Width 50% of the 200% container) */}
                        {/* View 2: Payment Success Custom View (Width 50% of the 200% container) */}
                        <div className={`w-1/2 px-1 transition-opacity duration-500 delay-200 ${paymentData ? 'opacity-100' : 'opacity-0'}`}>
                            {paymentData && (
                                <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-8 items-start text-left">
                                    {/* Left Column: QR Code & Payment Action (Fixed Width) */}
                                    <div className="space-y-6">
                                        <section>
                                            <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 flex flex-col items-center justify-center">
                                                <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-6 w-full text-center">Pagamento via PIX</h2>

                                                {paymentData.qr_code_base64 ? (
                                                    <div className="bg-white p-3 rounded-xl mb-6 shadow-lg inline-block">
                                                        <img
                                                            src={`${paymentData.qr_code_base64}`}
                                                            alt="QR Code PIX"
                                                            className="w-52 h-52 mix-blend-multiply"
                                                        />
                                                    </div>
                                                ) : (
                                                    <div className="bg-zinc-800/50 p-4 rounded-xl mb-6 w-52 h-52 flex items-center justify-center">
                                                        <span className="text-gray-500 text-sm">QR Code indisponível</span>
                                                    </div>
                                                )}

                                                <div className="w-full space-y-3">
                                                    <Label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide block text-left">Pix Copia e Cola</Label>
                                                    <div className="flex gap-2">
                                                        <Input
                                                            value={paymentData.copy_paste || ''}
                                                            readOnly
                                                            className="bg-black/40 border-zinc-800 text-gray-300 font-mono text-xs h-9 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50"
                                                            onFocus={(e) => e.target.select()}
                                                        />
                                                        <Button
                                                            isIconOnly
                                                            variant="bordered"
                                                            className="border-zinc-800 bg-zinc-900 overflow-hidden hover:bg-zinc-800 hover:border-zinc-700 min-w-9 w-9 h-9 transition-all rounded-lg"
                                                            onPress={() => {
                                                                navigator.clipboard.writeText(paymentData.copy_paste);
                                                                toast("Código copiado!");
                                                            }}
                                                        >
                                                            <Copy className="h-4 w-4 text-indigo-400" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        </section>
                                    </div>

                                    {/* Right Column: Payment Details Summary (Fluid Width) */}
                                    <div className="h-full">
                                        <Card className="bg-zinc-900/50 border-zinc-800 p-8 shadow-xl backdrop-blur-sm h-full flex flex-col justify-between relative overflow-hidden">
                                            <div>
                                                <div className="flex items-start gap-4 mb-8">
                                                    <div className="bg-green-500/10 h-12 w-12 rounded-full flex items-center justify-center shrink-0 ring-1 ring-green-500/20">
                                                        <Check className="h-6 w-6 text-green-500" />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-xl font-bold text-white mb-1">Pedido Criado!</h3>
                                                        <p className="text-gray-400 text-sm leading-relaxed">
                                                            Seu pedido foi gerado com sucesso. Realize o pagamento para liberar seu acesso imediato.
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="border-t border-zinc-800/60 my-6"></div>

                                                <div className="grid grid-cols-2 gap-y-6 gap-x-12">
                                                    <div className="space-y-1">
                                                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Plano Escolhido</span>
                                                        <p className="font-medium text-white text-base">{plan.name}</p>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Duração</span>
                                                        <p className="font-medium text-white text-base">
                                                            {plan.plans?.find(p => p.id === monthId)?.name}
                                                        </p>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Status</span>
                                                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 uppercase tracking-wide">
                                                            Aguardando Pagamento
                                                        </span>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Método</span>
                                                        <p className="font-medium text-white text-base">PIX</p>
                                                    </div>
                                                </div>

                                                <div className="border-t border-zinc-800/60 my-6"></div>
                                            </div>

                                            <div className="bg-zinc-950/50 border border-zinc-800/50 p-4 rounded-lg flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-2 w-2 rounded-full bg-indigo-500"></div>
                                                    <span className="text-sm font-medium text-indigo-200">Valor a pagar</span>
                                                </div>
                                                <span className="text-2xl font-bold text-white">
                                                    R$ {plan.plans?.find(p => p.id === monthId)?.value?.toFixed(2)}
                                                </span>
                                            </div>
                                        </Card>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div >
            </div >

            {/* Bot Configuration Modal */}
            <Dialog open={configuring} onOpenChange={() => { }}>
                <DialogContent className="bg-zinc-900 border-zinc-800 text-white max-w-sm" onInteractOutside={(e) => e.preventDefault()}>
                    <DialogHeader>
                        <div className="mx-auto mb-4 h-14 w-14 rounded-full bg-indigo-500/10 flex items-center justify-center animate-pulse">
                            <svg className="animate-spin h-8 w-8 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        </div>
                        <DialogTitle className="text-xl text-center">Configurando seu bot...</DialogTitle>
                        <DialogDescription className="text-center text-gray-400 mt-2">
                            Aguarde enquanto preparamos tudo para você. Isso pode levar alguns segundos.
                        </DialogDescription>
                    </DialogHeader>
                </DialogContent>
            </Dialog>

            {/* Discord Link Required Modal */}
            <Dialog open={showDiscordModal} onOpenChange={setShowDiscordModal}>
                <DialogContent className="bg-zinc-900 border-zinc-800 text-white max-w-md">
                    <DialogHeader>
                        <div className="mx-auto mb-4 h-14 w-14 rounded-full bg-yellow-500/10 flex items-center justify-center">
                            <AlertCircle className="h-7 w-7 text-yellow-500" />
                        </div>
                        <DialogTitle className="text-xl text-center">Vincule seu Discord</DialogTitle>
                        <DialogDescription className="text-center text-gray-400 mt-2">
                            Para finalizar a compra e receber acesso ao seu bot, você precisa vincular sua conta do Discord nas configurações.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="mt-6 flex flex-col gap-2 sm:flex-col">
                        <Button
                            onPress={() => navigate('/settings')}
                            className="w-full bg-indigo-600 data-[hover=true]:bg-indigo-700 text-white font-medium shadow-md rounded-lg"
                        >
                            Ir para Configurações
                        </Button>
                        <Button
                            variant="bordered"
                            onPress={() => setShowDiscordModal(false)}
                            className="w-full border-zinc-700 text-gray-300 data-[hover=true]:bg-zinc-800 hover:text-white rounded-lg"
                        >
                            Voltar
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div >
    );
}
