import React, { useState, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { Button } from "@heroui/react";
import { Card } from '@/components/ui/card';
import { IconCheck, IconArrowLeft, IconLoader2, IconAlertCircle, IconWallet, IconGift, IconMail } from '@tabler/icons-react';
import { Skeleton } from '@/components/ui/skeleton';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

export default function UserSettingsPage() {
    const { user, loading, checkAuth } = useAuth();
    const navigate = useNavigate();

    const [pageLoading, setPageLoading] = React.useState(true);

    // PIX State
    const [pixKey, setPixKey] = useState(user?.pixKey || '');
    const [pixLoading, setPixLoading] = useState(false);
    const [pixError, setPixError] = useState('');
    const [pixData, setPixData] = useState(null);
    const [pixSaving, setPixSaving] = useState(false);
    const [savedPixData, setSavedPixData] = useState(null); // Data for already saved PIX key

    // Gift Redemption State
    const [giftCode, setGiftCode] = useState('');
    const [giftLoading, setGiftLoading] = useState(false);
    const [giftError, setGiftError] = useState('');
    const [giftData, setGiftData] = useState(null);
    const [giftRedeeming, setGiftRedeeming] = useState(false);

    React.useEffect(() => {
        if (!loading) {
            const timer = setTimeout(() => setPageLoading(false), 500);
            return () => clearTimeout(timer);
        }
    }, [loading]);

    // Auto-load saved PIX key details
    React.useEffect(() => {
        if (user?.pixKey && !savedPixData) {
            setPixKey(user.pixKey);
            // Fetch details for saved key
            const fetchSavedPix = async () => {
                try {
                    const backendUrl = import.meta.env.VITE_API_URL || 'https://syncapplications.com.br';
                    const response = await api.get(`${backendUrl}/user/profile/pix/verify?key=${encodeURIComponent(user.pixKey)}`);
                    if (response.data.sucesso) {
                        setSavedPixData(response.data);
                    }
                } catch (err) {
                    console.error('Erro ao carregar dados do PIX salvo:', err);
                }
            };
            fetchSavedPix();
        }
    }, [user?.pixKey]);

    const handleDiscordLink = async () => {
        try {
            const backendUrl = 'https://syncapplications.com.br';
            const response = await fetch(`${backendUrl}/auth/login`, { credentials: 'include' });
            const json = await response.json();
            if (json.authUrl) {
                window.location.href = json.authUrl;
            }
        } catch (error) {
            console.error('Erro ao iniciar OAuth:', error);
        }
    };

    const handleVerifyPix = useCallback(async () => {
        if (!pixKey.trim()) {
            setPixError('Digite uma chave PIX válida.');
            return;
        }
        setPixLoading(true);
        setPixError('');
        setPixData(null);

        try {
            const backendUrl = 'https://syncapplications.com.br';
            const response = await api.get(`${backendUrl}/user/profile/pix/verify?key=${encodeURIComponent(pixKey.trim())}`);
            const data = response.data;

            if (data.sucesso) {
                setPixData(data);
            } else {
                setPixError(data.mensagem || 'Chave PIX não encontrada.');
            }
        } catch (err) {
            console.error('Erro ao verificar PIX:', err);
            setPixError('Não foi possível verificar a chave PIX.');
        } finally {
            setPixLoading(false);
        }
    }, [pixKey]);

    // Validate gift code
    const validateGiftCode = useCallback(async (code) => {
        if (!code.trim()) {
            setGiftError('Digite um código de gift');
            return null;
        }
        
        setGiftLoading(true);
        setGiftError('');
        setGiftData(null);

        try {
            const backendUrl = import.meta.env.VITE_API_URL || 'https://syncapplications.com.br';
            const response = await api.post(`${backendUrl}/gifts/validate`, { code: code.trim().toUpperCase() });
            
            if (response.data.success && response.data.valid) {
                setGiftData(response.data.data);
                return response.data.data;
            } else {
                setGiftError(response.data.message || 'Código de gift inválido');
                return null;
            }
        } catch (err) {
            console.error('Erro ao validar gift:', err);
            setGiftError(err.response?.data?.message || 'Erro ao validar o código de gift');
            return null;
        } finally {
            setGiftLoading(false);
        }
    }, []);

    // Redeem gift code
    const redeemGift = useCallback(async () => {
        if (!giftData || giftRedeeming) return;
        
        setGiftRedeeming(true);
        setGiftError('');

        try {
            const backendUrl = import.meta.env.VITE_API_URL || 'https://syncapplications.com.br';
            const response = await api.post(`${backendUrl}/gifts/redeem`, { 
                code: giftCode.trim().toUpperCase() 
            });

            if (response.data.success) {
                // Update UI to show success
                setGiftData(prev => ({
                    ...prev,
                    isRedeemed: true,
                    expiresAt: response.data.data?.expiresAt || prev.expiresAt
                }));
                
                // Refresh user data to show updated bot list
                await checkAuth();
                
                return true;
            } else {
                setGiftError(response.data.message || 'Erro ao resgatar o gift');
                return false;
            }
        } catch (err) {
            console.error('Erro ao resgatar gift:', err);
            setGiftError(err.response?.data?.message || 'Erro ao resgatar o gift');
            return false;
        } finally {
            setGiftRedeeming(false);
        }
    }, [giftCode, giftData, giftRedeeming, checkAuth]);

    const handleGiftCodeChange = (e) => {
        const value = e.target.value.toUpperCase();
        setGiftCode(value);
        
        // Auto-validate when code is 16 characters (4 groups of 4)
        if (value.replace(/[^A-Z0-9]/g, '').length === 16) {
            validateGiftCode(value);
        } else if (giftData) {
            // Clear validation if code is modified
            setGiftData(null);
        }
    };

    const handleSavePix = useCallback(async () => {
        if (!pixData) return;
        setPixSaving(true);

        try {
            const backendUrl = import.meta.env.VITE_API_URL || 'https://syncapplications.com.br';
            await api.patch(`${backendUrl}/user/profile`, { pixKey: pixKey.trim() });
            await checkAuth(); // Refresh user data
            setPixData(null); // Close confirmation panel
        } catch (err) {
            console.error('Erro ao salvar chave PIX:', err);
            setPixError('Erro ao salvar. Tente novamente.');
        } finally {
            setPixSaving(false);
        }
    }, [pixData, pixKey, checkAuth]);

    if (loading || pageLoading) {
        return (
            <div className="min-h-screen bg-black text-white">
                <Navbar />
                <div className="container mx-auto px-4 pt-32 pb-12">
                    <Skeleton className="h-4 w-20 mb-8 rounded" />
                    <Skeleton className="h-8 w-64 mb-2 rounded" />
                    <Skeleton className="h-4 w-96 mb-8 rounded" />

                    {/* Discord Integration Card Skeleton */}
                    <Card className="bg-zinc-900/50 border-zinc-800 p-6 mb-6">
                        <div className="flex items-start justify-between">
                            <div className="flex items-start gap-4">
                                <Skeleton className="h-12 w-12 rounded-full" />
                                <div className="space-y-2">
                                    <Skeleton className="h-5 w-24 rounded" />
                                    <Skeleton className="h-4 w-48 rounded" />
                                </div>
                            </div>
                            <Skeleton className="h-10 w-32 rounded" />
                        </div>
                    </Card>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* User Info Card Skeleton */}
                        <Card className="bg-zinc-900/50 border-zinc-800 p-6">
                            <Skeleton className="h-6 w-48 mb-6 rounded" />
                            <div className="space-y-4">
                                <div className="flex justify-between items-center py-2 border-b border-zinc-800 last:border-0">
                                    <Skeleton className="h-4 w-16 rounded" />
                                    <Skeleton className="h-4 w-32 rounded" />
                                </div>
                            </div>
                        </Card>

                        {/* SyncWallet Skeleton */}
                        <Card className="bg-zinc-900/50 border-zinc-800 p-6">
                            <Skeleton className="h-6 w-32 mb-4 rounded" />
                            <Skeleton className="h-10 w-full rounded" />
                        </Card>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-black text-white">
            <Navbar />
            <div className="container mx-auto px-4 pt-32 pb-12">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8"
                >
                    <IconArrowLeft className="h-4 w-4" />
                    <span className="text-sm">Voltar</span>
                </button>

                <h1 className="text-3xl font-bold mb-2">Configurações da Conta</h1>
                <p className="text-gray-400 mb-8">Gerencie suas integrações e informações de conta.</p>

                {/* Discord Integration Card - Full Width */}
                <Card className="bg-zinc-900/50 border-zinc-800 p-6 mb-6">
                    <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                            <div className={`h-12 w-12 rounded-full flex items-center justify-center overflow-hidden ${user.discordId ? 'bg-[#5865F2]' : 'bg-zinc-800'}`}>
                                {user.discordId && user.discordAvatar && !user.discordAvatar.includes('iconify') ? (
                                    <img
                                        src={user.discordAvatar}
                                        alt="Discord Avatar"
                                        className="h-12 w-12 object-cover"
                                    />
                                ) : (
                                    <img
                                        src="https://assets-global.website-files.com/6257adef93867e50d84d30e2/636e0a6cc3c481a15a141738_icon_clyde_white_RGB.png"
                                        alt="Discord"
                                        className="h-7 w-7 object-contain"
                                    />
                                )}
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold mb-1">Discord</h3>
                                {user.discordId ? (
                                    <div className="flex items-center gap-2 text-green-400">
                                        <IconCheck className="h-4 w-4" />
                                        <span className="text-sm">Conta vinculada</span>
                                    </div>
                                ) : (
                                    <p className="text-gray-400 text-sm">
                                        Vincule sua conta do Discord para receber acesso aos bots após a compra.
                                    </p>
                                )}
                            </div>
                        </div>

                        {user.discordId ? (
                            <div className="flex items-center gap-3">
                                <div className="text-right">
                                    <p className="font-medium">{user.discordUsername || 'Usuário Discord'}</p>
                                    <p className="text-xs text-gray-500">ID: {user.discordId}</p>
                                </div>
                            </div>
                        ) : (
                            <Button
                                onPress={handleDiscordLink}
                                className="bg-[#5865F2] data-[hover=true]:bg-[#4752C4] text-white font-semibold"
                            >
                                Vincular Discord
                            </Button>
                        )}
                    </div>
                </Card>

                {/* Email and Gift Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Email Info Card */}
                    <Card className="bg-zinc-900/50 border-zinc-800 p-6 h-fit">
                        <div className="flex items-center gap-3 mb-4">
                            <h3 className="text-lg font-semibold">Informações da Conta</h3>
                            <p className="text-sm text-gray-400">Informações da sua conta</p>
                        </div>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center py-2">
                                <span className="text-gray-400">Email</span>
                                <span className="font-medium">{user.email}</span>
                            </div>
                        </div>
                    </Card>

                    {/* Gift Redemption Card */}
                    <Card className="bg-zinc-900/50 border-zinc-800 p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div>
                                <h3 className="text-lg font-semibold">Resgatar Gift</h3>
                                <p className="text-sm text-gray-400">Resgate um código promocional</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={giftCode}
                                    onChange={handleGiftCodeChange}
                                    placeholder="Digite o código do gift"
                                    className="flex-1 h-10 bg-zinc-800 border border-zinc-700 rounded-md px-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#5865F2]/50 focus:border-[#5865F2]"
                                    disabled={giftRedeeming}
                                />
                                {/* <Button
                                    onPress={() => giftData ? redeemGift() : validateGiftCode(giftCode)}
                                    isDisabled={!giftCode.trim() || giftLoading}
                                    isLoading={giftLoading || giftRedeeming}
                                    spinner={<IconLoader2 className="h-4 w-4 animate-spin" />}
                                    className="h-10 px-4 bg-[#5865F2] hover:bg-[#4752C4] text-white font-medium disabled:opacity-50 disabled:pointer-events-none rounded-md"
                                >
                                    {giftData ? 'Resgatar' : 'Validar'}
                                </Button> */}
                            </div>

                            {giftError && (
                                <div className="flex items-center gap-2 text-red-400 text-sm">
                                    <IconAlertCircle className="h-4 w-4 flex-shrink-0" />
                                    <span>{giftError}</span>
                                </div>
                            )}

                            {giftData && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="overflow-hidden"
                                >
                                    <div className={`mt-4 p-4 rounded-lg ${giftData.isRedeemed ? 'bg-green-900/30 border border-green-800' : 'bg-zinc-800/50 border border-zinc-700'}`}>
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h4 className="font-medium text-white">{giftData.planName}</h4>
                                                <p className="text-sm text-gray-300">
                                                    {giftData.months} {giftData.months > 1 ? 'meses' : 'mês'} de assinatura
                                                </p>
                                                {giftData.description && (
                                                    <p className="text-xs text-gray-400 mt-1">{giftData.description}</p>
                                                )}
                                                {giftData.expiresAt && !giftData.isRedeemed && (
                                                    <p className="text-xs text-amber-400 mt-1">
                                                        Expira em: {new Date(giftData.expiresAt).toLocaleDateString()}
                                                    </p>
                                                )}
                                            </div>
                                            {giftData.isRedeemed ? (
                                                <div className="flex items-center gap-1 text-green-400 text-sm">
                                                    <IconCheck className="h-4 w-4" />
                                                    <span>Resgatado!</span>
                                                </div>
                                            ) : (
                                                <Button
                                                    onPress={redeemGift}
                                                    isLoading={giftRedeeming}
                                                    spinner={<IconLoader2 className="h-4 w-4 animate-spin" />}
                                                    className="bg-[#5865F2] hover:bg-[#4752C4] text-white text-sm h-8 px-3 rounded-md border-2 border-[#5865F2]"
                                                >
                                                    Resgatar Agora
                                                </Button>
                                            )}
                                        </div>
                                        {giftData.isRedeemed && giftData.expiresAt && (
                                            <p className="text-xs text-green-300 mt-2">
                                                Válido até: {new Date(giftData.expiresAt).toLocaleDateString()}
                                            </p>
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
