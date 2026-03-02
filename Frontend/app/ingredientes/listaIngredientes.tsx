import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiService, Ingrediente } from '@/services/api';

export default function ListaIngredientes() {
    const router = useRouter();
    const [ingredientes, setIngredientes] = useState<Ingrediente[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        cargarIngredientes();
    }, []);

    const cargarIngredientes = async () => {
        try {
            setLoading(true);
            const data = await apiService.getIngredientes();
            setIngredientes(data);
        } catch (error) {
            console.error('Error cargando ingredientes:', error);
            Alert.alert('Error', 'No se pudieron cargar los ingredientes');
        } finally {
            setLoading(false);
        }
    };

    const confirmarEliminar = (ingrediente: Ingrediente) => {
        Alert.alert(
            'Eliminar Ingrediente',
            `¿Estás seguro de eliminar "${ingrediente.nombre}"?`,
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Eliminar',
                    style: 'destructive',
                    onPress: () => eliminarIngrediente(ingrediente.id),
                },
            ]
        );
    };

    const eliminarIngrediente = async (id: number) => {
        try {
            await apiService.deleteIngrediente(id);
            Alert.alert('Éxito', 'Ingrediente eliminado correctamente');
            cargarIngredientes();
        } catch (error) {
            console.error('Error eliminando ingrediente:', error);
            Alert.alert('Error', 'No se pudo eliminar el ingrediente');
        }
    };

    const getTipoIcon = (tipo: string) => {
        const icons: any = {
            proteina: 'barbell',
            carbohidrato: 'flame',
            grasa: 'water',
            vegetal: 'leaf',
            fruta: 'nutrition',
            lacteo: 'ice-cream',
            otro: 'ellipse',
        };
        return icons[tipo] || 'nutrition';
    };

    const getTipoColor = (tipo: string) => {
        const colors: any = {
            proteina: '#ef4444',
            carbohidrato: '#f59e0b',
            grasa: '#8b5cf6',
            vegetal: '#10b981',
            fruta: '#ec4899',
            lacteo: '#3b82f6',
            otro: '#6b7280',
        };
        return colors[tipo] || '#6b7280';
    };

    const getTipoNombre = (tipo: string) => {
        const nombres: any = {
            proteina: 'Proteína',
            carbohidrato: 'Carbohidrato',
            grasa: 'Grasa',
            vegetal: 'Vegetal',
            fruta: 'Fruta',
            lacteo: 'Lácteo',
            otro: 'Otro',
        };
        return nombres[tipo] || tipo;
    };

    const ingredientesPorTipo = ingredientes.reduce((acc, ing) => {
        if (!acc[ing.tipo]) {
            acc[ing.tipo] = [];
        }
        acc[ing.tipo].push(ing);
        return acc;
    }, {} as Record<string, Ingrediente[]>);

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#10b981" />
                <Text style={styles.loadingText}>Cargando ingredientes...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#1f2937" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Ingredientes</Text>
                <View style={styles.headerActions}>
                    <TouchableOpacity onPress={cargarIngredientes} style={styles.iconButton}>
                        <Ionicons name="refresh" size={24} color="#1f2937" />
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView style={styles.content}>
                {/* Stats */}
                <View style={styles.statsContainer}>
                    <TouchableOpacity 
                        style={styles.statCard}
                        onPress={() => router.push('/ingredientes/crearIngrediente')}
                    >
                        <Ionicons name="nutrition" size={24} color="#10b981" />
                        <Text style={styles.statNumber}>{ingredientes.length}</Text>
                        <Text style={styles.statLabel}>Total Ingredientes</Text>
                        <View style={styles.addIndicator}>
                            <Ionicons name="add-circle" size={20} color="#10b981" />
                        </View>
                    </TouchableOpacity>
                    <View style={styles.statCard}>
                        <Ionicons name="grid" size={24} color="#f59e0b" />
                        <Text style={styles.statNumber}>{Object.keys(ingredientesPorTipo).length}</Text>
                        <Text style={styles.statLabel}>Tipos</Text>
                    </View>
                </View>

                {/* Lista por tipo */}
                {Object.entries(ingredientesPorTipo).map(([tipo, items]) => (
                    <View key={tipo} style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <View
                                style={[
                                    styles.sectionIconContainer,
                                    { backgroundColor: getTipoColor(tipo) + '20' },
                                ]}
                            >
                                <Ionicons name={getTipoIcon(tipo)} size={20} color={getTipoColor(tipo)} />
                            </View>
                            <Text style={styles.sectionTitle}>{getTipoNombre(tipo)}</Text>
                            <View style={styles.sectionBadge}>
                                <Text style={styles.sectionBadgeText}>{items.length}</Text>
                            </View>
                        </View>

                        {items.map((ingrediente) => (
                            <View key={ingrediente.id} style={styles.ingredienteCard}>
                                <View style={styles.ingredienteContent}>
                                    <View
                                        style={[
                                            styles.ingredienteIcon,
                                            { backgroundColor: getTipoColor(tipo) + '20' },
                                        ]}
                                    >
                                        <Ionicons name={getTipoIcon(tipo)} size={24} color={getTipoColor(tipo)} />
                                    </View>

                                    <View style={styles.ingredienteInfo}>
                                        <Text style={styles.ingredienteNombre}>{ingrediente.nombre}</Text>
                                        <View style={styles.ingredienteDetails}>
                                            <View style={styles.detailItem}>
                                                <Ionicons name="scale-outline" size={14} color="#6b7280" />
                                                <Text style={styles.detailText}>{ingrediente.porcion}</Text>
                                            </View>
                                            <View style={styles.detailItem}>
                                                <Ionicons name="flame-outline" size={14} color="#ef4444" />
                                                <Text style={styles.detailText}>{ingrediente.calorias} kcal</Text>
                                            </View>
                                        </View>
                                    </View>
                                </View>

                                {/* Action Buttons */}
                                <View style={styles.actionButtons}>
                                    <TouchableOpacity
                                        style={styles.editButton}
                                        onPress={() =>
                                            router.push({
                                                pathname: '/ingredientes/editarIngrediente',
                                                params: { id: ingrediente.id },
                                            })
                                        }
                                    >
                                        <Ionicons name="create-outline" size={18} color="#3b82f6" />
                                        <Text style={styles.editButtonText}>Editar</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.deleteButton}
                                        onPress={() => confirmarEliminar(ingrediente)}
                                    >
                                        <Ionicons name="trash-outline" size={18} color="#ef4444" />
                                        <Text style={styles.deleteButtonText}>Eliminar</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))}
                    </View>
                ))}

                {ingredientes.length === 0 && (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="nutrition-outline" size={64} color="#d1d5db" />
                        <Text style={styles.emptyText}>No hay ingredientes disponibles</Text>
                        <TouchableOpacity onPress={cargarIngredientes} style={styles.retryButton}>
                            <Text style={styles.retryText}>Reintentar</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f9fafb',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#6b7280',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 20,
        backgroundColor: 'white',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    headerActions: {
        flexDirection: 'row',
        gap: 12,
    },
    iconButton: {
        padding: 4,
    },
    content: {
        flex: 1,
    },
    statsContainer: {
        flexDirection: 'row',
        padding: 20,
        gap: 12,
    },
    statCard: {
        flex: 1,
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
        position: 'relative',
    },
    addIndicator: {
        position: 'absolute',
        top: 8,
        right: 8,
    },
    statNumber: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1f2937',
        marginTop: 8,
    },
    statLabel: {
        fontSize: 12,
        color: '#6b7280',
        marginTop: 4,
    },
    section: {
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    sectionIconContainer: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1f2937',
        flex: 1,
    },
    sectionBadge: {
        backgroundColor: '#e5e7eb',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    sectionBadgeText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#4b5563',
    },
    ingredienteCard: {
        backgroundColor: 'white',
        borderRadius: 8,
        marginBottom: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
        overflow: 'hidden',
    },
    ingredienteContent: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
    },
    actionButtons: {
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: '#f3f4f6',
    },
    editButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 10,
        gap: 6,
        borderRightWidth: 1,
        borderRightColor: '#f3f4f6',
    },
    editButtonText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#3b82f6',
    },
    deleteButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 10,
        gap: 6,
    },
    deleteButtonText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#ef4444',
    },
    ingredienteIcon: {
        width: 45,
        height: 45,
        borderRadius: 22.5,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    ingredienteInfo: {
        flex: 1,
    },
    ingredienteNombre: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1f2937',
        marginBottom: 4,
    },
    ingredienteDetails: {
        flexDirection: 'row',
        gap: 16,
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    detailText: {
        fontSize: 13,
        color: '#6b7280',
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 16,
        color: '#9ca3af',
        marginTop: 16,
    },
    retryButton: {
        marginTop: 20,
        paddingHorizontal: 24,
        paddingVertical: 12,
        backgroundColor: '#10b981',
        borderRadius: 8,
    },
    retryText: {
        color: 'white',
        fontWeight: '600',
    },
});
