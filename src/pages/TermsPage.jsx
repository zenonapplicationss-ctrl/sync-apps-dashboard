import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function TermsPage() {
    return (
        <div className="min-h-screen bg-background text-white">
            <div className="container mx-auto px-4 py-8 max-w-4xl">
                {/* Header */}
                <div className="mb-8">
                    <Link 
                        to="/" 
                        className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors duration-200 text-sm font-medium group"
                    >
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-200" />
                        Voltar
                    </Link>
                </div>

                {/* Content */}
                <div className="space-y-8">
                    <div>
                        <h1 className="text-4xl font-bold text-white mb-4">
                            Termos de Serviço
                        </h1>
                        <p className="text-gray-400 leading-relaxed">
                            Última atualização: {new Date().toLocaleDateString('pt-BR')}
                        </p>
                    </div>

                    <div className="space-y-6 text-gray-300 leading-relaxed">
                        <section>
                            <h2 className="text-2xl font-semibold text-white mb-3">1. Aceitação dos Termos</h2>
                            <p>
                                Ao acessar e usar os serviços da Sync Applications, você concorda e se vincula a estes Termos de Serviço, 
                                nossa Política de Privacidade e todas as leis aplicáveis. Se você não concordar com qualquer um destes termos, 
                                está proibido de usar ou acessar este site.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-white mb-3">2. Descrição do Serviço</h2>
                            <p>
                                A Sync Applications fornece uma plataforma completa para criação, configuração e gerenciamento de 
                                aplicações Discord com infraestrutura premium. Nossos serviços incluem hospedagem de bots, 
                                painel de controle, automações e ferramentas de personalização.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-white mb-3">3. Contas de Usuário</h2>
                            <div className="space-y-3">
                                <p>
                                    <strong>3.1 Registro:</strong> Você deve fornecer informações precisas e completas durante o registro. 
                                    Você é responsável por manter a confidencialidade de sua conta e senha.
                                </p>
                                <p>
                                    <strong>3.2 Responsabilidade:</strong> Você é o único responsável por todas as atividades que ocorrem 
                                    em sua conta. A Sync Applications não se responsabiliza por uso não autorizado de sua conta.
                                </p>
                                <p>
                                    <strong>3.3 Suspensão:</strong> Reservamo-nos o direito de suspender ou encerrar sua conta 
                                    por violação destes termos ou por qualquer outra razão que considerarmos apropriada.
                                </p>
                            </div>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-white mb-3">4. Planos e Pagamentos</h2>
                            <div className="space-y-3">
                                <p>
                                    <strong>4.1 Planos de Assinatura:</strong> Oferecemos diferentes planos de assinatura 
                                    com recursos e limites variados. Os detalhes de cada plano estão disponíveis em nossa página de preços.
                                </p>
                                <p>
                                    <strong>4.2 Pagamentos:</strong> Todos os pagamentos são processados através de nossos 
                                    provedores de pagamento parceiros. Você concorda em fornecer informações de pagamento válidas e autorizadas.
                                </p>
                                <p>
                                    <strong>4.3 Renovação:</strong> As assinaturas são renovadas automaticamente unless canceladas 
                                    antes da data de renovação. Você pode cancelar sua assinatura a qualquer momento através do painel.
                                </p>
                                <p>
                                    <strong>4.4 Reembolsos:</strong> Não oferecemos reembolso após a compra.
                                </p>
                            </div>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-white mb-3">5. Uso Aceitável</h2>
                            <div className="space-y-3">
                                <p>
                                    <strong>5.1 Proibido:</strong> Você concorda em não usar nossos serviços para:
                                </p>
                                <ul className="list-disc list-inside space-y-2 ml-4">
                                    <li>Violar qualquer lei local, estadual, nacional ou internacional</li>
                                    <li>Transmitir conteúdo que seja ofensivo, abusivo, calunioso ou vulgar</li>
                                    <li>Praticar fraude, phishing ou atividades maliciosas</li>
                                    <li>Enviar spam ou mensagens não solicitadas em massa</li>
                                    <li>Tentar obter acesso não autorizado a nossos sistemas</li>
                                    <li>Interferir ou perturbar o serviço ou servidores conectados</li>
                                </ul>
                            </div>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-white mb-3">6. Propriedade Intelectual</h2>
                            <p>
                                O conteúdo, recursos e funcionalidades de nossos serviços são propriedade exclusiva da Sync Applications 
                                e estão protegidos por leis de direitos autorais, marcas registradas e outras leis de propriedade intelectual. 
                                Você não pode copiar, modificar, distribuir ou criar trabalhos derivados de nosso conteúdo sem permissão expressa.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-white mb-3">7. Disponibilidade do Serviço</h2>
                            <div className="space-y-3">
                                <p>
                                    <strong>7.1 Uptime:</strong> Nosso compromisso é manter 99.9% de uptime, 
                                    excluindo períodos de manutenção programada.
                                </p>
                                <p>
                                    <strong>7.2 Manutenção:</strong> Podemos realizar manutenções programadas com aviso prévio 
                                    razoável para melhorar nossos serviços.
                                </p>
                                <p>
                                    <strong>7.3 Interrupções:</strong> Não nos responsabilizamos por interrupções causadas 
                                    por fatores fora de nosso controle razoável.
                                </p>
                            </div>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-white mb-3">8. Privacidade e Dados</h2>
                            <p>
                                Sua privacidade é importante para nós. Nossa coleta, uso e proteção de seus dados 
                                pessoais estão descritos em nossa Política de Privacidade, que faz parte integrante destes termos. 
                                Ao usar nossos serviços, você concorda com a coleta e uso de dados conforme descrito.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-white mb-3">9. Limitação de Responsabilidade</h2>
                            <p>
                                Em nenhuma circunstância a Sync Applications será responsável por quaisquer danos indiretos, 
                                incidentais, especiais ou consequenciais resultantes do uso ou incapacidade de usar nossos serviços. 
                                Nossa responsabilidade total não deve exceder o valor pago por você nos últimos 12 meses.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-white mb-3">10. Rescisão</h2>
                            <div className="space-y-3">
                                <p>
                                    <strong>10.1 Por você:</strong> Você pode encerrar sua conta a qualquer momento através 
                                    do painel de controle ou por contato com nosso suporte.
                                </p>
                                <p>
                                    <strong>10.2 Por nós:</strong> Podemos encerrar ou suspender seu acesso imediatamente 
                                    sem aviso prévio por violação destes termos.
                                </p>
                                <p>
                                    <strong>10.3 Efeitos:</strong> Após a rescisão, seu direito de usar os serviços 
                                    cessa imediatamente. Todas as disposições que devam sobreviver à rescisão continuarão em vigor.
                                </p>
                            </div>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-white mb-3">11. Alterações nos Termos</h2>
                            <p>
                                Reservamo-nos o direito de modificar estes termos a qualquer momento. Alterações significativas 
                                serão notificadas por e-mail ou através de nosso site. O uso continuado dos serviços após 
                                tais alterações constitui aceitação dos novos termos.
                            </p>
                        </section>

                        {/* <section>
                            <h2 className="text-2xl font-semibold text-white mb-3">12. Contato</h2>
                            <p>
                                Se você tiver dúvidas sobre estes Termos de Serviço, entre em contato conosco:
                            </p>
                            <div className="mt-4 space-y-2">
                                <p><strong>E-mail:</strong> suporte@syncapps.com</p>
                                <p><strong>Discord:</strong> discord.gg/syncapps</p>
                                <p><strong>Site:</strong> syncapps.com</p>
                            </div>
                        </section> */}

                    </div>

                    {/* Footer */}
                    <div className="mt-12 pt-8 border-t border-gray-800">
                        <p className="text-center text-sm text-gray-600">
                            {new Date().getFullYear()} Sync Applications. Todos os direitos reservados.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
