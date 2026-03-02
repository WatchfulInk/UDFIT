import axios from 'axios';

// 🔧 CONFIGURACIÓN IMPORTANTE:
// Para DISPOSITIVO FÍSICO, usa tu IP local (la línea de abajo)
// Para EMULADOR, usa 'http://127.0.0.1:8000/api'

const API_URL = 'http://192.168.1.116:8000/api';  // ← Tu IP local

// Si cambias de red WiFi, actualiza esta IP ejecutando en terminal:
// ifconfig | grep "inet " | grep -v 127.0.0.1

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
});

// Interceptor para agregar token a las peticiones
api.interceptors.request.use(
    (config) => {
        // Aquí puedes agregar el token si lo guardas en AsyncStorage
        // const token = await AsyncStorage.getItem('token');
        // if (token) {
        //     config.headers.Authorization = `Bearer ${token}`;
        // }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Tipos
export interface Usuario {
    username: string;
    email: string;
    password: string;
    codigo_institucional: string;
}

export interface DatosUsuario {
    nombre: string;
    apellido: string;
    tipo_usuario: number;
    institucion: number;
    direccion?: string;
    celular?: string;
    estatus?: string;
}

export interface RegistroCompleto {
    usuario: Usuario;
    datos: Omit<DatosUsuario, 'usuario_academico'>;
}

export interface TipoUsuario {
    id: number;
    tipo: string;
}

export interface Institucion {
    id: number;
    nombre: string;
}

export interface LoginResponse {
    access: string;
    refresh: string;
}

// ============= INTERFACES PARA PLATILLOS E INGREDIENTES =============

export interface Ingrediente {
    id: number;
    nombre: string;
    calorias: number;
    porcion: string;
    tipo: 'proteina' | 'carbohidrato' | 'grasa' | 'vegetal' | 'fruta' | 'lacteo' | 'otro';
}

export interface IngredientePlatillo {
    id: number;
    platillo: number;
    ingrediente: number;
    ingrediente_info?: Ingrediente;
    descripcion?: string;
    calorias_totales: number;
    porcion_total: string;
}

export interface Platillo {
    id: number;
    nombre: string;
    descripcion?: string;
    calorias_totales: number;
    ingredientes?: IngredientePlatillo[];
}

export interface CrearPlatillo {
    nombre: string;
    descripcion?: string;
    calorias_totales: number;
}

export interface CrearIngrediente {
    nombre: string;
    calorias: number;
    porcion: string;
    tipo: string;
}

export interface CrearIngredientePlatillo {
    platillo: number;
    ingrediente: number;
    descripcion?: string;
    calorias_totales: number;
    porcion_total: string;
}

// ---------------------------------------------------------------------------
// Helper: obtiene TODOS los registros paginados en una sola llamada lógica.
// Pasa page_size=10000 para traer todo en una sola petición HTTP.
// ---------------------------------------------------------------------------
async function fetchAll<T>(endpoint: string, params: Record<string, string | number> = {}): Promise<T[]> {
    const query = new URLSearchParams({ page_size: '10000', ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])) }).toString();
    const response = await api.get(`${endpoint}?${query}`);
    // La respuesta puede ser paginada { count, results } o un array directo
    if (response.data && Array.isArray(response.data.results)) {
        return response.data.results as T[];
    }
    return response.data as T[];
}

// Servicios API
export const apiService = {
    // Autenticación
    login: async (username: string, password: string): Promise<LoginResponse> => {
        const response = await api.post('/token/', { username, password });
        return response.data;
    },

    refreshToken: async (refresh: string): Promise<{ access: string }> => {
        const response = await api.post('/token/refresh/', { refresh });
        return response.data;
    },

    // Obtener tipos de usuario (Estudiante/Profesor)
    getTiposUsuario: async (): Promise<TipoUsuario[]> => {
        return fetchAll<TipoUsuario>('/tipos-usuario/');
    },

    // Obtener instituciones
    getInstituciones: async (): Promise<Institucion[]> => {
        return fetchAll<Institucion>('/instituciones/');
    },

    // Registro de usuario
    registrarUsuario: async (username: string, email: string, password: string, codigoInstitucional: string) => {
        const response = await api.post('/usuarios-academicos/', {
            username,
            email,
            password,
            codigo_institucional: codigoInstitucional,
        });
        return response.data;
    },

    // Crear datos de usuario (perfil)
    crearDatosUsuario: async (usuarioId: number, datos: Omit<DatosUsuario, 'usuario_academico'>) => {
        const response = await api.post('/datos-usuario/', {
            usuario_academico: usuarioId,
            ...datos,
        });
        return response.data;
    },

    // Registro completo (usuario + datos)
    registroCompleto: async (
        username: string,
        email: string,
        password: string,
        codigoInstitucional: string,
        nombre: string,
        apellido: string,
        tipoUsuarioId: number,
        institucionId: number,
        direccion?: string,
        celular?: string
    ) => {
        try {
            // 1. Crear usuario
            console.log('Creando usuario...', { username, email, codigo_institucional: codigoInstitucional });
            const usuario = await apiService.registrarUsuario(
                username,
                email,
                password,
                codigoInstitucional
            );
            
            console.log('Usuario creado:', usuario);

            // 2. Crear datos de usuario
            console.log('Creando datos de usuario...', {
                usuario_academico: usuario.id,
                nombre,
                apellido,
                tipo_usuario: tipoUsuarioId,
                institucion: institucionId,
            });
            
            const datosUsuario = await apiService.crearDatosUsuario(usuario.id, {
                nombre,
                apellido,
                tipo_usuario: tipoUsuarioId,
                institucion: institucionId,
                direccion: direccion && direccion.trim() ? direccion : undefined,
                celular: celular && celular.trim() ? celular : undefined,
                estatus: 'activo',
            });

            console.log('Registro completo exitoso');
            return { usuario, datosUsuario };
        } catch (error: any) {
            console.error('Error en registro completo:', error);
            console.error('Respuesta del servidor:', error.response?.data);
            
            if (error.response?.data) {
                throw new Error(JSON.stringify(error.response.data));
            }
            throw error;
        }
    },

    // ============= SERVICIOS PARA PLATILLOS E INGREDIENTES =============

    // Platillos
    getPlatillos: async (): Promise<Platillo[]> => {
        return fetchAll<Platillo>('/platillos/');
    },

    getPlatillo: async (id: number): Promise<Platillo> => {
        const response = await api.get(`/platillos/${id}/`);
        return response.data;
    },

    crearPlatillo: async (platillo: CrearPlatillo): Promise<Platillo> => {
        const response = await api.post('/platillos/', platillo);
        return response.data;
    },

    actualizarPlatillo: async (id: number, platillo: Partial<CrearPlatillo>): Promise<Platillo> => {
        const response = await api.patch(`/platillos/${id}/`, platillo);
        return response.data;
    },

    eliminarPlatillo: async (id: number): Promise<void> => {
        await api.delete(`/platillos/${id}/`);
    },

    // Ingredientes
    getIngredientes: async (): Promise<Ingrediente[]> => {
        return fetchAll<Ingrediente>('/ingredientes/');
    },

    getIngrediente: async (id: number): Promise<Ingrediente> => {
        const response = await api.get(`/ingredientes/${id}/`);
        return response.data;
    },

    crearIngrediente: async (ingrediente: CrearIngrediente): Promise<Ingrediente> => {
        const response = await api.post('/ingredientes/', ingrediente);
        return response.data;
    },

    actualizarIngrediente: async (id: number, ingrediente: Partial<CrearIngrediente>): Promise<Ingrediente> => {
        const response = await api.patch(`/ingredientes/${id}/`, ingrediente);
        return response.data;
    },

    eliminarIngrediente: async (id: number): Promise<void> => {
        await api.delete(`/ingredientes/${id}/`);
    },

    // Ingredientes por tipo
    getIngredientesPorTipo: async (tipo: string): Promise<Ingrediente[]> => {
        const ingredientes = await apiService.getIngredientes();
        return ingredientes.filter(ing => ing.tipo === tipo);
    },

    // Relación Ingrediente-Platillo
    getIngredientesPlatillo: async (): Promise<IngredientePlatillo[]> => {
        return fetchAll<IngredientePlatillo>('/ingredientes-platillo/');
    },

    getIngredientesPorPlatillo: async (platilloId: number): Promise<IngredientePlatillo[]> => {
        const response = await api.get(`/ingredientes-platillo/por-platillo/${platilloId}/`);
        return response.data;
    },

    agregarIngredienteAPlatillo: async (data: CrearIngredientePlatillo): Promise<IngredientePlatillo> => {
        const response = await api.post('/ingredientes-platillo/', data);
        return response.data;
    },

    actualizarIngredientePlatillo: async (
        id: number,
        data: Partial<CrearIngredientePlatillo>
    ): Promise<IngredientePlatillo> => {
        const response = await api.patch(`/ingredientes-platillo/${id}/`, data);
        return response.data;
    },

    eliminarIngredientePlatillo: async (id: number): Promise<void> => {
        await api.delete(`/ingredientes-platillo/${id}/`);
    },
};

export default api;
