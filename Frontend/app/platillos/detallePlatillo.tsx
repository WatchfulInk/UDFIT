import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
    Image,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiService, Platillo, IngredientePlatillo } from '@/services/api';

export default function DetallePlatillo() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const [platillo, setPlatillo] = useState<Platillo | null>(null);
    const [ingredientes, setIngredientes] = useState<IngredientePlatillo[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            cargarDetalle();
        }
    }, [id]);

    const cargarDetalle = async () => {
        try {
            setLoading(true);
            const platilloData = await apiService.getPlatillo(Number(id));
            setPlatillo(platilloData);

            // Cargar ingredientes con detalles
            const ingredientesData = await apiService.getIngredientesPorPlatillo(Number(id));
            setIngredientes(ingredientesData);
        } catch (error) {
            console.error('Error cargando detalle:', error);
            Alert.alert('Error', 'No se pudo cargar el platillo');
            router.back();
        } finally {
            setLoading(false);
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

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#10b981" />
                <Text style={styles.loadingText}>Cargando platillo...</Text>
            </View>
        );
    }

    if (!platillo) {
        return null;
    }

    const caloriasPromedio = ingredientes.length > 0
        ? ingredientes.reduce((sum, ing) => sum + Number(ing.calorias_totales), 0) / ingredientes.length
        : 0;

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Detalle del Platillo</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView>
                {/* Hero Image */}
                <View style={styles.heroContainer}>
                    <View style={styles.imagePlaceholder}>
                        <Ionicons name="restaurant" size={80} color="white" />
                    </View>
                    <View style={styles.caloriasBadgeHero}>
                        <Ionicons name="flame" size={20} color="#ef4444" />
                        <Text style={styles.caloriasTextHero}>{platillo.calorias_totales} kcal</Text>
                    </View>
                </View>

                {/* Información Principal */}
                <View style={styles.mainInfo}>
                    <Text style={styles.platilloNombre}>{platillo.nombre}</Text>
                    {platillo.descripcion && (
                        <Text style={styles.platilloDescripcion}>{platillo.descripcion}</Text>
                    )}
                </View>

                {/* Stats Cards */}
                <View style={styles.statsContainer}>
                    <View style={styles.statCard}>
                        <Ionicons name="nutrition" size={24} color="#10b981" />
                        <Text style={styles.statNumber}>{ingredientes.length}</Text>
                        <Text style={styles.statLabel}>Ingredientes</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Ionicons name="flame" size={24} color="#f59e0b" />
                        <Text style={styles.statNumber}>{Math.round(caloriasPromedio)}</Text>
                        <Text style={styles.statLabel}>kcal promedio</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Ionicons name="restaurant" size={24} color="#3b82f6" />
                        <Text style={styles.statNumber}>{platillo.calorias_totales}</Text>
                        <Text style={styles.statLabel}>kcal totales</Text>
                    </View>
                </View>

                {/* Ingredientes Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="list" size={24} color="#1f2937" />
                        <Text style={styles.sectionTitle}>Ingredientes y Porciones</Text>
                    </View>

                    {ingredientes.map((item, index) => (
                        <View key={item.id} style={styles.ingredienteCard}>
                            {/* Icono del tipo */}
                            <View
                                style={[
                                    styles.ingredienteIcon,
                                    {
                                        backgroundColor:
                                            getTipoColor(item.ingrediente_info?.tipo || 'otro') + '20',
                                    },
                                ]}
                            >
                                <Ionicons
                                    name={getTipoIcon(item.ingrediente_info?.tipo || 'otro')}
                                    size={24}
                                    color={getTipoColor(item.ingrediente_info?.tipo || 'otro')}
                                />
                            </View>

                            <View style={styles.ingredienteInfo}>
                                <Text style={styles.ingredienteNombre}>
                                    {item.ingrediente_info?.nombre || 'Ingrediente'}
                                </Text>
                                <Text style={styles.ingredienteDescripcion}>
                                    {item.descripcion || 'Sin descripción'}
                                </Text>

                                {/* Información nutricional */}
                                <View style={styles.nutricionContainer}>
                                    <View style={styles.nutricionItem}>
                                        <Ionicons name="scale-outline" size={14} color="#6b7280" />
                                        <Text style={styles.nutricionText}>{item.porcion_total}</Text>
                                    </View>
                                    <View style={styles.nutricionItem}>
                                        <Ionicons name="flame-outline" size={14} color="#ef4444" />
                                        <Text style={styles.nutricionText}>
                                            {item.calorias_totales} kcal
                                        </Text>
                                    </View>
                                    {item.ingrediente_info && (
                                        <View
                                            style={[
                                                styles.tipoBadge,
                                                {
                                                    backgroundColor:
                                                        getTipoColor(item.ingrediente_info.tipo) + '20',
                                                },
                                            ]}
                                        >
                                            <Text
                                                style={[
                                                    styles.tipoText,
                                                    { color: getTipoColor(item.ingrediente_info.tipo) },
                                                ]}
                                            >
                                                {item.ingrediente_info.tipo}
                                            </Text>
                                        </View>
                                    )}
                                </View>
                            </View>

                            {/* Porcentaje de calorías */}
                            <View style={styles.percentageContainer}>
                                <Text style={styles.percentageText}>
                                    {Math.round((Number(item.calorias_totales) / platillo.calorias_totales) * 100)}
                                    %
                                </Text>
                            </View>
                        </View>
                    ))}

                    {ingredientes.length === 0 && (
                        <View style={styles.emptyIngredientes}>
                            <Ionicons name="information-circle-outline" size={48} color="#d1d5db" />
                            <Text style={styles.emptyText}>
                                No hay ingredientes registrados para este platillo
                            </Text>
                        </View>
                    )}
                </View>

                {/* Información Nutricional Resumen */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="analytics" size={24} color="#1f2937" />
                        <Text style={styles.sectionTitle}>Resumen Nutricional</Text>
                    </View>

                    <View style={styles.resumenCard}>
                        <View style={styles.resumenRow}>
                            <Text style={styles.resumenLabel}>Calorías Totales:</Text>
                            <Text style={styles.resumenValue}>{platillo.calorias_totales} kcal</Text>
                        </View>
                        <View style={styles.resumenRow}>
                            <Text style={styles.resumenLabel}>Número de Ingredientes:</Text>
                            <Text style={styles.resumenValue}>{ingredientes.length}</Text>
                        </View>
                        <View style={styles.resumenRow}>
                            <Text style={styles.resumenLabel}>Promedio por Ingrediente:</Text>
                            <Text style={styles.resumenValue}>{Math.round(caloriasPromedio)} kcal</Text>
                        </View>
                    </View>
                </View>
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
        backgroundColor: '#10b981',
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'white',
    },
    heroContainer: {
        position: 'relative',
        backgroundColor: '#10b981',
        height: 250,
        alignItems: 'center',
        justifyContent: 'center',
    },
    imagePlaceholder: {
        width: 180,
        height: 180,
        borderRadius: 90,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    caloriasBadgeHero: {
        position: 'absolute',
        bottom: 20,
        right: 20,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    caloriasTextHero: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#dc2626',
        marginLeft: 6,
    },
    mainInfo: {
        backgroundColor: 'white',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
    },
    platilloNombre: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 8,
    },
    platilloDescripcion: {
        fontSize: 16,
        color: '#6b7280',
        lineHeight: 24,
    },
    statsContainer: {
        flexDirection: 'row',
        padding: 20,
        gap: 12,
    },
    statCard: {
        flex: 1,
        backgroundColor: 'white',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    statNumber: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1f2937',
        marginTop: 8,
    },
    statLabel: {
        fontSize: 11,
        color: '#6b7280',
        marginTop: 4,
        textAlign: 'center',
    },
    section: {
        padding: 20,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1f2937',
        marginLeft: 8,
    },
    ingredienteCard: {
        flexDirection: 'row',
        backgroundColor: 'white',
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    ingredienteIcon: {
        width: 50,
        height: 50,
        borderRadius: 25,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    ingredienteInfo: {
        flex: 1,
    },
    ingredienteNombre: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937',
        marginBottom: 4,
    },
    ingredienteDescripcion: {
        fontSize: 13,
        color: '#6b7280',
        marginBottom: 8,
    },
    nutricionContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    nutricionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    nutricionText: {
        fontSize: 12,
        color: '#6b7280',
    },
    tipoBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
    },
    tipoText: {
        fontSize: 11,
        fontWeight: '600',
        textTransform: 'capitalize',
    },
    percentageContainer: {
        justifyContent: 'center',
        paddingLeft: 8,
    },
    percentageText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#10b981',
    },
    emptyIngredientes: {
        alignItems: 'center',
        paddingVertical: 40,
    },
    emptyText: {
        fontSize: 14,
        color: '#9ca3af',
        marginTop: 12,
        textAlign: 'center',
    },
    resumenCard: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    resumenRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    resumenLabel: {
        fontSize: 14,
        color: '#6b7280',
    },
    resumenValue: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937',
    },
});
