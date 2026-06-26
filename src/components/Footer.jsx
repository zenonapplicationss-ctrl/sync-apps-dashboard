import React from 'react';
import { motion } from 'framer-motion';

const Footer = () => {
    return (
        <motion.footer
            className="py-8 mt-16 text-gray-400 text-sm border-t border-white/5"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            viewport={{ once: true }}
        >
            <div className="container mx-auto px-4">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-8">
                    {/* Left Side - Logo & Copyright */}
                    <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-4">
                            <img 
                                src="https://i.imgur.com/LbETIn8.png" 
                                alt="SyncApps Logo" 
                                className="h-8 w-auto"
                            />
                            {/* <div className="flex items-center gap-2 text-gray-500 text-xs">
                                <span className="flex items-center gap-1 cursor-pointer hover:text-white transition-colors">
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M3 20.5v-17c0-.83.67-1.5 1.5-1.5h15c.83 0 1.5.67 1.5 1.5v17c0 .83-.67 1.5-1.5 1.5h-15c-.83 0-1.5-.67-1.5-1.5zm10-9.5l5 3-5 3v-6zm-5-5v12h2v-12h-2z"/></svg>
                                </span>
                                <span className="cursor-pointer hover:text-white transition-colors">Baixar app</span>
                            </div> */}
                        </div>
                        <p className="text-gray-500 text-xs">
                            © {new Date().getFullYear()} SyncApps. Todos os direitos reservados.
                        </p>
                    </div>

                    {/* Right Side - Links */}
                    <div className="flex gap-16">
                        {/* Produto */}
                        <div>
                            <h5 className="text-gray-300 font-medium mb-3 text-xs">Produto</h5>
                            <ul className="space-y-2">
                                <li>
                                    <a href="/plans" className="text-gray-500 hover:text-white transition-colors duration-200 text-xs">
                                        Preços
                                    </a>
                                </li>
                            </ul>
                        </div>

                        {/* Suporte */}
                        <div>
                            <h5 className="text-gray-300 font-medium mb-3 text-xs">Suporte</h5>
                            <ul className="space-y-2">
                                <li>
                                    <a href="https://discord.gg/syncapps" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-white transition-colors duration-200 text-xs">
                                        Discord
                                    </a>
                                </li>
                            </ul>
                        </div>

                        {/* Legal */}
                        <div>
                            <h5 className="text-gray-300 font-medium mb-3 text-xs">Legal</h5>
                            <ul className="space-y-2">
                                <li>
                                    <a href="/terms" className="text-gray-500 hover:text-white transition-colors duration-200 text-xs">
                                        Termos
                                    </a>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </motion.footer>
    );
};

export default Footer;
