import { useState } from 'react';
import UsuarioForm from '../components/UsuarioForm';
import UsuariosTabla from '../components/UsuariosTabla';
import type { Usuario } from '../types/usuario.types';

const Usuarios = () => {
    const [editingUsuario, setEditingUsuario] = useState<Usuario | undefined>(undefined);

    const handleEdit = (usuario: Usuario) => {
        setEditingUsuario(usuario);
        document.getElementById('main-content')?.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="flex flex-col xl:flex-row gap-4 xl:gap-5 items-start">
            <div className="w-full xl:w-[400px] xl:flex-shrink-0">
                <UsuarioForm
                    key={editingUsuario?.id ?? 'create'}
                    usuario={editingUsuario}
                    onCancel={() => setEditingUsuario(undefined)}
                />
            </div>
            <div className="w-full flex-1 min-w-0">
                <UsuariosTabla onEdit={handleEdit} />
            </div>
        </div>
    );
};

export default Usuarios;
