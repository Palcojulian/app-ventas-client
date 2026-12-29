export interface VinculoBot {
    id: number;
    id_usuario: number;
    canal: string;
    external_id: string;
    username: string | null;
    vinculado_en: string;
    ultimo_uso_en: string | null;
    created_at: string;
    updated_at: string;
}

export interface CodigoVinculacion {
    codigo: string;
    expira_en: string;
    bot_username: string | null;
    enlace: string | null;
}

export interface VinculosBotResponse {
    success: boolean;
    data: VinculoBot[];
}

export interface CodigoVinculacionResponse {
    success: boolean;
    message: string;
    data: CodigoVinculacion;
}
