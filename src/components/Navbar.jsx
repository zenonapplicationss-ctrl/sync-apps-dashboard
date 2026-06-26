import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
    Navbar as HeroNavbar,
    NavbarBrand,
    NavbarContent,
    NavbarItem,
    Link as HeroLink,
    Button,
    Avatar
} from "@heroui/react";
import { IconUser, IconMenu2 } from "@tabler/icons-react";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

export default function Navbar({ isDashboard }) {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const toggleMobileSidebar = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
        // Dispatch custom event for sidebar toggle
        window.dispatchEvent(new CustomEvent('toggle-sidebar'));
    };

    const iconClasses = "text-xl text-default-500 pointer-events-none shrink-0";

    return (
        <HeroNavbar
            maxWidth="full"
            position="sticky"
            shouldHideOnScroll
            className="bg-black/50 backdrop-blur-md border-b border-white/10"
            classNames={{
                wrapper: "mx-auto w-[95%] max-w-[1400px]"
            }}
        >
            <NavbarContent justify="start">
                {isDashboard && (
                    <Button
                        isIconOnly
                        size="sm"
                        variant="light"
                        className="sm:hidden text-white"
                        onPress={toggleMobileSidebar}
                    >
                        <IconMenu2 className="w-5 h-5" />
                    </Button>
                )}
                {!isDashboard && (
                    <NavbarBrand>
                        <Link to="/" className="flex items-center gap-2">
                            <img src="https://i.imgur.com/LbETIn8.png" alt="Sync Apps" className="h-8 w-auto" />
                        </Link>
                    </NavbarBrand>
                )}
            </NavbarContent>

            {!isDashboard && (
            <NavbarContent className="hidden sm:flex gap-4" justify="center">
                <NavbarItem isActive={location.pathname === '/'}>
                    <HeroLink color="foreground" as={Link} to="/">
                        Início
                    </HeroLink>
                </NavbarItem>
                <NavbarItem isActive={location.pathname === '/plans'}>
                    <HeroLink color="foreground" as={Link} to="/plans">
                        Planos
                    </HeroLink>
                </NavbarItem>
                <NavbarItem isActive={location.pathname === '/terms'}>
                    <HeroLink color="foreground" as={Link} to="/terms">
                        Termos
                    </HeroLink>
                </NavbarItem>
            </NavbarContent>
            )}

            <NavbarContent justify="end">
                {user ? (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button type="button" className="inline-flex items-center">
                                <Avatar
                                    isBordered
                                    as="span"
                                    className="transition-transform hover:scale-105"
                                    color="primary"
                                    size="sm"
                                    src={user.discordAvatar || user.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"}
                                    showFallback
                                    fallback={<IconUser className="w-4 h-4" />}
                                />
                            </button>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent
                            side="bottom"
                            align="end"
                            className="w-48 bg-[#09090B] border-[#1A1A1A] text-white shadow-md"
                        >
                            <DropdownMenuLabel className="px-2 py-1.5 text-sm font-medium text-white">
                                Olá, {user.discordUsername || user.name}
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator className="-mx-1 my-1 h-px bg-[#1A1A1A]" />

                            <DropdownMenuItem
                                className="cursor-pointer flex items-center gap-3"
                                onSelect={() => navigate('/')}
                            >
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
                                <span className="text-sm">Início</span>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                                className="cursor-pointer flex items-center gap-3"
                                onSelect={() => navigate('/plans')}
                            >
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"/></svg>
                                <span className="text-sm">Planos</span>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                                className="cursor-pointer flex items-center gap-3"
                                onSelect={() => navigate('/terms')}
                            >
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm4 18H6V4h7v5h5v11z"/></svg>
                                <span className="text-sm">Termos de Serviço</span>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                                className="cursor-pointer flex items-center gap-3"
                                onSelect={() => navigate('/my-bots')}
                            >
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
                                <span className="text-sm">Meus Bots</span>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                                className="cursor-pointer flex items-center gap-3"
                                onSelect={() => navigate('/settings')}
                            >
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>
                                <span className="text-sm">Configurações</span>
                            </DropdownMenuItem>

                            <DropdownMenuSeparator className="-mx-1 my-1 h-px bg-[#1A1A1A]" />

                            <DropdownMenuItem
                                className="cursor-pointer flex items-center gap-3 text-red-400 focus:bg-red-500/10 focus:text-red-400"
                                onSelect={handleLogout}
                            >
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M10.09 15.59L11.5 17l5-5-5-5-1.41 1.41L12.67 11H3v2h9.67l-2.58 2.59zM19 3H5c-1.11 0-2 .9-2 2v4h2V5h14v14H5v-4H3v4c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"/></svg>
                                <span className="text-sm">Sair</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                ) : (
                    <NavbarItem>
                        <Button
                            as={Link}
                            to="/login"
                            radius="lg"
                            className="bg-gradient-to-tr from-white to-zinc-200 text-black font-medium shadow-lg hover:shadow-xl hover:scale-105 transition-all text-sm px-6 border border-white/20 rounded-lg"
                            variant="solid"
                            startContent={<svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M10.09 15.59L11.5 17l5-5-5-5-1.41 1.41L12.67 11H3v2h9.67l-2.58 2.59zM19 3H5c-1.11 0-2 .9-2 2v4h2V5h14v14H5v-4H3v4c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"/></svg>}
                        >
                            Login
                        </Button>
                    </NavbarItem>
                )}
            </NavbarContent>
        </HeroNavbar>
    );
}
