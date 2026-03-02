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
import { apiService, Platillo } from '@/services/api';

export default function ListaPlatillos() {
    const router = useRouter();
    const [platillos, setPlatillos] = useState<Platillo[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        cargarPlatillos();
    }, []);

    const cargarPlatillos = async () => {
        try {
            setLoading(true);
            const data = await apiService.getPlatillos();
            setPlatillos(data);
        } catch (error) {
            console.error('Error cargando platillos:', error);
            Alert.alert('Error', 'No se pudieron cargar los platillos');
        } finally {
            setLoading(false);
        }
    };

    const confirmarEliminar = (platillo: Platillo) => {
        Alert.alert(
            'Eliminar Platillo',
            `¿Estás seguro de eliminar "${platillo.nombre}"?`,
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Eliminar',
                    style: 'destructive',
                    onPress: () => eliminarPlatillo(platillo.id),
                },
            ]
        );
    };

    const eliminarPlatillo = async (id: number) => {
        try {
            await apiService.deletePlatillo(id);
            Alert.alert('Éxito', 'Platillo eliminado correctamente');
            cargarPlatillos();
        } catch (error) {
            console.error('Error eliminando platillo:', error);
            Alert.alert('Error', 'No se pudo eliminar el platillo');
        }
    };

    const getTipoColor = (calorias: number) => {
        if (calorias < 400) return '#10b981'; // Verde - Bajo en calorías
        if (calorias < 600) return '#f59e0b'; // Naranja - Moderado
        return '#ef4444'; // Rojo - Alto en calorías
    };

    const getTipoLabel = (calorias: number) => {
        if (calorias < 400) return 'Ligero';
        if (calorias < 600) return 'Moderado';
        return 'Completo';
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#10b981" />
                <Text style={styles.loadingText}>Cargando platillos...</Text>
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
                <Text style={styles.headerTitle}>Platillos Saludables</Text>
                <View style={styles.headerActions}>
                    <TouchableOpacity onPress={cargarPlatillos} style={styles.iconButton}>
                        <Ionicons name="refresh" size={24} color="#1f2937" />
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView style={styles.content}>
                {/* Stats */}
                <View style={styles.statsContainer}>
                    <TouchableOpacity 
                        style={styles.statCard}
                        onPress={() => router.push('/platillos/crearPlatillo')}
                    >
                        <Ionicons name="restaurant" size={24} color="#10b981" />
                        <Text style={styles.statNumber}>{platillos.length}</Text>
                        <Text style={styles.statLabel}>Platillos</Text>
                        <View style={styles.addIndicator}>
                            <Ionicons name="add-circle" size={20} color="#10b981" />
                        </View>
                    </TouchableOpacity>
                    <View style={styles.statCard}>
                        <Ionicons name="nutrition" size={24} color="#f59e0b" />
                        <Text style={styles.statNumber}>
                            {platillos.reduce((sum, p) => sum + (p.ingredientes?.length || 0), 0)}
                        </Text>
                        <Text style={styles.statLabel}>Ingredientes</Text>
                    </View>
                </View>

                {/* Lista de Platillos */}
                <View style={styles.platillosContainer}>
                    {platillos.map((platillo) => (
                        <View key={platillo.id} style={styles.platilloCard}>
                            <TouchableOpacity
                                style={styles.platilloContent}
                                onPress={() =>
                                    router.push({
                                        pathname: '/platillos/detallePlatillo',
                                        params: { id: platillo.id },
                                    })
                                }
                            >
                                {/* Icon Placeholder */}
                                <View
                                    style={[
                                        styles.platilloIcon,
                                        { backgroundColor: getTipoColor(platillo.calorias_totales) + '20' },
                                    ]}
                                >
                                    <Ionicons
                                        name="restaurant"
                                        size={32}
                                        color={getTipoColor(platillo.calorias_totales)}
                                    />
                                </View>

                                <View style={styles.platilloInfo}>
                                    <Text style={styles.platilloNombre}>{platillo.nombre}</Text>
                                    <Text style={styles.platilloDescripcion} numberOfLines={2}>
                                        {platillo.descripcion || 'Sin descripción'}
                                    </Text>

                                    {/* Tags */}
                                    <View style={styles.tagsContainer}>
                                        <View
                                            style={[
                                                styles.tag,
                                                { backgroundColor: getTipoColor(platillo.calorias_totales) + '20' },
                                            ]}
                                        >
                                            <Text
                                                style={[
                                                    styles.tagText,
                                                    { color: getTipoColor(platillo.calorias_totales) },
                                                ]}
                                            >
                                                {getTipoLabel(platillo.calorias_totales)}
                                            </Text>
                                        </View>
                                        <View style={styles.caloriasBadge}>
                                            <Ionicons name="flame" size={14} color="#ef4444" />
                                            <Text style={styles.caloriasText}>
                                                {platillo.calorias_totales} kcal
                                            </Text>
                                        </View>
                                    </View>
                                </View>

                                <Ionicons name="chevron-forward" size={24} color="#9ca3af" />
                            </TouchableOpacity>

                            {/* Action Buttons */}
                            <View style={styles.actionButtons}>
                                <TouchableOpacity
                                    style={styles.editButton}
                                    onPress={() =>
                                        router.push({
                                            pathname: '/platillos/editarPlatillo',
                                            params: { id: platillo.id },
                                        })
                                    }
                                >
                                    <Ionicons name="create-outline" size={20} color="#3b82f6" />
                                    <Text style={styles.editButtonText}>Editar</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.deleteButton}
                                    onPress={() => confirmarEliminar(platillo)}
                                >
                                    <Ionicons name="trash-outline" size={20} color="#ef4444" />
                                    <Text style={styles.deleteButtonText}>Eliminar</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))}
                </View>

                {platillos.length === 0 && (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="restaurant-outline" size={64} color="#d1d5db" />
                        <Text style={styles.emptyText}>No hay platillos disponibles</Text>
                        <TouchableOpacity onPress={cargarPlatillos} style={styles.retryButton}>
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
    platillosContainer: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    platilloCard: {
        backgroundColor: 'white',
        borderRadius: 12,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
        overflow: 'hidden',
    },
    platilloContent: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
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
        padding: 12,
        gap: 6,
        borderRightWidth: 1,
        borderRightColor: '#f3f4f6',
    },
    editButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#3b82f6',
    },
    deleteButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        gap: 6,
    },
    deleteButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#ef4444',
    },
    platilloIcon: {
        width: 60,
        height: 60,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    platilloInfo: {
        flex: 1,
    },
    platilloNombre: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937',
        marginBottom: 4,
    },
    platilloDescripcion: {
        fontSize: 14,
        color: '#6b7280',
        marginBottom: 8,
    },
    tagsContainer: {
        flexDirection: 'row',
        gap: 8,
    },
    tag: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    tagText: {
        fontSize: 12,
        fontWeight: '600',
    },
    caloriasBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#fee2e2',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    caloriasText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#dc2626',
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
