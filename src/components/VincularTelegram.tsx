import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { Copy, ExternalLink, Link2, Loader2, RefreshCw, Send, Unlink } from 'lucide-react';
import { useDesvincularBot, useGenerarCodigoBot, useVinculosBot } from '../hooks/useBot';
import type { CodigoVinculacion, VinculoBot } from '../types/bot.types';
import Button from './ui/Button';
import Card from './ui/Card';
import { ConfirmModal } from './ui/Modal';
import Skeleton from './ui/Skeleton';
import { useToast } from './ui/useToast';

interface VincularTelegramProps {
    idUsuario: number;
}

interface CodigoPendiente extends CodigoVinculacion {
    idsPrevios: number[];
}

const nombreVinculo = (vinculo: VinculoBot) =>
    vinculo.username ? `@${vinculo.username}` : `Chat ${vinculo.external_id}`;

const formatearRestante = (segundos: number) =>
    `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;

const VincularTelegram = ({ idUsuario }: VincularTelegramProps) => {
    const toast = useToast();
    const [pendiente, setPendiente] = useState<CodigoPendiente | null>(null);
    const [ahora, setAhora] = useState(() => Date.now());
    const [porDesvincular, setPorDesvincular] = useState<VinculoBot | null>(null);

    const segundosRestantes = pendiente
        ? Math.max(0, Math.ceil((Date.parse(pendiente.expira_en) - ahora) / 1000))
        : 0;
    const codigoVigente = segundosRestantes > 0;

    const { data: vinculos, isLoading, error, refetch } = useVinculosBot(idUsuario, codigoVigente);

    const vinculoNuevo = pendiente
        ? vinculos?.find((vinculo) => !pendiente.idsPrevios.includes(vinculo.id))
        : undefined;

    if (pendiente && vinculoNuevo) {
        setPendiente(null);
    }

    const { generar, isLoading: generando, isError: errorAlGenerar } = useGenerarCodigoBot((codigo) => {
        setAhora(Date.now());
        setPendiente({ ...codigo, idsPrevios: vinculos?.map((vinculo) => vinculo.id) ?? [] });
    });

    const { desvincular, isLoading: desvinculando } = useDesvincularBot(
        () => {
            setPorDesvincular(null);
            toast.success('Cuenta de Telegram desvinculada');
        },
        () => {
            setPorDesvincular(null);
            toast.error('No se pudo desvincular la cuenta. Intenta de nuevo.');
        },
    );

    useEffect(() => {
        if (!codigoVigente) return;
        const intervalo = setInterval(() => setAhora(Date.now()), 1000);
        return () => clearInterval(intervalo);
    }, [codigoVigente]);

    const copiarComando = async (codigo: string) => {
        try {
            await navigator.clipboard.writeText(`/vincular ${codigo}`);
            toast.success('Comando copiado');
        } catch {
            toast.error('No se pudo copiar. Selecciona el comando y cópialo manualmente.');
        }
    };

    const sinPermisos = isAxiosError(error) && error.response?.status === 403;

    return (
        <Card>
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Send size={18} />
                Telegram
            </h3>
            <p className="text-sm text-gray-500 mt-1 mb-5">
                Vincula tu cuenta para consultar la cantidad disponible y registrar ventas desde el bot.
            </p>

            {isLoading && <Skeleton className="h-16 w-full" />}

            {sinPermisos && (
                <div
                    role="alert"
                    className="p-3 bg-amber-50 text-amber-700 rounded-lg border border-amber-200 text-sm"
                >
                    Tu usuario necesita el rol de administrador o vendedor para usar el bot. Solicítalo al
                    administrador del sistema.
                </div>
            )}

            {error && !sinPermisos && (
                <div
                    role="alert"
                    className="p-3 bg-red-50 text-red-700 rounded-lg border border-red-200 text-sm flex flex-wrap items-center justify-between gap-2"
                >
                    No se pudo consultar el estado de la vinculación.
                    <Button variant="outline" size="sm" onClick={() => refetch()}>
                        Reintentar
                    </Button>
                </div>
            )}

            {vinculos && !sinPermisos && (
                <div className="space-y-4">
                    {vinculos.length === 0 && (
                        <p className="text-sm text-gray-600">Todavía no tienes una cuenta de Telegram vinculada.</p>
                    )}

                    {vinculos.length > 0 && (
                        <ul className="divide-y divide-gray-100 rounded-xl border border-gray-200">
                            {vinculos.map((vinculo) => (
                                <li key={vinculo.id} className="flex items-center justify-between gap-3 p-3">
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-gray-900 truncate">
                                            {nombreVinculo(vinculo)}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            Vinculada el {new Date(vinculo.vinculado_en).toLocaleString('es')}
                                        </p>
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setPorDesvincular(vinculo)}
                                        leftIcon={<Unlink size={14} />}
                                    >
                                        Desvincular
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    )}

                    {pendiente && codigoVigente && (
                        <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-200 space-y-3">
                            <p className="text-sm text-indigo-900">
                                {pendiente.enlace
                                    ? 'Abre el bot y pulsa Iniciar, o envíale este comando:'
                                    : 'Envía este comando al bot en un chat privado:'}
                            </p>
                            <code className="block text-lg font-semibold text-indigo-700 select-text break-all">
                                /vincular {pendiente.codigo}
                            </code>
                            <p className="text-xs text-indigo-700">
                                Vence en {formatearRestante(segundosRestantes)}. No compartas este código.
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {pendiente.enlace && (
                                    <a
                                        href={pendiente.enlace}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 h-9 px-3 rounded-lg text-sm font-medium bg-indigo-500 text-white hover:bg-indigo-600 transition-colors"
                                    >
                                        <ExternalLink size={14} />
                                        Abrir Telegram
                                    </a>
                                )}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => copiarComando(pendiente.codigo)}
                                    leftIcon={<Copy size={14} />}
                                >
                                    Copiar comando
                                </Button>
                            </div>
                        </div>
                    )}

                    {pendiente && !codigoVigente && (
                        <p role="status" className="text-sm text-amber-700">
                            El código venció. Genera uno nuevo.
                        </p>
                    )}

                    {errorAlGenerar && (
                        <p role="alert" className="text-sm text-red-700">
                            No se pudo generar el código. Intenta de nuevo.
                        </p>
                    )}

                    <Button
                        variant={codigoVigente || vinculos.length > 0 ? 'outline' : 'primary'}
                        onClick={() => generar()}
                        disabled={generando}
                        leftIcon={
                            generando ? (
                                <Loader2 size={16} className="animate-spin" />
                            ) : pendiente ? (
                                <RefreshCw size={16} />
                            ) : (
                                <Link2 size={16} />
                            )
                        }
                    >
                        {pendiente
                            ? 'Generar otro código'
                            : vinculos.length > 0
                              ? 'Vincular otra cuenta'
                              : 'Vincular Telegram'}
                    </Button>
                </div>
            )}

            <ConfirmModal
                open={porDesvincular !== null}
                onClose={() => setPorDesvincular(null)}
                onConfirm={() => porDesvincular && desvincular(porDesvincular.id)}
                title="Desvincular Telegram"
                description={
                    porDesvincular
                        ? `${nombreVinculo(porDesvincular)} dejará de tener acceso al bot con tu usuario.`
                        : undefined
                }
                confirmText="Desvincular"
                variant="danger"
                loading={desvinculando}
            />
        </Card>
    );
};

export default VincularTelegram;
