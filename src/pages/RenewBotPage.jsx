import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import { Button } from "@heroui/react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Copy, AlertCircle, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export default function RenewBotPage() {
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const { botId } = useParams();

    const [botData, setBotData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [paymentData, setPaymentData] = useState(null);
    const [error, setError] = useState(null);
    const [showDiscordModal, setShowDiscordModal] = useState(false);
    const [configuring, setConfiguring] = useState(false);
    const [selectedOption, setSelectedOption] = useState(null);

    // Form data
    const [fullName, setFullName] = useState(user?.name || '');
    const [cpf, setCpf] = useState(user?.cpf || '');
    const [email, setEmail] = useState(user?.email || '');
    const [phone, setPhone] = useState('');

    // Mask CPF
    const handleCpfChange = (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 11) value = value.slice(0, 11);
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
        setCpf(value);
    };

    // Fetch Bot Details
    useEffect(() => {
        if (!authLoading && !user) {
            navigate('/login');
            return;
        }

        if (!botId) {
            navigate('/my-bots');
            return;
        }

        const fetchBotDetails = async () => {
            try {
                const response = await api.get(`/user/renew/${botId}`);
                if (response.data.success) {
                    setBotData(response.data.bot);
                    // Seleciona a opção de 1 mês por padrão
                    const oneMonthOption = response.data.bot.plan.plans.find(p => p.months === 1);
                    if (oneMonthOption) {
                        setSelectedOption(oneMonthOption.id);
                    }
                }
            } catch (err) {
                console.error("Erro ao buscar detalhes do bot:", err);
                setError("Não foi possível carregar os detalhes do bot.");
            } finally {
                setTimeout(() => setLoading(false), 500);
            }
        };

        if (user) {
            fetchBotDetails();
        }
    }, [user, authLoading, navigate, botId]);

    // Update plan selection if user clicks a different duration card
    const handleSelectOption = (optionId) => {
        setSelectedOption(optionId);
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
            const { data } = await api.post(`/user/renew/${botId}`, {
                planOptionId: selectedOption,
                fullName,
                cpf,
                email,
                phone
            });
            setPaymentData({
                ...data.renewal,
                id: data.renewal.paymentId,
                qr_code_base64: data.renewal.qr_code_base64,
                copy_paste: data.renewal.copy_paste
            });
        } catch (err) {
            console.error("Erro ao criar renovação:", err);
            setError(err.response?.data?.error || "Erro ao processar renovação. Tente novamente.");
        } finally {
            setProcessing(false);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString("pt-BR", {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    const selectedPlanOption = botData?.plan?.plans?.find(p => p.id === selectedOption);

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
                            {/* Info Bot */}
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

    return (
        <div className="min-h-screen bg-black text-white selection:bg-indigo-500/30">
            <Navbar />
            <div className="container mx-auto px-4 pt-32 pb-12">
                <div className="mb-10">
                    <h1 className="text-4xl font-bold mb-3">Renovar Bot</h1>
                    <p className="text-gray-400 text-lg">Antes de finalizar a renovação, confira as informações do bot.</p>
                </div>

                <div className="relative overflow-hidden min-h-[600px]">
                    <div
                        className={`transition-transform duration-700 ease-in-out flex w-[200%] ${paymentData ? '-translate-x-1/2' : 'translate-x-0'}`}
                    >
                        {/* View 1: Renewal Form */}
                        <div className={`w-1/2 px-1 transition-opacity duration-500 ${paymentData ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
                            <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-12 items-start">
                                {/* Left Column */}
                                <div className="space-y-10">
                                    {/* INFORMAÇÕES DO BOT */}
                                    <section>
                                        <div className="p-0">
                                            {/* <h3 className="text-2xl font-bold mb-2">{botData.name}</h3> */}
                                            <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 mb-4">
                                                <div className="flex items-center gap-3 mb-4">
                                                    <img
                                                        src={botData.avatar}
                                                        alt={botData.name}
                                                        className="w-12 h-12 rounded-lg border border-zinc-700"
                                                    />
                                                    <div>
                                                        <h4 className="font-semibold text-white">{botData.name}</h4>
                                                        <Badge variant="outline" className="bg-zinc-800 text-zinc-300 border-zinc-700">
                                                            {botData.plan.name}
                                                        </Badge>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div className="space-y-1">
                                                        <Label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Data de Expiração</Label>
                                                        <p className="text-white font-medium">
                                                            {formatDate(botData.expiresAt)}
                                                        </p>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Tempo Restante</Label>
                                                        <p className={`font-medium ${
                                                            botData.isExpired ? 'text-red-500' : 
                                                            botData.daysRemaining <= 7 ? 'text-yellow-500' : 
                                                            'text-green-500'
                                                        }`}>
                                                            {botData.isExpired ? 'Expirado' : 
                                                             botData.daysRemaining === 1 ? `${botData.daysRemaining} dia` : 
                                                             `${botData.daysRemaining} dias`}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                            {/* <p className="text-gray-400 leading-relaxed">
                                                {botData.plan.description || "Estenda o tempo de uso do seu bot e continue aproveitando todos os recursos disponíveis."}
                                            </p> */}
                                        </div>
                                    </section>

                                    {/* DURAÇÃO DO PLANO */}
                                    <section>
                                        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Duração da Renovação</h2>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            {botData.plan.plans?.map((option) => {
                                                const isSelected = option.id === selectedOption;
                                                return (
                                                    <div
                                                        key={option.id}
                                                        onClick={() => handleSelectOption(option.id)}
                                                        className={`cursor-pointer relative p-4 rounded-lg border transition-all duration-200 bg-zinc-900/50 flex flex-col justify-between h-24 ${isSelected
                                                            ? 'border-[#5865F2] bg-zinc-900 shadow-[0_0_15px_rgba(88,101,242,0.1)]'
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
                                                        className="bg-black/40 border-zinc-800 h-10 text-sm focus:border-[#5865F2]/50 focus:ring-1 focus:ring-[#5865F2]/50 transition-all placeholder:text-zinc-700"
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Email</Label>
                                                    <Input
                                                        type="email"
                                                        placeholder="seu@email.com"
                                                        value={email}
                                                        onChange={(e) => setEmail(e.target.value)}
                                                        className="bg-black/40 border-zinc-800 h-10 text-sm focus:border-[#5865F2]/50 focus:ring-1 focus:ring-[#5865F2]/50 transition-all placeholder:text-zinc-700"
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">CPF</Label>
                                                    <Input
                                                        placeholder="000.000.000-00"
                                                        value={cpf}
                                                        onChange={handleCpfChange}
                                                        maxLength={14}
                                                        className="bg-black/40 border-zinc-800 h-10 text-sm focus:border-[#5865F2]/50 focus:ring-1 focus:ring-[#5865F2]/50 transition-all placeholder:text-zinc-700"
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Telefone</Label>
                                                    <Input
                                                        placeholder="(00) 00000-0000"
                                                        value={phone}
                                                        onChange={(e) => setPhone(e.target.value)}
                                                        className="bg-black/40 border-zinc-800 h-10 text-sm focus:border-[#5865F2]/50 focus:ring-1 focus:ring-[#5865F2]/50 transition-all placeholder:text-zinc-700"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </section>

                                </div>

                                {/* Right Column: Order Summary */}
                                <div className="sticky top-32">
                                    <Card className="bg-zinc-900/50 border-zinc-800 p-6 shadow-xl backdrop-blur-sm">
                                        <h3 className="text-xl font-bold mb-2">Resumo da Renovação</h3>
                                        <p className="text-sm text-gray-400 mb-6 pb-6 border-b border-zinc-800">
                                            Verifique as informações do bot e o método de pagamento escolhido para finalizar a renovação.
                                        </p>

                                        <div className="mb-6">
                                            <p className="text-sm text-gray-400 mb-1">Valor final</p>
                                            <div className="flex items-baseline gap-1">
                                                <span className="text-4xl font-bold text-white">R$ {selectedPlanOption?.value?.toFixed(2)}</span>
                                                <span className="text-gray-500">/{selectedPlanOption?.months === 1 ? 'mês' : 'período'}</span>
                                            </div>
                                        </div>

                                        {/* <div className="mb-6">
                                            <p className="text-sm text-gray-400 mb-2">Método de pagamento</p>
                                            <p className="font-bold text-lg">PIX</p>
                                        </div> */}

                                        <div className="mb-6">
                                            <Label className="text-xs text-gray-500 uppercase mb-2 block">Cupom de desconto</Label>
                                            <div className="flex gap-2">
                                                <Input
                                                    placeholder="Digite seu cupom"
                                                    className="bg-zinc-950 border-zinc-800 focus:border-[#5865F2]"
                                                />
                                                <Button size="sm" variant="ghost" className="bg-[#5865F2]/10 text-[#5865F2] data-[hover=true]:bg-[#5865F2]/20 border border-[#5865F2]/20 rounded-lg">
                                                    Aplicar
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="flex items-start space-x-3 mb-6">
                                            <Checkbox
                                                id="terms"
                                                checked={acceptedTerms}
                                                onCheckedChange={setAcceptedTerms}
                                                className="mt-1 border-gray-600 data-[state=checked]:bg-[#5865F2] data-[state=checked]:border-[#5865F2]"
                                            />
                                            <label
                                                htmlFor="terms"
                                                className="text-xs text-gray-400 leading-normal cursor-pointer"
                                            >
                                                Ao finalizar a renovação, eu concordo com os <Link to="/terms" className="text-[#5865F2] hover:underline">termos de serviço</Link> e a <Link to="/privacy" className="text-[#5865F2] hover:underline">política de privacidade</Link>.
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
                                            disabled={!selectedOption || !acceptedTerms || processing}
                                        >
                                            {processing ? (
                                                <div className="flex items-center justify-center gap-2">
                                                    <Loader2 className="h-5 w-5 animate-spin" />
                                                    <span>Processando...</span>
                                                </div>
                                            ) : (
                                                'Renovar Agora'
                                            )}
                                        </Button>
                                    </Card>
                                </div>
                            </div>
                        </div>

                        {/* View 2: Payment Success */}
                        <div className={`w-1/2 px-1 transition-opacity duration-500 delay-200 ${paymentData ? 'opacity-100' : 'opacity-0'}`}>
                            {paymentData && (
                                <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-8 items-start text-left">
                                    {/* Left Column: QR Code */}
                                    <div className="space-y-6">
                                        <section>
                                            <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 flex flex-col items-center justify-center">
                                                <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-6 w-full text-center">Pagamento via PIX</h2>

                                                <div className="bg-white p-3 rounded-xl mb-6 shadow-lg inline-block">
                                                    {paymentData.qr_code_base64 ? (
                                                        <img 
                                                            src={`${paymentData.qr_code_base64}`}
                                                            alt="QR Code PIX"
                                                            className="w-52 h-52"
                                                        />
                                                    ) : (
                                                        <div className="w-52 h-52 bg-gray-200 flex items-center justify-center">
                                                            <span className="text-gray-500 text-sm">QR Code</span>
                                                        </div>
                                                    )}
                                                </div>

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
                                                            <Copy className="h-4 w-4 text-[#5865F2]" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        </section>
                                    </div>

                                    {/* Right Column: Payment Details */}
                                    <div className="h-full">
                                        <Card className="bg-zinc-900/50 border-zinc-800 p-8 shadow-xl backdrop-blur-sm h-full flex flex-col justify-between relative overflow-hidden">
                                            <div>
                                                <div className="flex items-start gap-4 mb-8">
                                                    <div className="bg-green-500/10 h-12 w-12 rounded-full flex items-center justify-center shrink-0 ring-1 ring-green-500/20">
                                                        <Check className="h-6 w-6 text-green-500" />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-xl font-bold text-white mb-1">Renovação Iniciada!</h3>
                                                        <p className="text-gray-400 text-sm leading-relaxed">
                                                            Sua renovação foi gerada com sucesso. Realize o pagamento para confirmar a extensão do seu bot.
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="border-t border-zinc-800/60 my-6"></div>

                                                <div className="grid grid-cols-2 gap-y-6 gap-x-12">
                                                    <div className="space-y-1">
                                                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Bot</span>
                                                        <p className="font-medium text-white text-base">{botData.name}</p>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Plano</span>
                                                        <p className="font-medium text-white text-base">{botData.plan.name}</p>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Duração</span>
                                                        <p className="font-medium text-white text-base">
                                                            {selectedPlanOption?.name}
                                                        </p>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Status</span>
                                                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 uppercase tracking-wide">
                                                            Aguardando Pagamento
                                                        </span>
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
                                                    R$ {selectedPlanOption?.value?.toFixed(2)}
                                                </span>
                                            </div>
                                        </Card>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
